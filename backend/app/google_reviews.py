"""Optional, live Google Places reviews. No review content is stored or cached."""
from datetime import date, datetime, timezone
from threading import Lock
import re
from urllib.parse import urlsplit

import httpx
from fastapi import APIRouter, Depends, HTTPException

from .config import Settings, get_settings

router = APIRouter(tags=["Google reviews"])
_lock = Lock()
_day: date | None = None
_count = 0


def reserve_request(limit: int) -> None:
    # Best-effort per-process safety cap; enforce the real quota in Google Cloud.
    global _day, _count
    with _lock:
        today = datetime.now(timezone.utc).date()
        if _day != today:
            _day, _count = today, 0
        if _count >= limit:
            raise HTTPException(429, "Review lookup limit reached")
        _count += 1


def google_url(value, photo=False):
    if not isinstance(value, str):
        return None
    try:
        url = urlsplit(value)
        host = url.hostname or ""
        if url.scheme != "https" or url.username or url.password or url.port not in (None, 443):
            return None
        if photo:
            allowed = host == "googleusercontent.com" or host.endswith(".googleusercontent.com")
        else:
            allowed = host in ("google.com", "www.google.com", "maps.google.com", "maps.app.goo.gl", "share.google")
        return value if allowed else None
    except ValueError:
        return None


def normalize(data):
    if not isinstance(data, dict):
        raise ValueError("invalid review response")
    rating, count = data.get("rating"), data.get("userRatingCount")
    if type(rating) not in (int, float) or not 1 <= rating <= 5:
        rating = None
    if type(count) is not int or count < 0:
        count = None
    reviews = []
    for review in data.get("reviews", [])[:5]:
        if not isinstance(review, dict):
            continue
        author = review.get("authorAttribution") or {}
        stars = review.get("rating")
        if not isinstance(author, dict) or not isinstance(author.get("displayName"), str) or type(stars) not in (int, float) or not 1 <= stars <= 5:
            continue
        localized = review.get("text") or {}
        reviews.append({
            "author": author["displayName"],
            "author_url": google_url(author.get("uri")),
            "author_photo": google_url(author.get("photoUri"), photo=True),
            "rating": stars,
            "text": localized.get("text", "") if isinstance(localized, dict) else "",
            "relative_time": review.get("relativePublishTimeDescription", ""),
            "review_url": google_url(review.get("googleMapsUri")),
        })
    links = data.get("googleMapsLinks") or {}
    attributions = []
    for item in data.get("attributions", []):
        if isinstance(item, dict) and isinstance(item.get("provider"), str):
            attributions.append({"provider": item["provider"], "url": google_url(item.get("providerUri"))})
    return {
        "rating": rating, "count": count, "reviews": reviews,
        "maps_url": google_url(data.get("googleMapsUri")),
        "write_url": google_url(links.get("writeAReviewUri")) if isinstance(links, dict) else None,
        "reviews_url": google_url(links.get("reviewsUri")) if isinstance(links, dict) else None,
        "attributions": attributions,
    }


@router.get("/google-reviews")
def google_reviews(settings: Settings = Depends(get_settings)):
    key = settings.google_places_api_key.get_secret_value()
    place = settings.google_place_id.strip()
    if not key or not re.fullmatch(r"[A-Za-z0-9_-]{8,256}", place):
        raise HTTPException(503, "Google reviews are not configured")
    reserve_request(settings.google_reviews_daily_limit)
    try:
        response = httpx.get(
            f"https://places.googleapis.com/v1/places/{place}",
            headers={
                "X-Goog-Api-Key": key,
                "X-Goog-FieldMask": "rating,userRatingCount,reviews,googleMapsUri,googleMapsLinks,attributions",
            },
            timeout=5.0,
            follow_redirects=False,
        )
        response.raise_for_status()
        return normalize(response.json())
    except (httpx.HTTPError, ValueError, TypeError, AttributeError):
        # Never return upstream credentials/errors to the browser.
        raise HTTPException(503, "Google reviews are temporarily unavailable") from None
