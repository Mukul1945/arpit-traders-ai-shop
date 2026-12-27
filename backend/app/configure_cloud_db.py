"""One-time local setup of the restricted Supabase role; never run on Vercel."""
from getpass import getpass
from pathlib import Path
import re
import secrets
import sys
from urllib.parse import urlsplit

import certifi
from dotenv import dotenv_values, set_key
import psycopg
from psycopg import sql
from sqlalchemy.engine import URL

ROLE = "arpit_shop_runtime"


def connection_options(host: str, ca: str) -> dict:
    if not re.fullmatch(r"aws-\d+-[a-z0-9-]+\.pooler\.supabase\.com", host):
        raise ValueError("Copy the Session pooler hostname exactly from Supabase Connect.")
    return {
        "host": host, "port": 5432, "dbname": "postgres",
        "sslmode": "verify-full", "sslrootcert": ca, "connect_timeout": 12,
    }


def runtime_url(ref: str, password: str, opts: dict) -> str:
    return URL.create(
        "postgresql+psycopg", username=f"{ROLE}.{ref}", password=password,
        host=opts["host"], port=opts["port"], database=opts["dbname"],
        query={"sslmode": opts["sslmode"], "sslrootcert": opts["sslrootcert"],
               "connect_timeout": str(opts["connect_timeout"])},
    ).render_as_string(hide_password=False)


def main() -> int:
    env = Path(".env")
    if not env.is_file():
        print("Run from backend after configuring its local .env file.")
        return 1
    config = dotenv_values(env)
    current = config.get("DATABASE_URL") or ""
    if not current.startswith("sqlite:"):
        print("Existing DATABASE_URL is not SQLite; refusing to change or rotate it automatically.")
        return 1
    host_name = urlsplit(config.get("SUPABASE_URL") or "").hostname or ""
    if not re.fullmatch(r"[a-z0-9]{20}\.supabase\.co", host_name):
        print("Set the correct SUPABASE_URL first.")
        return 1
    ref = host_name.split(".")[0]
    print("This enables the pre-created restricted role and replaces only DATABASE_URL in backend/.env.")
    print("The SQLite database file is preserved. The owner password will not be saved.")
    host = input("Session pooler hostname (not the full connection string): ").strip()
    ca_input = input("TLS certificate path (Enter for installed CA bundle): ").strip().strip('"')
    ca = str(Path(ca_input).resolve()) if ca_input else certifi.where()
    if not Path(ca).is_file():
        print("Certificate file not found. No changes made.")
        return 1
    try:
        opts = connection_options(host, ca)
    except ValueError as err:
        print(err)
        return 1
    owner_password = getpass("Supabase database password (input hidden): ")
    if not owner_password:
        print("A database password is required.")
        return 1
    phase = "owner connection"
    try:
        with psycopg.connect(**opts, user=f"postgres.{ref}", password=owner_password, autocommit=True) as owner:
            del owner_password
            phase = "role checks"
            result = owner.execute(
                "select rolcanlogin, rolsuper, rolcreaterole, rolcreatedb, rolbypassrls "
                "from pg_roles where rolname=%s", (ROLE,)
            ).fetchone()
            if result is None or any(result):
                print("Role missing, already enabled, or unexpected privileges. No changes made; ask for review.")
                return 1
            password = secrets.token_urlsafe(36)
            hashed = owner.pgconn.encrypt_password(password.encode(), ROLE.encode(), b"scram-sha-256").decode()
            phase = "enable restricted login"
            owner.execute(sql.SQL("ALTER ROLE {} LOGIN PASSWORD {}").format(sql.Identifier(ROLE), sql.Literal(hashed)))
            try:
                phase = "restricted login / catalog check"
                with psycopg.connect(**opts, user=f"{ROLE}.{ref}", password=password) as runtime:
                    identity = runtime.execute("select current_user").fetchone()[0]
                    if identity != ROLE:
                        raise RuntimeError("Unexpected runtime role")
                    counts = [runtime.execute("select count(*) from shop." + name).fetchone()[0]
                              for name in ("products", "categories", "videos")]
                    restricted = runtime.execute(
                        "select not has_table_privilege(current_user, 'shop.enquiries', 'SELECT') "
                        "and not has_table_privilege(current_user, 'shop.products', 'DELETE')"
                    ).fetchone()[0]
                    if not restricted:
                        raise RuntimeError("Unexpected runtime privileges")
                phase = "save local configuration"
                success, _, _ = set_key(str(env), "DATABASE_URL", runtime_url(ref, password, opts), quote_mode="always")
                if not success:
                    raise RuntimeError("Unable to save dotenv")
            except (Exception, KeyboardInterrupt):
                # No live application used this role yet. Undo first-time enablement on failure.
                try:
                    owner.execute(sql.SQL("ALTER ROLE {} NOLOGIN PASSWORD NULL").format(sql.Identifier(ROLE)))
                    print("Restricted role login disabled again after setup failure.")
                except Exception:
                    print("Could not disable the new login; contact the project owner before retrying.")
                raise
            print(f"Cloud connection verified: {counts[0]} products, {counts[1]} categories, {counts[2]} videos.")
            print("Only the restricted database URL was saved to backend/.env. Restart FastAPI.")
            return 0
    except (Exception, KeyboardInterrupt) as err:
        # Avoid printing exception details that might contain secrets or a connection URI.
        print(f"Setup stopped during {phase}: {type(err).__name__}. Check host, password, TLS certificate, and role.")
        return 1


if __name__ == "__main__":
    sys.exit(main())

