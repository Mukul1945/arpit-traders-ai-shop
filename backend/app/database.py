from collections.abc import Generator
from functools import lru_cache

from sqlalchemy import create_engine, event
from sqlalchemy.orm import Session, sessionmaker

from .config import get_settings


def database_url(raw: str) -> str:
    if raw.startswith("postgres://"):
        return raw.replace("postgres://", "postgresql+psycopg://", 1)
    if raw.startswith("postgresql://"):
        return raw.replace("postgresql://", "postgresql+psycopg://", 1)
    return raw


def make_engine(url: str):
    url = database_url(url)
    if url.startswith("sqlite"):
        # SQLite is allowed for local tests only. Production uses PostgreSQL.
        engine = create_engine(url, connect_args={"check_same_thread": False})
        @event.listens_for(engine, "connect")
        def fk_on(dbapi_connection, _):
            dbapi_connection.execute("PRAGMA foreign_keys=ON")
        return engine.execution_options(schema_translate_map={"shop": None})
    return create_engine(url, pool_pre_ping=True, pool_size=3, max_overflow=2)


@lru_cache
def session_factory():
    engine = make_engine(get_settings().database_url.get_secret_value())
    return sessionmaker(bind=engine, expire_on_commit=False)


def get_db() -> Generator[Session, None, None]:
    with session_factory()() as session:
        yield session
