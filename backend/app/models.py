from datetime import datetime, timezone
from uuid import UUID, uuid4

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Index, Integer, JSON, MetaData, String, Text, Uuid, text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


def utc_now():
    return datetime.now(timezone.utc)


class Base(DeclarativeBase):
    metadata = MetaData(schema="shop")


class Category(Base):
    __tablename__ = "categories"
    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    slug: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String(120), nullable=False)


class Product(Base):
    __tablename__ = "products"
    __table_args__ = (CheckConstraint("status IN ('draft', 'published', 'archived')", name="product_status"),)
    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    category_id: Mapped[UUID] = mapped_column(ForeignKey("shop.categories.id"), index=True)
    slug: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    title: Mapped[str] = mapped_column(String(150), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    local_intro: Mapped[str] = mapped_column(Text, default="")
    advantages: Mapped[list] = mapped_column(JSON, default=list)
    specifications: Mapped[list] = mapped_column(JSON, default=list)
    applications: Mapped[list] = mapped_column(JSON, default=list)
    status: Mapped[str] = mapped_column(String(20), default="draft", index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)


class MediaAsset(Base):
    __tablename__ = "media_assets"
    __table_args__ = (CheckConstraint("resource_type IN ('image', 'video')", name="media_type"),)
    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    provider_id: Mapped[str] = mapped_column(String(255), unique=True)
    secure_url: Mapped[str] = mapped_column(Text)
    resource_type: Mapped[str] = mapped_column(String(20))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class Video(Base):
    __tablename__ = "videos"
    __table_args__ = (CheckConstraint("status IN ('draft', 'published', 'archived')", name="video_status"),)
    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    slug: Mapped[str] = mapped_column(String(100), unique=True)
    title: Mapped[str] = mapped_column(String(150))
    description: Mapped[str] = mapped_column(Text)
    media_id: Mapped[UUID | None] = mapped_column(ForeignKey("shop.media_assets.id"), nullable=True)
    poster_id: Mapped[UUID | None] = mapped_column(ForeignKey("shop.media_assets.id"), nullable=True)
    status: Mapped[str] = mapped_column(String(20), default="draft", index=True)
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class ProductMedia(Base):
    __tablename__ = "product_media"
    product_id: Mapped[UUID] = mapped_column(ForeignKey("shop.products.id"), primary_key=True)
    media_id: Mapped[UUID] = mapped_column(ForeignKey("shop.media_assets.id"), primary_key=True)


class VideoProduct(Base):
    __tablename__ = "video_products"
    video_id: Mapped[UUID] = mapped_column(ForeignKey("shop.videos.id"), primary_key=True)
    product_id: Mapped[UUID] = mapped_column(ForeignKey("shop.products.id"), primary_key=True)


class Enquiry(Base):
    __tablename__ = "enquiries"
    __table_args__ = (CheckConstraint("status IN ('new', 'contacted', 'closed')", name="enquiry_status"),)
    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    customer_name: Mapped[str] = mapped_column(String(80))
    phone: Mapped[str | None] = mapped_column(String(30), nullable=True)
    message: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(20), default="new")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class EnquiryItem(Base):
    __tablename__ = "enquiry_items"
    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    enquiry_id: Mapped[UUID] = mapped_column(ForeignKey("shop.enquiries.id"), index=True)
    product_id: Mapped[UUID] = mapped_column(ForeignKey("shop.products.id"))
    requirement: Mapped[str] = mapped_column(String(150))


class SiteImage(Base):
    """A draft or published image for a site slot or the gallery."""
    __tablename__ = "site_images"
    __table_args__ = (
        CheckConstraint("placement IN ('about', 'hero', 'hero_mobile', 'logo', 'gallery')", name="site_image_placement"),
        CheckConstraint("status IN ('draft', 'published', 'archived')", name="site_image_status"),
        CheckConstraint("status <> 'published' OR media_id IS NOT NULL", name="site_image_published_media"),
        CheckConstraint("sort_order >= 0", name="site_image_sort"),
        CheckConstraint("category IN ('shop', 'products', 'deliveries', 'construction', 'other')", name="site_image_category"),
        Index("uq_site_image_published_slot", "placement", unique=True,
              postgresql_where=text("status = 'published' AND placement <> 'gallery'"),
              sqlite_where=text("status = 'published' AND placement <> 'gallery'")),
    )
    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    placement: Mapped[str] = mapped_column(String(20), nullable=False)
    title: Mapped[str] = mapped_column(String(150), nullable=False)
    alt: Mapped[str] = mapped_column(String(200), nullable=False)
    category: Mapped[str] = mapped_column(String(30), nullable=False, default="shop")
    sort_order: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="draft")
    media_id: Mapped[UUID | None] = mapped_column(ForeignKey("shop.media_assets.id"), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
