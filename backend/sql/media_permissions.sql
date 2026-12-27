-- Run once after runtime_permissions.sql; no grants to public clients.
GRANT INSERT ON shop.media_assets TO arpit_shop_runtime;
GRANT SELECT, INSERT ON shop.product_media TO arpit_shop_runtime;
GRANT UPDATE (media_id, poster_id) ON shop.videos TO arpit_shop_runtime;
CREATE POLICY runtime_media_insert ON shop.media_assets FOR INSERT TO arpit_shop_runtime
WITH CHECK (provider_id LIKE 'arpit-traders/%' AND secure_url LIKE 'https://res.cloudinary.com/%');
CREATE POLICY runtime_product_media_read ON shop.product_media FOR SELECT TO arpit_shop_runtime USING (true);
CREATE POLICY runtime_product_media_insert ON shop.product_media FOR INSERT TO arpit_shop_runtime
WITH CHECK (
  EXISTS (SELECT 1 FROM shop.products p WHERE p.id = product_id AND p.status <> 'archived')
  AND EXISTS (SELECT 1 FROM shop.media_assets m WHERE m.id = media_id AND m.resource_type = 'image')
);
CREATE POLICY runtime_video_media_update ON shop.videos FOR UPDATE TO arpit_shop_runtime
USING (status = 'draft')
WITH CHECK (
  status = 'draft' AND published_at IS NULL AND media_id IS NOT NULL AND poster_id IS NOT NULL
  AND EXISTS (SELECT 1 FROM shop.media_assets m WHERE m.id = media_id AND m.resource_type = 'video')
  AND EXISTS (SELECT 1 FROM shop.media_assets m WHERE m.id = poster_id AND m.resource_type = 'image')
);
