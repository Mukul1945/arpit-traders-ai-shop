-- Apply only to the development database after media_permissions.sql.
-- No public/authenticated grants. Only the restricted API role can update publication fields.
GRANT UPDATE (status, published_at) ON shop.videos TO arpit_shop_runtime;
CREATE POLICY runtime_video_publish ON shop.videos FOR UPDATE TO arpit_shop_runtime
USING (status = 'draft')
WITH CHECK (
  status = 'published' AND published_at IS NOT NULL
  AND EXISTS (SELECT 1 FROM shop.media_assets m WHERE m.id = media_id AND m.resource_type = 'video')
  AND EXISTS (SELECT 1 FROM shop.media_assets m WHERE m.id = poster_id AND m.resource_type = 'image')
);
