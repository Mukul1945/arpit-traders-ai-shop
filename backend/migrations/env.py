from alembic import context
from sqlalchemy import create_engine, pool

from app.config import get_settings
from app.database import database_url
from app.models import Base

target_metadata = Base.metadata
url = database_url(get_settings().database_url.get_secret_value())


def run_migrations_offline():
    if not url.startswith("postgresql"):
        raise RuntimeError("Alembic migrations target PostgreSQL; SQLite is test-only")
    context.configure(url=url, target_metadata=target_metadata, literal_binds=True, include_schemas=True, version_table_schema="shop")
    context.execute("CREATE SCHEMA IF NOT EXISTS shop")
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online():
    if not url.startswith("postgresql"):
        raise RuntimeError("Alembic migrations target PostgreSQL; SQLite is test-only")
    engine = create_engine(url, poolclass=pool.NullPool)
    with engine.connect() as connection:
        # The version table lives inside the private schema too.
        connection.exec_driver_sql("CREATE SCHEMA IF NOT EXISTS shop")
        connection.commit()
        context.configure(connection=connection, target_metadata=target_metadata,
                          include_schemas=True, version_table_schema="shop", include_name=lambda name, type_, parent: type_ != "schema" or name == "shop")
        with context.begin_transaction():
            context.run_migrations()
    engine.dispose()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
