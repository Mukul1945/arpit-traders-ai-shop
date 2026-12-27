# Arpit Traders API — Phase 8 foundation

Separate FastAPI service. The currently deployed React frontend deliberately remains unchanged.
No Cloudinary data has been uploaded, Supabase has not been connected, and there is no production API deployment.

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
5. Set the PostgreSQL connection string privately in `DATABASE_URL` (the Supabase direct/session-pooler connection suitable for migrations, with TLS). Use a temporary migration-owner credential for migrations only. Run `alembic upgrade head` and `python -m app.seed` in the correct environment after review.
6. Before production, configure a dedicated least-privilege database runtime role with only necessary schema/table access and explicit RLS policies for that role; use its credential in the deployed service. Do not grant the Supabase anon/authenticated client roles access to the private `shop` schema or expose it via the data API. The migration SQL enables RLS with no public policies. Do not use the project owner role in a production web service.

No real credentials should be committed, pasted into chat, or placed in browser source. Admin is disabled until all auth settings are present. Do not use real customer data in local dev.

## API surface

- `GET /health` (process liveness)
- `GET /api/v1/categories`
- `GET /api/v1/products` (category filter; paginated)
- `GET /api/v1/products/{slug}`
- `GET /api/v1/videos` and `GET /api/v1/videos/{slug}` (only published videos with media and poster)
- Owner-only `GET /api/v1/admin/me`
- Owner-only product list, create, replace, archive; category create
- Owner-only video list and draft creation

The frontend is still static; it will be connected once cloud data/media is available.
Enquiry tables exist but public enquiry submission is intentionally not enabled until
spam prevention, privacy/retention choices and a secure admin list are implemented.
Video publication is intentionally disabled until signed media upload, validation and owner approval.
No Cloudinary secret is used yet.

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
add upload verification, protect enquiry submissions, and perform frontend integration tests.
No production deployment is included in the foundation.
