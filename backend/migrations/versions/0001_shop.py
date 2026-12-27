"""Initial private shop schema.

Revision ID: 0001_shop
"""
from alembic import op
import sqlalchemy as sa

revision = "0001_shop"
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    op.execute("CREATE SCHEMA IF NOT EXISTS shop")
    # Keep shop data outside the default Supabase public API schema.
    op.execute("REVOKE ALL ON SCHEMA shop FROM PUBLIC")
    op.create_table('categories',
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('slug', sa.String(length=100), nullable=False),
    sa.Column('name', sa.String(length=120), nullable=False),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('slug'),
    schema='shop'
    )
    op.create_table('enquiries',
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('customer_name', sa.String(length=80), nullable=False),
    sa.Column('phone', sa.String(length=30), nullable=True),
    sa.Column('message', sa.Text(), nullable=False),
    sa.Column('status', sa.String(length=20), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
    sa.CheckConstraint("status IN ('new', 'contacted', 'closed')", name='enquiry_status'),
    sa.PrimaryKeyConstraint('id'),
    schema='shop'
    )
    op.create_table('media_assets',
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('provider_id', sa.String(length=255), nullable=False),
    sa.Column('secure_url', sa.Text(), nullable=False),
    sa.Column('resource_type', sa.String(length=20), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
    sa.CheckConstraint("resource_type IN ('image', 'video')", name='media_type'),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('provider_id'),
    schema='shop'
    )
    op.create_table('products',
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('category_id', sa.Uuid(), nullable=False),
    sa.Column('slug', sa.String(length=100), nullable=False),
    sa.Column('title', sa.String(length=150), nullable=False),
    sa.Column('description', sa.Text(), nullable=False),
    sa.Column('local_intro', sa.Text(), nullable=False),
    sa.Column('advantages', sa.JSON(), nullable=False),
    sa.Column('specifications', sa.JSON(), nullable=False),
    sa.Column('applications', sa.JSON(), nullable=False),
    sa.Column('status', sa.String(length=20), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
    sa.CheckConstraint("status IN ('draft', 'published', 'archived')", name='product_status'),
    sa.ForeignKeyConstraint(['category_id'], ['shop.categories.id'], ),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('slug'),
    schema='shop'
    )
    op.create_table('videos',
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('slug', sa.String(length=100), nullable=False),
    sa.Column('title', sa.String(length=150), nullable=False),
    sa.Column('description', sa.Text(), nullable=False),
    sa.Column('media_id', sa.Uuid(), nullable=True),
    sa.Column('poster_id', sa.Uuid(), nullable=True),
    sa.Column('status', sa.String(length=20), nullable=False),
    sa.Column('published_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
    sa.CheckConstraint("status IN ('draft', 'published', 'archived')", name='video_status'),
    sa.ForeignKeyConstraint(['media_id'], ['shop.media_assets.id'], ),
    sa.ForeignKeyConstraint(['poster_id'], ['shop.media_assets.id'], ),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('slug'),
    schema='shop'
    )
    op.create_table('enquiry_items',
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('enquiry_id', sa.Uuid(), nullable=False),
    sa.Column('product_id', sa.Uuid(), nullable=False),
    sa.Column('requirement', sa.String(length=150), nullable=False),
    sa.ForeignKeyConstraint(['enquiry_id'], ['shop.enquiries.id'], ),
    sa.ForeignKeyConstraint(['product_id'], ['shop.products.id'], ),
    sa.PrimaryKeyConstraint('id'),
    schema='shop'
    )
    op.create_table('product_media',
    sa.Column('product_id', sa.Uuid(), nullable=False),
    sa.Column('media_id', sa.Uuid(), nullable=False),
    sa.ForeignKeyConstraint(['media_id'], ['shop.media_assets.id'], ),
    sa.ForeignKeyConstraint(['product_id'], ['shop.products.id'], ),
    sa.PrimaryKeyConstraint('product_id', 'media_id'),
    schema='shop'
    )
    op.create_table('video_products',
    sa.Column('video_id', sa.Uuid(), nullable=False),
    sa.Column('product_id', sa.Uuid(), nullable=False),
    sa.ForeignKeyConstraint(['product_id'], ['shop.products.id'], ),
    sa.ForeignKeyConstraint(['video_id'], ['shop.videos.id'], ),
    sa.PrimaryKeyConstraint('video_id', 'product_id'),
    schema='shop'
    )
    op.create_index(op.f('ix_shop_products_category_id'), 'products', ['category_id'], unique=False, schema='shop')
    op.create_index(op.f('ix_shop_products_status'), 'products', ['status'], unique=False, schema='shop')
    op.create_index(op.f('ix_shop_videos_status'), 'videos', ['status'], unique=False, schema='shop')
    op.create_index(op.f('ix_shop_enquiry_items_enquiry_id'), 'enquiry_items', ['enquiry_id'], unique=False, schema='shop')

    for table in ("categories", "products", "media_assets", "videos", "product_media", "video_products", "enquiries", "enquiry_items"):
        op.execute(f"ALTER TABLE shop.{table} ENABLE ROW LEVEL SECURITY")
    # No anon/authenticated RLS policies: access is through the trusted backend.
    # The migration/database owner bypasses RLS. Grant a dedicated runtime role
    # narrowly and add explicit policies before production; do not expose this schema.


def downgrade():
    op.drop_table('video_products', schema='shop')
    op.drop_table('product_media', schema='shop')
    op.drop_table('enquiry_items', schema='shop')
    op.drop_table('videos', schema='shop')
    op.drop_table('products', schema='shop')
    op.drop_table('media_assets', schema='shop')
    op.drop_table('enquiries', schema='shop')
    op.drop_table('categories', schema='shop')
    # Keep the schema for Alembic’s version table; rollback is not a backup.
