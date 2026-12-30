from uuid import UUID
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError, DBAPIError
from sqlalchemy.orm import Session, aliased

from .database import get_db
from .models import Category, Product, Video, MediaAsset, ProductMedia, utc_now
from .schemas import CategoryCreate, CategoryOut, ProductCreate, ProductOut, PublicProductOut, PublicVideo, VideoDraft, VideoAdminOut
from .security import require_admin

DB = Annotated[Session, Depends(get_db)]
public = APIRouter(tags=["public"])
admin = APIRouter(tags=["admin"], dependencies=[Depends(require_admin)])


def commit(db: Session):
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Duplicate or conflicting record") from None


def product_or_404(db: Session, product_id: UUID) -> Product:
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(404, "Product not found")
    return product


@public.get("/categories", response_model=list[CategoryOut])
def categories(db: DB):
    return db.scalars(select(Category).order_by(Category.name)).all()


def public_products(db: Session, rows: list[Product]):
    if not rows:
        return []
    images = {row.id: [] for row in rows}
    links = db.execute(
        select(ProductMedia.product_id, MediaAsset.secure_url)
        .join(MediaAsset, MediaAsset.id == ProductMedia.media_id)
        .where(ProductMedia.product_id.in_(images), MediaAsset.resource_type == "image")
        .order_by(MediaAsset.created_at.desc(), MediaAsset.id)
    )
    for product_id, url in links:
        images[product_id].append(url)
    return [PublicProductOut(**ProductOut.model_validate(row).model_dump(), image_urls=images[row.id])
            for row in rows]


@public.get("/products", response_model=list[PublicProductOut])
def products(db: DB, category: str | None = Query(None, max_length=100), limit: int = Query(50, ge=1, le=100), offset: int = Query(0, ge=0)):
    query = select(Product).where(Product.status == "published")
    if category:
        query = query.join(Category, Category.id == Product.category_id).where(Category.slug == category)
    return public_products(db, db.scalars(query.order_by(Product.title, Product.id).limit(limit).offset(offset)).all())


@public.get("/products/{slug}", response_model=PublicProductOut)
def get_product(slug: str, db: DB):
    row = db.scalar(select(Product).where(Product.slug == slug, Product.status == "published"))
    if row is None:
        raise HTTPException(404, "Product not found")
    return public_products(db, [row])[0]


def video_query():
    media, poster = aliased(MediaAsset), aliased(MediaAsset)
    return (select(Video.slug, Video.title, Video.description, media.secure_url.label("video_url"),
                   poster.secure_url.label("poster_url"), Video.published_at)
            .join(media, media.id == Video.media_id).join(poster, poster.id == Video.poster_id)
            .where(Video.status == "published", Video.published_at.is_not(None),
                   media.resource_type == "video", poster.resource_type == "image"))


@public.get("/videos", response_model=list[PublicVideo])
def videos(db: DB, limit: int = Query(30, ge=1, le=100), offset: int = Query(0, ge=0)):
    return db.execute(video_query().order_by(Video.published_at.desc(), Video.id).limit(limit).offset(offset)).mappings().all()


@public.get("/videos/{slug}", response_model=PublicVideo)
def get_video(slug: str, db: DB):
    row = db.execute(video_query().where(Video.slug == slug)).mappings().first()
    if row is None:
        raise HTTPException(404, "Video not found")
    return row


@admin.get("/me")
def me(identity: UUID = Depends(require_admin)):
    return {"id": identity, "role": "admin"}


@admin.post("/categories", response_model=CategoryOut, status_code=201)
def create_category(data: CategoryCreate, db: DB):
    row = Category(**data.model_dump())
    db.add(row)
    commit(db)
    return row


@admin.get("/products", response_model=list[ProductOut])
def admin_products(db: DB, limit: int = Query(50, ge=1, le=100), offset: int = Query(0, ge=0)):
    return db.scalars(select(Product).order_by(Product.title, Product.id).limit(limit).offset(offset)).all()


@admin.post("/products", response_model=ProductOut, status_code=201)
def create_product(data: ProductCreate, db: DB):
    if db.get(Category, data.category_id) is None:
        raise HTTPException(422, "Unknown category")
    row = Product(**data.model_dump())
    db.add(row)
    commit(db)
    return row


@admin.put("/products/{product_id}", response_model=ProductOut)
def replace_product(product_id: UUID, data: ProductCreate, db: DB):
    row = product_or_404(db, product_id)
    if db.get(Category, data.category_id) is None:
        raise HTTPException(422, "Unknown category")
    for field, value in data.model_dump().items():
        setattr(row, field, value)
    commit(db)
    return row


@admin.delete("/products/{product_id}", status_code=204)
def archive_product(product_id: UUID, db: DB):
    row = product_or_404(db, product_id)
    row.status = "archived"
    commit(db)
    return Response(status_code=204)


@admin.get("/videos", response_model=list[VideoAdminOut])
def admin_videos(db: DB):
    return db.scalars(select(Video).order_by(Video.created_at.desc()).limit(100)).all()


@admin.post("/videos", response_model=VideoAdminOut, status_code=201)
def create_video_draft(data: VideoDraft, db: DB):
    row = Video(**data.model_dump(), status="draft")
    db.add(row)
    commit(db)
    return row


@admin.post("/videos/{video_id}/publish", response_model=VideoAdminOut)
def publish_video(video_id: UUID, db: DB):
    row = db.scalar(select(Video).where(Video.id == video_id).with_for_update())
    if row is None:
        raise HTTPException(404, "Video not found")
    if row.status != "draft":
        raise HTTPException(409, "Only drafts can be published")
    media = db.get(MediaAsset, row.media_id) if row.media_id else None
    poster = db.get(MediaAsset, row.poster_id) if row.poster_id else None
    if not media or media.resource_type != "video" or not poster or poster.resource_type != "image":
        raise HTTPException(409, "Upload and verify the video and thumbnail first")
    row.status = "published"
    row.published_at = utc_now()
    try:
        commit(db)
    except DBAPIError as exc:
        db.rollback()
        if getattr(exc.orig, "sqlstate", None) == "42501":
            raise HTTPException(503, "Video publication permissions are not configured") from None
        raise
    return row
