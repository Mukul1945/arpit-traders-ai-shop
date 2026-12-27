from uuid import uuid4

import httpx
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import sessionmaker

from app.config import Settings, get_settings
from app.database import make_engine, get_db
from app.main import create_app
from app.models import Base
from app.seed import seed_catalog

ADMIN_ID = uuid4()
OTHER_ID = uuid4()


@pytest.fixture
def client(tmp_path, monkeypatch):
    db_url = "sqlite:///" + str(tmp_path / "test.db")
    monkeypatch.setenv("DATABASE_URL", db_url)
    get_settings.cache_clear()
    engine = make_engine(db_url)
    Base.metadata.create_all(engine)
    factory = sessionmaker(bind=engine, expire_on_commit=False)
    with factory() as db:
        seed_catalog(db)
        seed_catalog(db)  # verify duplicate-safe seed
    app = create_app()
    app.dependency_overrides[get_settings] = lambda: Settings(
        database_url=db_url, supabase_url="https://example.supabase.co",
        supabase_publishable_key="test-only", admin_user_id=ADMIN_ID,
    )
    def session():
        with factory() as db:
            yield db
    app.dependency_overrides[get_db] = session

    def fake_auth(url, *, headers, **kwargs):
        token = headers["Authorization"].split(" ")[-1]
        if token == "admin":
            return httpx.Response(200, json={"id": str(ADMIN_ID)})
        if token == "other":
            return httpx.Response(200, json={"id": str(OTHER_ID), "user_metadata": {"role": "admin"}})
        return httpx.Response(401)

    monkeypatch.setattr("app.security.httpx.get", fake_auth)
    with TestClient(app) as test:
        yield test
    engine.dispose()
    get_settings.cache_clear()


def auth(token="admin"):
    return {"Authorization": f"Bearer {token}"}


def test_public_catalog_and_seed(client):
    assert client.get("/health").status_code == 200
    assert len(client.get("/api/v1/products").json()) == 7
    assert len(client.get("/api/v1/categories").json()) == 7
    assert len(client.get("/api/v1/products?category=cement").json()) == 1
    assert client.get("/api/v1/products/acc-cement").status_code == 200
    assert client.get("/api/v1/products/missing").status_code == 404
    assert client.get("/api/v1/products?limit=0").status_code == 422
    assert client.get("/api/v1/videos").json() == []
    assert client.get("/api/v1/videos/acc-cement-showcase").status_code == 404


def test_single_admin(client):
    path = "/api/v1/admin/me"
    unauthenticated = client.get(path)
    assert unauthenticated.status_code == 401
    assert unauthenticated.headers["cache-control"] == "no-store"
    assert client.get(path, headers=auth("bad")).status_code == 401
    assert client.get(path, headers=auth("other")).status_code == 403
    owner = client.get(path, headers=auth())
    assert owner.json()["id"] == str(ADMIN_ID)
    assert owner.headers["cache-control"] == "no-store"
    assert client.get("/api/v1/admin/products", headers=auth("other")).status_code == 403


def test_admin_product_lifecycle(client):
    category_id = client.get("/api/v1/categories").json()[0]["id"]
    item = {"slug": "test-product", "title": "Test material", "description": "Example", "category_id": category_id}
    path = "/api/v1/admin/products"
    assert client.post(path, json=item).status_code == 401
    assert client.post(path, json={**item, "title": ""}, headers=auth()).status_code == 422
    created = client.post(path, json=item, headers=auth())
    assert created.status_code == 201, created.text
    product_id = created.json()["id"]
    assert client.post(path, json=item, headers=auth()).status_code == 409
    assert client.get("/api/v1/products/test-product").status_code == 404
    assert client.put(f"{path}/{product_id}", json={**item, "status": "published"}, headers=auth()).status_code == 200
    assert client.get("/api/v1/products/test-product").status_code == 200
    assert client.delete(f"{path}/{product_id}", headers=auth()).status_code == 204
    assert client.get("/api/v1/products/test-product").status_code == 404


def test_video_drafts(client):
    path = "/api/v1/admin/videos"
    assert len(client.get(path, headers=auth()).json()) == 3
    data = {"slug": "new-video", "title": "Example video", "description": "Draft only"}
    assert client.post(path, json={**data, "status": "published"}, headers=auth()).status_code == 422
    assert client.post(path, json=data, headers=auth()).status_code == 201
    assert client.get("/api/v1/videos/new-video").status_code == 404


def test_unconfigured_admin_is_closed(client):
    # Explicitly clear auth settings: the developer's .env and shell variables
    # must not configure a test that simulates an unconfigured service.
    client.app.dependency_overrides[get_settings] = lambda: Settings(
        _env_file=None,
        database_url="sqlite://",
        supabase_url="",
        supabase_publishable_key="",
        admin_user_id=None,
    )
    assert client.get("/api/v1/admin/me", headers=auth()).status_code == 503
