-- Already applied to the Arpit Traders Supabase project; run once on a fresh project only.
-- NOLOGIN until the owner enables it using configure_cloud_db. No credentials here.
CREATE ROLE arpit_shop_runtime NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS CONNECTION LIMIT 8;
GRANT CONNECT ON DATABASE postgres TO arpit_shop_runtime;
GRANT USAGE ON SCHEMA shop TO arpit_shop_runtime;
GRANT SELECT, INSERT ON shop.categories TO arpit_shop_runtime;
GRANT SELECT, INSERT, UPDATE ON shop.products TO arpit_shop_runtime;
GRANT SELECT, INSERT ON shop.videos TO arpit_shop_runtime;
GRANT SELECT ON shop.media_assets TO arpit_shop_runtime;
CREATE POLICY runtime_categories_read ON shop.categories FOR SELECT TO arpit_shop_runtime USING (true);
CREATE POLICY runtime_categories_insert ON shop.categories FOR INSERT TO arpit_shop_runtime WITH CHECK (true);
CREATE POLICY runtime_products_read ON shop.products FOR SELECT TO arpit_shop_runtime USING (true);
CREATE POLICY runtime_products_insert ON shop.products FOR INSERT TO arpit_shop_runtime WITH CHECK (true);
CREATE POLICY runtime_products_update ON shop.products FOR UPDATE TO arpit_shop_runtime USING (true) WITH CHECK (true);
CREATE POLICY runtime_videos_read ON shop.videos FOR SELECT TO arpit_shop_runtime USING (true);
CREATE POLICY runtime_videos_insert_draft ON shop.videos FOR INSERT TO arpit_shop_runtime WITH CHECK (status = 'draft' AND media_id IS NULL AND poster_id IS NULL AND published_at IS NULL);
CREATE POLICY runtime_media_read ON shop.media_assets FOR SELECT TO arpit_shop_runtime USING (true);
