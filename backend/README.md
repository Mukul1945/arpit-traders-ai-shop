# Arpit Traders API — Phase 8 foundation

Separate FastAPI service and development-only owner dashboard at /admin. The production frontend remains unchanged. The Supabase schema and initial catalog are provisioned separately; runtime credentials and live authentication have been verified locally by the owner. Signed Cloudinary uploads are implemented but have not been tested with a real asset. There is no production API deployment.

## Python 3.12 local development (PowerShell)

From the repository root:

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
Copy-Item .env.example .env
```

Edit `.env` privately. For the local smoke test without Supabase, set
`DATABASE_URL=sqlite:///./local.db` in `.env`. Then initialize the disposable local database:

```powershell
.\.venv\Scripts\python.exe -c "from app.config import get_settings; from app.database import make_engine; from app.models import Base; Base.metadata.create_all(make_engine(get_settings().database_url.get_secret_value()))"
.\.venv\Scripts\python.exe -m app.seed
.\.venv\Scripts\python.exe -m uvicorn app.main:create_app --factory --reload --port 8000
```

Open http://127.0.0.1:8000/docs and http://127.0.0.1:8000/api/v1/products.
SQLite is only for local development/tests; the production schema uses PostgreSQL.
The initial seed is idempotent: existing rows are not overwritten, and videos are drafts.

## Supabase setup (after owner approval)

1. Create a project in the owner’s Supabase account. Keep the database password in the owner’s password manager.
2. Create exactly one Auth user (the owner), turn off public registration, and configure MFA before production.
3. Copy the Auth user UUID into the server-only `ADMIN_USER_ID` variable.
4. Set the project URL and publishable key. FastAPI verifies bearer sessions with Supabase Auth online and compares the verified user UUID with the single configured admin UUID. User-controlled metadata is never a grant of admin rights.
5. For a local login test use the disposable SQLite database above. For cloud data use the dedicated PostgreSQL runtime connection privately in `DATABASE_URL`, with TLS. For a new database only, use a temporary migration-owner credential for `alembic upgrade head` and `python -m app.seed` after review. The existing project has already been initialized; do not recreate it.
6. The dedicated least-privilege runtime role and policies are recorded in `sql/runtime_permissions.sql` and are already applied to the Arpit Traders project with login disabled. Enable and verify the role locally using the steps below before deployment. Use only its credential in the deployed service. Do not grant the Supabase anon/authenticated client roles access to the private `shop` schema or expose it via the data API. The migration SQL enables RLS with no public policies. Do not use the project owner role in a production web service.

No real credentials should be committed, pasted into chat, or placed in browser source. Admin is disabled until all auth settings are present. Do not use real customer data in local dev.

## Connect the existing local backend to Supabase PostgreSQL

The existing Supabase project already has schema, seed data, and the restricted
`arpit_shop_runtime` role. Do not rerun the initial migration or seed. The owner
dashboard can edit the remote database after the connection; this is independent
of the already deployed public storefront (still static).

1. Stop the local FastAPI server. In the Supabase dashboard, click **Connect**
   and select **Session pooler**, port 5432. Copy its actual hostname (no password).
2. From the backend folder with the existing Python virtual environment activated,
   run `python -m app.configure_cloud_db`. Enter the hostname, optional TLS CA
   certificate path (default is the installed public CA bundle), and the database
   owner password at the hidden prompt. This is not the admin login password.
3. The helper creates a random runtime password locally, enables the pre-created
   role with a SCRAM verifier, and verifies a TLS-encrypted, hostname-verified
   runtime connection and catalog row counts. Only after successful verification
   does it update `DATABASE_URL` in the ignored local `.env` file. The owner
   password is not stored. No customer data or videos are uploaded.
4. Restart FastAPI and open `/api/v1/products` and your owner dashboard. Test
   using draft records only; changes now affect the cloud database, not SQLite.
   The prior SQLite file is retained. To return to local testing, set
   `DATABASE_URL=sqlite:///./local.db` privately and restart.

If TLS verification fails, obtain the trusted certificate from Supabase Database
Settings and retry with its local path. Never disable TLS verification. If login
was already enabled or a setup attempt couldn't roll it back, stop and request
review rather than automatically rotating a working runtime credential.

## Owner dashboard — local development

1. In Supabase Authentication → Users, copy the owner user UUID. In Authentication settings, disable new user signups before connecting the dashboard. Configure and enforce MFA before production.
2. In the project Connect/API settings, copy the HTTPS project URL and **publishable** key (starts with `sb_publishable_`). Do not use a service-role/secret key.
3. In `backend/.env`, set `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, and `ADMIN_USER_ID`. Keep the local SQLite URL for the first test. Start the API as described above.
4. From the repository root in a second PowerShell terminal:

   ```powershell
   Copy-Item .env.example .env.local
   npm ci
   npm run dev
   ```

   Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env.local` and restart Vite. The development API base is `http://localhost:8000`. Match the frontend port to an allowed CORS origin.
5. Open `http://localhost:8080/admin` (or the URL Vite prints plus `/admin`). Sign in with your own account. FastAPI checks the authenticated UUID on every admin request; other authenticated users cannot access administrative data.
6. Test catalog operations using disposable local records. Sign out when finished. Sessions are memory-only and a refresh requires login again. Media uploads are available when configured; public catalog integration uses the configured API URL.

A production preview requires an HTTPS API URL. Never put the database URL, owner ID, Cloudinary secret, or Supabase service-role key in frontend variables. Local HTTP API access is development-only.

## API surface

- `GET /health` (process liveness)
- `GET /api/v1/categories`
- `GET /api/v1/products` (category filter; paginated)
- `GET /api/v1/products/{slug}`
- `GET /api/v1/videos` and `GET /api/v1/videos/{slug}` (only published videos with media and poster)
- Owner-only `GET /api/v1/admin/me`
- Owner-only product list, create, replace, archive; category create
- Owner-only video list and draft creation

The public storefront loads published records when VITE_API_BASE_URL is set.
Enquiry tables exist but public enquiry submission is intentionally not enabled until
spam prevention, privacy/retention choices and a secure admin list are implemented.
Video publication is owner-only and requires verified video media and poster. PostgreSQL additionally requires the opt-in development migration below.

## Cloudinary media uploads (owner only)

1. Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`
   in the ignored backend `.env`. Restart FastAPI. Never add them to frontend
   environment variables, paste secrets in chat, or check them into Git.
2. The permissions in `sql/media_permissions.sql` are already applied to the
   Arpit Traders Supabase project. For a fresh project only, apply them once after
   the restricted runtime permissions. No password changes are required.
3. Open `/admin` and sign in. In Products, click **Images** on a non-archived
   product. Select JPG/PNG/WebP up to 8 MB (maximum eight images per product).
   In Shorts & Reels, create or choose a video draft, click **Upload video**,
   and select an MP4 up to 50 MB and 180 seconds.
4. Clicking Upload to Cloudinary sends your file to the cloud. These are public
   delivery assets: anyone who obtains the delivery URL may view them, even
   if the catalog record is a draft. Use only approved promotional material.
   Uploading alone does not publish a video.
5. The owner endpoint signs fixed fields only, with a random scoped public ID and
   no overwrite. The browser posts directly to Cloudinary (no large file proxy).
   The server authenticates every request and verifies actual asset ID, type,
   format, byte count, dimensions, duration, and HTTPS URL using the Cloudinary
   Admin API before writing the DB link. A video thumbnail is derived from its
   first frame via a Cloudinary delivery transformation. The video stays a draft.
6. If upload completes but saving fails, keep the media panel open and use
   **Retry saving uploaded media** before the 30-minute association ticket
   expires. Do not repeatedly upload the same file. If you close the panel or
   an upload is rejected after reaching Cloudinary, an unlinked asset may remain;
   inspect the Cloudinary media library and remove it manually if appropriate.
   No automatic deletion, overwrite, or asset replacement is implemented.

The provider's upload signature itself is valid for up to an hour. The association
ticket is shorter-lived and HMAC authenticated. Browser-level file-size and file
type checks are repeated at server verification; direct upload can consume
storage before verification. Use an owner-only account and monitor limits.
Tests simulate Cloudinary responses; a real sample upload is required before
production. The public catalog uses Cloudinary optimized product images.

## Testing

```powershell
.\.venv\Scripts\python.exe -m pytest -q
```

Tests use disposable SQLite and simulated Supabase authentication, not real credentials.
They cover initial seed, public queries, admin rejection and owner-only authorization,
product lifecycle, duplicate prevention, and draft visibility. PostgreSQL migration SQL can be generated
without connecting using `alembic upgrade head --sql`. Do not run downgrade against live data without a backup.

## Deployment gate

Before deploying: test migrations against actual Supabase PostgreSQL, configure and test the runtime role,
verify live Supabase Auth (including MFA), enforce HTTPS, choose production hosting, set exact CORS origins,
verify real media uploads, enforce MFA, protect enquiry submissions, and perform public frontend integration tests.
No production deployment is included in the foundation.

## Phase 8.6 — local integration (development branch only)

Keep your existing ignored environment files. Set the frontend root `.env.local`
to `VITE_API_BASE_URL=http://127.0.0.1:8001` (if running FastAPI on port 8001).
Start FastAPI from backend with `python -m uvicorn app.main:create_app --factory --reload --port 8001`
and Vite from the repository root with `npm run dev`. When the API URL is configured,
the home, products, detail, related links, quotations, shorts and sitemap use published
API records. A failed API request shows an error, not old static products. If no API
URL is configured, the original static website remains available. Reload or revisit
the public page after saving an admin change; this is not a WebSocket live feed.
The most recently attached product image is the cover; otherwise existing matching
local images or a shop logo are used. No new cloud assets are required for text edits.

Video publication: the code supports explicit owner confirmation after media upload.
For PostgreSQL, apply `sql/video_publication_permissions.sql` once to a **separate development
database** after the media permissions. Do not apply it to production as part of this
phase. Without this migration, publishing remains blocked by the database permissions.
Draft records are hidden from the catalog; Cloudinary delivery URLs themselves are public.
No production deployment or real video publication is part of this change.

For a repeatable frontend SSR check, build with a dummy HTTPS API URL and run the
mock test from the repository root (PowerShell):
```powershell
$env:VITE_API_BASE_URL = "https://catalog.example.test"
npm run build
node scripts/test-dynamic-catalog.mjs
Remove-Item Env:VITE_API_BASE_URL
```
This test runs locally against simulated records, including an edited product, an
archived product, a published short, sitemap entries and API failures.
