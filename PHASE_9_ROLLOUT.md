# Arpit Traders — Phase 9 rollout and verification

The image, gallery, review, SEO and recovery changes belong to a single feature
branch and draft PR. Do not deploy the new backend ahead of its required
database migration. Do not change database TLS, the restricted runtime role, or
existing Cloudinary configuration.

## Before merging

1. Review the full PR and make sure the base is the intended production branch.
2. In a **separate test PostgreSQL database** with the existing shop schema,
   apply `backend/sql/site_images.sql` once. Check the existing
   `arpit_shop_runtime` role's grants and policies. Verify anon/authenticated
   clients cannot write the private schema. Do not run destructive SQL.
3. Use a preview backend and frontend with test credentials. Test sign-in,
   create draft, upload JPEG/WebP/PNG, publish, replace, edit alt text, archive,
   gallery categories/order, mobile banner, logo, and existing product/video
   uploads. Verify publicly visible pages show only published custom images.
   When the new gallery has no published photos, it is deliberately empty.
   When the image API is down, previously bundled site photos are used.
4. Run `python -m pytest -q` from backend (development requirements installed).
   Run `npm run build`, `npx tsc --noEmit`, and the scripts:
   `node scripts/test-admin-ssr.mjs`,
   `node scripts/test-dynamic-catalog.mjs`,
   `node scripts/test-public-site-images.mjs`,
   `node scripts/test-reviews-seo.mjs`.
   Mock SSR tests expect the build-time API base
   `https://catalog.example.test`; review SEO test also expects
   `VITE_GOOGLE_REVIEWS_ENABLED=true` and
   `VITE_GOOGLE_SITE_VERIFICATION=test_verification`.
   Never use mock values for production.
5. Confirm the shop name, precise map pin, address, opening hours, phone and
   Google profile link with the owner (existing website says 8 AM–8 PM).
   Review the privacy/terms page for actual business practices.

## Optional live Google reviews

The public profile link works even without API configuration. The website never
displays the old hardcoded reviews or rating. Live review content is fetched
only when a visitor reaches the review section or requests it manually, and
is not persisted or cached. Google Places API returns up to five relevant
reviews, not the full history; the total rating count comes from Google.

- Create/choose a Google Cloud project, enable Places API (New), enable billing,
  find and verify the exact Arpit Traders Place ID, and create a key restricted
  to Places API (New). Set a Google Cloud request quota and billing alerts;
  alerts do not enforce a hard spending cap. Review pricing and policies before
  enabling live reviews. Keep the API key server-side only.
- Render environment: `GOOGLE_PLACES_API_KEY`, `GOOGLE_PLACE_ID`,
  optionally `GOOGLE_REVIEWS_DAILY_LIMIT` (default 30). This cap is per process
  and resets on restart; Google Cloud quotas are the primary cost control.
- Vercel Production (and Preview if appropriate):
  `VITE_GOOGLE_REVIEWS_ENABLED=true` only once the backend is configured and
  costs are approved. Optional `VITE_GOOGLE_REVIEW_URL` is the public direct
  review link obtained from Google Business Profile > Ask for reviews. If
  absent, the profile link is used instead. Never place a secret in a VITE_
  variable.
- Verify a real response, reviewer attribution, review count/rating, and the
  Write a Google review button. The fallback is the profile link even if the
  review API fails or the quota is exhausted.

References:
- https://developers.google.com/maps/documentation/places/web-service/place-details
- https://developers.google.com/maps/documentation/places/web-service/policies
- https://developers.google.com/maps/billing-and-pricing/pricing

## Production sequence — only after approval and preview verification

1. Confirm SQL prerequisites and backup/restore plan. Run
   `backend/sql/site_images.sql` once as owner in the production database.
2. Merge the reviewed PR normally (no history rewrite). Ensure Render deploys
   the merged branch/commit, not the old backend-only feature branch. Ensure
   the working TLS certificate file and full database URL stay configured.
3. Confirm Render health: GET and HEAD
   `https://arpit-traders-backend.onrender.com/health`. Also verify GET
   `/api/v1/products`, `/api/v1/categories`, `/api/v1/videos`, and
   `/api/v1/site-images`. A health 200 alone does not prove database access.
4. Deploy Vercel Production with the correct frontend environment variables
   (`VITE_API_BASE_URL`, `VITE_SUPABASE_URL`,
   `VITE_SUPABASE_PUBLISHABLE_KEY`). CORS on Render must allow the exact
   production and selected preview origins. Do not expose database credentials
   or Cloudinary/Google secrets in frontend variables.
5. Visit the production website, admin, gallery, products, shorts and privacy
   page. Upload the real storefront photo in Website Images > About; publish it.
   Test mobile, another browser, and a new session after inactivity.
6. If there is a regression, roll back the frontend/backend to the last good
   deployments. The additive image table can remain; do not drop it or existing
   data as a routine rollback.

## Local SEO follow-through

- In Google Business Profile, Edit profile > Website, enter
  https://arpit-traders-ai-shop.vercel.app (the canonical production URL).
- In Search Console, add a URL-prefix property for that URL. Use HTML tag
  verification: copy only the content token into Vercel Production
  `VITE_GOOGLE_SITE_VERIFICATION`, rebuild, then verify in Search Console.
- Submit https://arpit-traders-ai-shop.vercel.app/sitemap.xml. Inspect the
  homepage, products, galleries and published product URLs. The sitemap
  intentionally returns 503 during a catalog outage rather than removing
  current product/video URLs.
- Use descriptive image alt text, current product descriptions, original shop
  photos, and consistent business hours/address. Check Search Console's
  performance report and Business Profile performance weekly. Do not add
  self-serving review/aggregate-rating markup or promise guaranteed rankings.

## Backend availability

Render Free can still sleep; the code does not bypass service limits. The
homepage retains static content while API reads fail and makes a limited
number of recovery attempts while the visitor is present. Other catalog
screens offer retry. UptimeRobot may monitor GET or HEAD /health (five-minute
interval as available); verify actual 200 responses in monitoring history.
Monitor a public product GET separately to distinguish database/API failures
from liveness. An always-on Render instance is the dependable solution for
production if cold starts are unacceptable.
