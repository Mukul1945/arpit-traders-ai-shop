"""Owner-managed website images; only published, verified images are public."""
from typing import Annotated, Literal
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field, StringConstraints
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from .database import get_db
from .models import MediaAsset, SiteImage
from .security import require_admin

public = APIRouter(tags=["site images"])
admin = APIRouter(tags=["admin site images"], dependencies=[Depends(require_admin)])
DB = Annotated[Session, Depends(get_db)]
Placement = Literal["about", "hero", "hero_mobile", "logo", "gallery"]
Category = Literal["shop", "products", "deliveries", "construction", "other"]
Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=150)]
Alt = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]


class ImageDetails(BaseModel):
    model_config = ConfigDict(extra="forbid")
    title: Title
    alt: Alt
    category: Category = "shop"
    sort_order: int = Field(default=0, ge=0, le=10000)


class ImageCreate(ImageDetails):
    placement: Placement


class ImageOut(ImageCreate):
    id: UUID
    status: Literal["draft", "published", "archived"]
    image_url: str | None


def output(row: SiteImage, asset: MediaAsset | None) -> ImageOut:
    return ImageOut(id=row.id, placement=row.placement, title=row.title, alt=row.alt,
                    category=row.category, sort_order=row.sort_order, status=row.status,
                    image_url=asset.secure_url if asset and asset.resource_type == "image" else None)


def listing(db: Session, published_only: bool):
    query = select(SiteImage, MediaAsset).outerjoin(MediaAsset, MediaAsset.id == SiteImage.media_id)
    if published_only:
        query = query.where(SiteImage.status == "published", MediaAsset.resource_type == "image")
    return [output(row, asset) for row, asset in db.execute(
        query.order_by(SiteImage.sort_order, SiteImage.created_at, SiteImage.id))]


def locked(db: Session, image_id: UUID) -> SiteImage:
    row = db.scalar(select(SiteImage).where(SiteImage.id == image_id).with_for_update())
    if row is None:
        raise HTTPException(404, "Website image not found")
    return row


def save(db: Session, row: SiteImage) -> ImageOut:
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Conflicting image update; refresh and retry") from None
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(503, "Image database unavailable") from None
    db.refresh(row)
    asset = db.get(MediaAsset, row.media_id) if row.media_id else None
    return output(row, asset)


@public.get("/site-images", response_model=list[ImageOut])
def public_images(db: DB):
    return listing(db, published_only=True)


@admin.get("/site-images", response_model=list[ImageOut])
def admin_images(db: DB):
    return listing(db, published_only=False)


@admin.post("/site-images", response_model=ImageOut, status_code=201)
def create_image(payload: ImageCreate, db: DB):
    row = SiteImage(**payload.model_dump(), status="draft")
    db.add(row)
    return save(db, row)


@admin.put("/site-images/{image_id}", response_model=ImageOut)
def edit_image(image_id: UUID, payload: ImageDetails, db: DB):
    row = locked(db, image_id)
    if row.status == "archived":
        raise HTTPException(409, "Archived image cannot be edited")
    for key, value in payload.model_dump().items():
        setattr(row, key, value)
    return save(db, row)


@admin.post("/site-images/{image_id}/publish", response_model=ImageOut)
def publish_image(image_id: UUID, db: DB):
    row = locked(db, image_id)
    if row.status == "published":
        return output(row, db.get(MediaAsset, row.media_id))
    if row.status != "draft" or not row.media_id:
        raise HTTPException(409, "Upload a verified image to a draft before publishing")
    asset = db.get(MediaAsset, row.media_id)
    if not asset or asset.resource_type != "image":
        raise HTTPException(409, "A verified image is required")
    if row.placement != "gallery":
        old = db.scalars(select(SiteImage).where(
            SiteImage.placement == row.placement, SiteImage.status == "published"
        ).with_for_update()).all()
        for previous in old:
            previous.status = "archived"
        try:
            db.flush()
        except SQLAlchemyError:
            db.rollback()
            raise HTTPException(503, "Image database unavailable") from None
    row.status = "published"
    return save(db, row)


@admin.post("/site-images/{image_id}/archive", response_model=ImageOut)
def archive_image(image_id: UUID, db: DB):
    row = locked(db, image_id)
    row.status = "archived"
    return save(db, row)
