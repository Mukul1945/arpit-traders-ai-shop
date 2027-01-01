# Phase 9.1 — website and gallery image backend

This is the first backend-only step. It does not modify the public frontend or
admin UI. Keep the currently working Render branch and Vercel deployment intact
until the complete feature is reviewed and verified.

## Database setup (development first)
Use the database owner to review and run `site_images.sql` once in a separate
development database that already has the private `shop` schema, `media_assets`
and the dedicated `arpit_shop_runtime` role. This SQL is an additive schema
migration; run it before the new backend serves image requests. It is not a
replacement for prior catalog migrations. Do not run it against production until
the frontend is ready, the permissions have been tested in PostgreSQL, and the
owner approves the rollout. Do not rerun it if the table already exists.

Only the existing restricted runtime service role can access the new table
through database permissions; there are no anon/authenticated client grants.
The API validates the existing owner credentials for all write/admin endpoints.
A Cloudinary delivery URL is public even while its catalog entry is draft.
Archiving hides the entry but does not delete the Cloudinary resource.

## API flow

- `GET /api/v1/site-images`: list published, verified site images (public).
- `GET /api/v1/admin/site-images`: list drafts, active and archived (owner).
- `POST /api/v1/admin/site-images`: create a draft with placement, title, alt,
  optional category and sort_order. Placements are about, hero, hero_mobile,
  logo and gallery. Category: shop, products, deliveries, construction, other.
- Existing `POST /api/v1/admin/media/sign` and `/complete`: use kind
  `site_image` and the draft ID. JPG, PNG and WebP only, max 8 MB. The existing
  signed-upload and provider-verification flow remains in place.
- `PUT /api/v1/admin/site-images/{id}`: edit title, alt, category and order.
- `POST /api/v1/admin/site-images/{id}/publish`: explicit publication after
  verified upload. Replacing a non-gallery slot archives the previous entry
  in a single transaction; gallery allows multiple entries.
- `POST /api/v1/admin/site-images/{id}/archive`: hide an entry without deleting
  the asset. A draft must be created for a replacement.

Tests run against disposable SQLite and simulated Cloudinary/auth responses;
they do not establish that PostgreSQL permissions or real uploads work.
Next step: implement React admin media controls and public image loading with
bundled image fallbacks, then validate on a preview environment.
