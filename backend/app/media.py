"""Owner-only signed Cloudinary uploads and provider-verified catalog association."""

import base64
import hashlib
import hmac
import json
import logging
import re
import time

from typing import Literal
from urllib.parse import quote, urlsplit
from uuid import UUID, uuid4

import httpx

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from .config import Settings, get_settings
from .database import get_db
from .models import MediaAsset, Product, ProductMedia, SiteImage, Video
from .security import require_admin


# Logger
logger = logging.getLogger(__name__)


# Router configuration
router = APIRouter(
    tags=["admin media"],
    dependencies=[Depends(require_admin)]
)

Kind = Literal["product", "video", "site_image"]


# Upload restrictions
LIMITS = {
    "product": 8 * 1024 * 1024,
    "site_image": 8 * 1024 * 1024,
    "video": 50 * 1024 * 1024
}

FORMATS = {
    "product": ("jpg", "jpeg", "png", "webp"),
    "site_image": ("jpg", "jpeg", "png", "webp"),
    "video": ("mp4",)
}

MIME = {
    "product": {"image/jpeg", "image/png", "image/webp"},
    "site_image": {"image/jpeg", "image/png", "image/webp"},
    "video": {"video/mp4"}
}


# Request schemas
class StartUpload(BaseModel):

    model_config = ConfigDict(extra="forbid")

    kind: Kind
    target_id: UUID
    size: int = Field(gt=0, le=50 * 1024 * 1024)
    mime_type: str = Field(max_length=80)


class FinishUpload(BaseModel):

    model_config = ConfigDict(extra="forbid")

    ticket: str = Field(min_length=1, max_length=2048)


# Response schema
class MediaOut(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    secure_url: str
    resource_type: Literal["image", "video"]


# Cloudinary configuration
def cloud_config(settings: Settings):

    cloud = settings.cloudinary_cloud_name
    key = settings.cloudinary_api_key.get_secret_value()
    secret = settings.cloudinary_api_secret.get_secret_value()

    if not re.fullmatch(r"[a-zA-Z0-9_-]+", cloud) or not key or not secret:

        raise HTTPException(
            status_code=503,
            detail="Cloudinary is not configured"
        )

    return cloud, key, secret


# Generate Cloudinary upload signature
def sign_fields(fields: dict[str, str], secret: str):

    canonical = "&".join(
        f"{key}={fields[key]}" for key in sorted(fields)
    )

    return hashlib.sha256(
        (canonical + secret).encode()
    ).hexdigest()


# Generate secure upload ticket
def make_ticket(data: dict, secret: str):

    body = base64.urlsafe_b64encode(
        json.dumps(data, separators=(",", ":")).encode()
    ).decode().rstrip("=")

    mac = hmac.new(
        secret.encode(),
        ("arpit-media-v1:" + body).encode(),
        hashlib.sha256
    ).hexdigest()

    return body + "." + mac


# Validate upload ticket
def read_ticket(ticket: str, secret: str):

    try:

        body, mac = ticket.split(".", 1)

        expected = hmac.new(
            secret.encode(),
            ("arpit-media-v1:" + body).encode(),
            hashlib.sha256
        ).hexdigest()

        if not hmac.compare_digest(mac, expected):
            raise ValueError()

        data = json.loads(
            base64.urlsafe_b64decode(
                body + "=" * (-len(body) % 4)
            )
        )

        if data["exp"] < time.time() or data["kind"] not in LIMITS:
            raise ValueError()

        data["target_id"] = UUID(data["target_id"])

        return data

    except (ValueError, TypeError, KeyError, UnicodeError):

        raise HTTPException(
            status_code=400,
            detail="Upload ticket is invalid or expired"
        ) from None


# Find product or video record
def target(db: Session, kind: Kind, target_id: UUID):

    model = {"product": Product, "video": Video, "site_image": SiteImage}[kind]

    row = db.get(model, target_id)

    if row is None:
        raise HTTPException(404, "Catalog record not found")

    return row


# Retrieve existing media
def existing_media(db: Session, kind: Kind, target_id: UUID):

    row = target(db, kind, target_id)

    if kind == "product":

        return db.scalars(
            select(MediaAsset)
            .join(
                ProductMedia,
                MediaAsset.id == ProductMedia.media_id
            )
            .where(ProductMedia.product_id == target_id)
            .order_by(MediaAsset.created_at)
        ).all()

    if kind == "site_image":
        asset = db.get(MediaAsset, row.media_id) if row.media_id else None
        return [asset] if asset else []

    return [
        asset
        for ident in (row.media_id, row.poster_id)
        if ident and (asset := db.get(MediaAsset, ident))
    ]


# Verify uploaded Cloudinary asset
def verify_provider(data: dict, settings: Settings):

    cloud, key, secret = cloud_config(settings)

    resource = "video" if data["kind"] == "video" else "image"

    public_id = data["public_id"]

    url = (
        f"https://api.cloudinary.com/v1_1/{cloud}"
        f"/resources/{resource}/upload/"
        f"{quote(public_id, safe='')}"
    )

    try:

        # Request complete media metadata from Cloudinary
        with httpx.Client(
            timeout=30,
            follow_redirects=False
        ) as client:

            response = client.get(
                url,
                auth=(key, secret),
                params={"media_metadata": "true"}
            )

        # Handle Cloudinary HTTP errors
        if response.status_code != 200:

            logger.warning(
                "Cloudinary verification failed: HTTP %s, resource=%s",
                response.status_code,
                resource
            )

        if response.status_code == 404:

            raise HTTPException(
                status_code=409,
                detail="Upload not found yet"
            )

        if response.status_code != 200:

            raise HTTPException(
                status_code=502,
                detail="Cloudinary verification failed"
            )

        # Extract asset metadata
        asset = response.json()

        fmt = asset["format"].lower()
        size = asset["bytes"]
        secure = urlsplit(asset["secure_url"])
        version = int(asset["version"])

        # Validate the uploaded asset
        if (
            asset["public_id"] != public_id
            or asset["resource_type"] != resource
            or asset["type"] != "upload"
            or fmt not in FORMATS[data["kind"]]
            or not isinstance(size, int)
            or not 0 < size <= LIMITS[data["kind"]]
            or size != data["size"]
            or version <= 0
            or not isinstance(asset.get("width"), int)
            or asset["width"] <= 0
            or not isinstance(asset.get("height"), int)
            or asset["height"] <= 0
            or secure.scheme != "https"
            or secure.netloc != "res.cloudinary.com"
            or secure.path != (
                f"/{cloud}/{resource}/upload/"
                f"v{version}/{public_id}.{fmt}"
            )
            or secure.query
            or secure.fragment
        ):

            logger.warning(
                "Cloudinary asset failed metadata validation"
            )

            raise HTTPException(
                status_code=422,
                detail="Uploaded asset does not match allowed media"
            )

        # Validate video duration
        if resource == "video":

            duration = float(asset["duration"])

            if not 0 < duration <= 180:

                raise HTTPException(
                    status_code=422,
                    detail="Video must be no longer than three minutes"
                )

        # Generate video thumbnail URL
        poster = None

        if resource == "video":

            poster = (
                f"https://res.cloudinary.com/{cloud}"
                f"/video/upload/so_0/v{version}/{public_id}.jpg"
            )

        logger.info(
            "Cloudinary asset verified successfully: resource=%s",
            resource
        )

        return asset["secure_url"], poster

    except HTTPException:
        raise

    except httpx.TimeoutException:

        logger.warning(
            "Cloudinary verification request timed out"
        )

        raise HTTPException(
            status_code=504,
            detail="Cloudinary verification timed out. Retry saving."
        ) from None

    except httpx.HTTPError as error:

        logger.error(
            "Cloudinary connection failed: %s",
            type(error).__name__
        )

        raise HTTPException(
            status_code=502,
            detail="Cloudinary connection failed"
        ) from None

    except (
        ValueError,
        KeyError,
        TypeError,
        AttributeError,
        OverflowError
    ) as error:

        logger.error(
            "Cloudinary metadata processing failed: %s",
            type(error).__name__
        )

        raise HTTPException(
            status_code=502,
            detail="Could not verify the uploaded asset"
        ) from None


# Get uploaded media
@router.get(
    "/media/{kind}/{target_id}",
    response_model=list[MediaOut]
)
def list_media(
    kind: Kind,
    target_id: UUID,
    db: Session = Depends(get_db)
):

    return existing_media(db, kind, target_id)


# Generate signed Cloudinary upload
@router.post("/media/sign")
def sign_upload(
    payload: StartUpload,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings)
):

    cloud, key, secret = cloud_config(settings)

    row = target(db, payload.kind, payload.target_id)

    if row.status == "archived" or (
        payload.kind in ("video", "site_image")
        and (row.status != "draft" or row.media_id)
    ):

        raise HTTPException(
            409,
            "Record cannot accept another upload"
        )

    if (
        payload.size > LIMITS[payload.kind]
        or payload.mime_type not in MIME[payload.kind]
    ):

        raise HTTPException(
            422,
            "File type or size not allowed"
        )

    if payload.kind == "product" and len(
        existing_media(db, payload.kind, payload.target_id)
    ) >= 8:

        raise HTTPException(
            409,
            "Maximum eight images per product"
        )

    resource = "video" if payload.kind == "video" else "image"

    now = int(time.time())

    public_id = (
        f"arpit-traders/{payload.kind}/"
        f"{payload.target_id.hex}/{uuid4().hex}"
    )

    fields = {
        "timestamp": str(now),
        "public_id": public_id,
        "overwrite": "false",
        "type": "upload",
        "allowed_formats": ",".join(FORMATS[payload.kind])
    }

    ticket = make_ticket(
        {
            "kind": payload.kind,
            "target_id": str(payload.target_id),
            "public_id": public_id,
            "size": payload.size,
            "exp": now + 1800
        },
        secret
    )

    return {
        "upload_url": (
            f"https://api.cloudinary.com/v1_1/"
            f"{cloud}/{resource}/upload"
        ),
        "fields": {
            **fields,
            "signature": sign_fields(fields, secret),
            "api_key": key
        },
        "ticket": ticket
    }


# Complete upload and save media reference
@router.post(
    "/media/complete",
    response_model=list[MediaOut]
)
def complete_upload(
    payload: FinishUpload,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings)
):

    _, _, secret = cloud_config(settings)

    data = read_ticket(payload.ticket, secret)

    kind = data["kind"]
    target_id = data["target_id"]
    pid = data["public_id"]

    model = {"product": Product, "video": Video, "site_image": SiteImage}[kind]

    # Lock database record
    row = db.scalar(
        select(model)
        .where(model.id == target_id)
        .with_for_update()
    )

    if row is None:
        raise HTTPException(404, "Catalog record not found")

    # Prevent duplicate media association
    already = db.scalar(
        select(MediaAsset)
        .where(MediaAsset.provider_id == pid)
    )

    if already:

        linked = existing_media(db, kind, target_id)

        if any(a.id == already.id for a in linked):
            return linked

        raise HTTPException(
            409,
            "Upload already attached elsewhere"
        )

    if row.status == "archived" or (
        kind in ("video", "site_image")
        and (row.status != "draft" or row.media_id)
    ):

        raise HTTPException(
            409,
            "Record cannot accept another upload"
        )

    if kind == "product" and len(
        existing_media(db, kind, target_id)
    ) >= 8:

        raise HTTPException(
            409,
            "Maximum eight images per product"
        )

    # Verify Cloudinary media
    secure, poster = verify_provider(data, settings)

    resource = "video" if kind == "video" else "image"

    asset = MediaAsset(
        provider_id=pid,
        secure_url=secure,
        resource_type=resource
    )

    db.add(asset)

    try:

        db.flush()

        if kind == "product":

            db.add(
                ProductMedia(
                    product_id=target_id,
                    media_id=asset.id
                )
            )

        elif kind == "site_image":
            row.media_id = asset.id

        else:

            thumbnail = MediaAsset(
                provider_id=pid + "#poster",
                secure_url=poster,
                resource_type="image"
            )

            db.add(thumbnail)

            db.flush()

            row.media_id = asset.id
            row.poster_id = thumbnail.id

        db.commit()

        logger.info("Media association saved successfully")

    except IntegrityError:

        db.rollback()

        raise HTTPException(
            409,
            "Media association conflicts; refresh and retry"
        ) from None

    except SQLAlchemyError:

        db.rollback()

        logger.error("Media database association failed")

        raise HTTPException(
            503,
            "Media database permissions or connection unavailable"
        ) from None

    return existing_media(db, kind, target_id)
