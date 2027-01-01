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
    assert client.put(f"{path}/{product_id}", json={**item, "title": "Updated title", "status": "published"}, headers=auth()).status_code == 200
    assert client.get("/api/v1/products/test-product").json()["title"] == "Updated title"
    assert any(p["title"] == "Updated title" for p in client.get("/api/v1/products").json())
    assert client.get("/api/v1/products").headers["cache-control"] == "no-store"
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


@pytest.fixture
def media_client(client, monkeypatch):
    from pydantic import SecretStr
    from app import media
    old = client.app.dependency_overrides[get_settings]
    client.app.dependency_overrides[get_settings] = lambda: old().model_copy(update={
        "cloudinary_cloud_name": "examplecloud",
        "cloudinary_api_key": SecretStr("test-key"),
        "cloudinary_api_secret": SecretStr("test-secret"),
    })
    def verified(data, settings):
        prefix = "https://res.cloudinary.com/examplecloud/"
        pid = data["public_id"]
        if data["kind"] in ("product", "site_image"):
            return prefix + "image/upload/v1/" + pid + ".jpg", None
        return prefix + "video/upload/v1/" + pid + ".mp4", prefix + "video/upload/so_0/v1/" + pid + ".jpg"
    monkeypatch.setattr(media, "verify_provider", verified)
    return client


def test_media_upload_owner_only_and_image_attach(media_client):
    c = media_client
    product = c.get("/api/v1/admin/products", headers=auth()).json()[0]
    payload = {"kind": "product", "target_id": product["id"], "size": 1024, "mime_type": "image/jpeg"}
    path = "/api/v1/admin/media"
    assert c.post(path + "/sign", json=payload).status_code == 401
    assert c.post(path + "/sign", json=payload, headers=auth("other")).status_code == 403
    assert c.post(path + "/sign", json={**payload, "size": 9*1024*1024}, headers=auth()).status_code == 422
    assert c.post(path + "/sign", json={**payload, "mime_type": "image/svg+xml"}, headers=auth()).status_code == 422
    signed = c.post(path + "/sign", json=payload, headers=auth())
    assert signed.status_code == 200, signed.text
    fields = signed.json()["fields"]
    assert fields["overwrite"] == "false" and fields["type"] == "upload"
    assert fields["public_id"].startswith("arpit-traders/product/")
    assert "test-secret" not in signed.text
    ticket = signed.json()["ticket"]
    assert c.post(path + "/complete", json={"ticket": ticket}, headers=auth("other")).status_code == 403
    assert c.post(path + "/complete", json={"ticket": ticket[:-1] + ("0" if ticket[-1] != "0" else "1")}, headers=auth()).status_code == 400
    r = c.post(path + "/complete", json={"ticket": ticket}, headers=auth())
    assert r.status_code == 200, r.text
    assert len(r.json()) == 1 and r.json()[0]["resource_type"] == "image"
    assert c.post(path + "/complete", json={"ticket": ticket}, headers=auth()).json() == r.json()
    assert c.get(path + "/product/" + product["id"], headers=auth()).json() == r.json()
    assert c.get(path + "/product/" + product["id"]).status_code == 401
    detail = c.get("/api/v1/products/" + product["slug"]).json()
    assert detail["image_urls"] == [r.json()[0]["secure_url"]]
    assert next(p for p in c.get("/api/v1/products").json() if p["id"] == product["id"])["image_urls"] == detail["image_urls"]
    assert "image_urls" not in c.get("/api/v1/admin/products", headers=auth()).json()[0]


def test_video_upload_stays_draft(media_client):
    c = media_client
    video = c.get("/api/v1/admin/videos", headers=auth()).json()[0]
    publish = f"/api/v1/admin/videos/{video['id']}/publish"
    assert c.post(publish).status_code == 401
    assert c.post(publish, headers=auth("other")).status_code == 403
    assert c.post(publish, headers=auth()).status_code == 409
    payload = {"kind": "video", "target_id": video["id"], "size": 4096, "mime_type": "video/mp4"}
    signed = c.post("/api/v1/admin/media/sign", json=payload, headers=auth())
    assert signed.status_code == 200, signed.text
    r = c.post("/api/v1/admin/media/complete", json={"ticket": signed.json()["ticket"]}, headers=auth())
    assert r.status_code == 200, r.text
    assert {a["resource_type"] for a in r.json()} == {"video", "image"}
    assert c.post("/api/v1/admin/media/sign", json=payload, headers=auth()).status_code == 409
    assert c.get("/api/v1/videos").json() == []
    after = next(v for v in c.get("/api/v1/admin/videos", headers=auth()).json() if v["id"] == video["id"])
    assert after["status"] == "draft" and after["media_id"] and after["poster_id"]
    assert c.post(publish, headers=auth()).status_code == 200
    public = c.get("/api/v1/videos").json()
    assert len(public) == 1 and public[0]["slug"] == video["slug"]
    assert c.get("/api/v1/videos/" + video["slug"]).json() == public[0]
    assert c.post(publish, headers=auth()).status_code == 409


def test_media_rejects_unverified_provider_metadata(monkeypatch):
    from app import media
    from fastapi import HTTPException
    settings = Settings(database_url="sqlite://", cloudinary_cloud_name="examplecloud",
                        cloudinary_api_key="test-key", cloudinary_api_secret="test-secret")
    pid = "arpit-traders/video/record/test"
    data = {"kind": "video", "public_id": pid, "size": 123}
    asset = {"public_id": pid, "resource_type": "video", "type": "upload", "format": "mp4",
             "bytes": 123, "version": 42, "width": 1080, "height": 1920, "duration": 20,
             "secure_url": f"https://res.cloudinary.com/examplecloud/video/upload/v42/{pid}.mp4"}
    class FakeClient:
        def __init__(self, **kwargs): pass
        def __enter__(self): return self
        def __exit__(self, *args): pass
        def get(self, url, **kwargs): return httpx.Response(200, json=asset)
    monkeypatch.setattr(media.httpx, "Client", FakeClient)
    video, poster = media.verify_provider(data, settings)
    assert video == asset["secure_url"] and "/video/upload/so_0/" in poster
    asset["duration"] = 181
    with pytest.raises(HTTPException) as err:
        media.verify_provider(data, settings)
    assert err.value.status_code == 422
    asset["duration"] = 30
    asset["secure_url"] = "https://example.com/evil.mp4"
    with pytest.raises(HTTPException) as err:
        media.verify_provider(data, settings)
    assert err.value.status_code == 422


def test_site_image_lifecycle(media_client):
    c = media_client
    admin = "/api/v1/admin/site-images"
    public = "/api/v1/site-images"
    params = {"placement": "about", "title": "Real shop photo", "alt": "Arpit Traders in Bundki"}

    def create(placement="about"):
        r = c.post(admin, json={**params, "placement": placement}, headers=auth())
        assert r.status_code == 201, r.text
        return r.json()["id"]

    def upload(image_id):
        payload = {"kind": "site_image", "target_id": image_id, "size": 1024, "mime_type": "image/png"}
        assert c.post("/api/v1/admin/media/sign", json=payload, headers=auth("other")).status_code == 403
        assert c.post("/api/v1/admin/media/sign", json={**payload, "mime_type": "image/svg+xml"}, headers=auth()).status_code == 422
        signed = c.post("/api/v1/admin/media/sign", json=payload, headers=auth())
        assert signed.status_code == 200, signed.text
        assert signed.json()["upload_url"].endswith("/image/upload")
        ticket = signed.json()["ticket"]
        r = c.post("/api/v1/admin/media/complete", json={"ticket": ticket}, headers=auth())
        assert r.status_code == 200, r.text
        assert r.json()[0]["resource_type"] == "image"
        assert c.post("/api/v1/admin/media/complete", json={"ticket": ticket}, headers=auth()).json() == r.json()
        assert c.post("/api/v1/admin/media/sign", json=payload, headers=auth()).status_code == 409

    assert c.get(admin).status_code == 401
    assert c.get(admin, headers=auth("other")).status_code == 403
    assert c.post(admin, json=params, headers=auth("other")).status_code == 403
    assert c.post(admin, json={**params, "status": "published"}, headers=auth()).status_code == 422
    assert c.post(admin, json={**params, "alt": "   "}, headers=auth()).status_code == 422
    a = create()
    assert c.get(public).json() == []
    assert c.post(f"{admin}/{a}/publish", headers=auth()).status_code == 409
    upload(a)
    assert c.get(public).json() == []
    assert c.post(f"{admin}/{a}/publish", headers=auth()).status_code == 200
    assert [x["id"] for x in c.get(public).json()] == [a]
    b = create()
    upload(b)
    assert [x["id"] for x in c.get(public).json()] == [a]
    assert c.post(f"{admin}/{b}/publish", headers=auth()).status_code == 200
    assert [x["id"] for x in c.get(public).json()] == [b]
    assert next(x for x in c.get(admin, headers=auth()).json() if x["id"] == a)["status"] == "archived"
    for _ in range(2):
        gallery = create("gallery")
        upload(gallery)
        assert c.post(f"{admin}/{gallery}/publish", headers=auth()).status_code == 200
    assert len(c.get(public).json()) == 3
    assert c.put(f"{admin}/{b}", json={"title": "Updated", "alt": "Shop entrance", "sort_order": 5}, headers=auth()).status_code == 200
    assert c.post(f"{admin}/{b}/archive", headers=auth()).status_code == 200
    assert len(c.get(public).json()) == 2
