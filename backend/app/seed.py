"""Idempotent seed from the existing approved frontend catalog."""
import json
from pathlib import Path

from sqlalchemy import select

from .database import session_factory
from .models import Category, Product, Video, VideoProduct


def seed_catalog(db):
    records = json.loads(Path(__file__).with_name("seed_catalog.json").read_text(encoding="utf-8"))
    for item in records:
        category_slug = item.pop("category_slug")
        category_name = item.pop("category_name")
        category = db.scalar(select(Category).where(Category.slug == category_slug))
        if category is None:
            category = Category(slug=category_slug, name=category_name)
            db.add(category)
            db.flush()
        if db.scalar(select(Product).where(Product.slug == item["slug"])) is None:
            db.add(Product(**item, category_id=category.id, status="published"))
    db.flush()
    for slug, title, description, links in [
        ("acc-cement-showcase", "ACC Cement Showcase", "A promotional look at cement and construction materials.", ["acc-cement"]),
        ("house-construction", "Building Your Dream Home", "A house construction time-lapse, from the Arpit Traders promotional collection.", ["acc-cement", "steel-tmt-bars"]),
        ("arpit-traders-showcase", "Arpit Traders Showcase", "An introduction to the Arpit Traders building material range.", []),
    ]:
        if db.scalar(select(Video).where(Video.slug == slug)) is None:
            video = Video(slug=slug, title=title, description=description, status="draft")
            db.add(video)
            db.flush()
            for product_slug in links:
                product = db.scalar(select(Product).where(Product.slug == product_slug))
                if product:
                    db.add(VideoProduct(video_id=video.id, product_id=product.id))
    db.commit()


if __name__ == "__main__":
    with session_factory()() as session:
        seed_catalog(session)
    print("Catalog seed completed. Existing records preserved. Videos remain drafts.")
