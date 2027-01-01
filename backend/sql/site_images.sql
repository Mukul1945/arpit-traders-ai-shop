-- Phase 9.1: run once as database owner in a reviewed development database first.
-- Existing private shop schema and arpit_shop_runtime role are prerequisites.
-- No changes to existing catalog rows, credentials, or public/anon access.
BEGIN;
CREATE TABLE shop.site_images (
  id uuid PRIMARY KEY,
  placement varchar(20) NOT NULL CHECK (placement IN ('about','hero','hero_mobile','logo','gallery')),
  title varchar(150) NOT NULL,
  alt varchar(200) NOT NULL,
  category varchar(30) NOT NULL DEFAULT 'shop' CHECK (category IN ('shop','products','deliveries','construction','other')),
  sort_order integer NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
  status varchar(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  media_id uuid REFERENCES shop.media_assets(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (status <> 'published' OR media_id IS NOT NULL)
);
CREATE UNIQUE INDEX uq_site_image_published_slot ON shop.site_images (placement)
  WHERE status = 'published' AND placement <> 'gallery';
ALTER TABLE shop.site_images ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON shop.site_images FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON shop.site_images TO arpit_shop_runtime;
GRANT UPDATE (title, alt, category, sort_order, status, media_id) ON shop.site_images TO arpit_shop_runtime;
CREATE POLICY runtime_site_images_read ON shop.site_images FOR SELECT TO arpit_shop_runtime USING (true);
CREATE POLICY runtime_site_images_create ON shop.site_images FOR INSERT TO arpit_shop_runtime
  WITH CHECK (status = 'draft' AND media_id IS NULL);
CREATE POLICY runtime_site_images_update ON shop.site_images FOR UPDATE TO arpit_shop_runtime
  USING (status <> 'archived')
  WITH CHECK (
    (media_id IS NULL AND status <> 'published') OR
    EXISTS (SELECT 1 FROM shop.media_assets m WHERE m.id = media_id
      AND m.resource_type = 'image' AND m.provider_id LIKE ('arpit-traders/site_image/' || replace(site_images.id::text, '-', '') || '/%'))
  );
COMMIT;
