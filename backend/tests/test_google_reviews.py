import httpx
from fastapi.testclient import TestClient
from app.config import get_settings, Settings
from app.main import create_app
import app.google_reviews as reviews


def test_google_reviews_optional_and_safe(monkeypatch):
    monkeypatch.setenv("DATABASE_URL", "sqlite://")
    get_settings.cache_clear()
    app = create_app()
    settings = Settings(database_url="sqlite://")
    app.dependency_overrides[get_settings] = lambda: settings
    with TestClient(app) as client:
        assert client.get("/api/v1/google-reviews").status_code == 503
        settings = Settings(database_url="sqlite://", google_place_id="ChIJexample123",
                            google_places_api_key="test-key", google_reviews_daily_limit=2)
        monkeypatch.setattr(reviews, "_day", None)
        monkeypatch.setattr(reviews, "_count", 0)
        def fake(url, **kwargs):
            assert url == "https://places.googleapis.com/v1/places/ChIJexample123"
            assert kwargs["headers"]["X-Goog-Api-Key"] == "test-key"
            return httpx.Response(200, request=httpx.Request("GET", url), json={
                "rating": 4.8, "userRatingCount": 6,
                "reviews": [
                    {"rating": 2, "authorAttribution": {"displayName": "Actual reviewer",
                     "uri": "https://www.google.com/maps/contrib/123",
                     "photoUri": "https://evil.example/track"}, "text": {"text": "Review text"}},
                ],
                "googleMapsLinks": {"writeAReviewUri": "https://www.google.com/maps/test"},
            })
        monkeypatch.setattr(reviews.httpx, "get", fake)
        response = client.get("/api/v1/google-reviews")
        assert response.status_code == 200
        assert response.headers["cache-control"] == "no-store"
        assert response.json()["reviews"][0]["rating"] == 2
        assert response.json()["reviews"][0]["author_photo"] is None
        assert response.json()["count"] == 6
        assert "test-key" not in response.text
        def fail(*args, **kwargs):
            raise httpx.ConnectError("sensitive upstream error")
        monkeypatch.setattr(reviews.httpx, "get", fail)
        response = client.get("/api/v1/google-reviews")
        assert response.status_code == 503
        assert "sensitive" not in response.text
        assert client.get("/api/v1/google-reviews").status_code == 429
    get_settings.cache_clear()
