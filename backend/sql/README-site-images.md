# Phases 9.1–9.2 — website and gallery image management

The backend and owner administration interface are implemented. The visitor-facing website still uses bundled images. Keep the currently working Render branch and Vercel deployment intact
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
Next step: implement public image loading with bundled image fallbacks, then validate on a preview environment.


## Admin preview checklist

1. Start the development backend against a test database and the frontend with
   the existing development configuration. Sign in as the owner.
2. Open Website Images. Create an About Us draft with title and alt text.
   Upload a permitted image, close the upload panel, then confirm publication.
3. Create a replacement and verify the old published record becomes archived.
4. Open Gallery. Create a draft, upload a photo, publish, edit description and
   display order, filter by category, then archive. Repeat for other photos.
5. Simulate a failed upload completion: use Retry saving uploaded media rather
   than uploading again. Check that a draft is never publicly listed.
6. Check existing product/video upload functionality and mobile layout.
7. Sign out and confirm image controls are inaccessible.
8. After the public image integration, verify the uploaded photo is visible
   only after publishing; archiving falls back to the original website image.

Phase 9.2 validation: TypeScript, targeted ESLint, frontend production build,
and unauthenticated admin SSR/noindex smoke test passed locally. Browser
interaction and actual Cloudinary/PostgreSQL preview verification remain
required before production deployment. The gallery accepts multiple records
with one image uploaded per draft.
