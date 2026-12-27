from uuid import UUID

import httpx
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from .config import Settings, get_settings

bearer = HTTPBearer(auto_error=False)


def require_admin(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    settings: Settings = Depends(get_settings),
) -> UUID:
    if not credentials:
        raise HTTPException(401, "Authentication required", headers={"WWW-Authenticate": "Bearer"})
    if not settings.admin_user_id or not settings.supabase_url or not settings.supabase_publishable_key.get_secret_value():
        raise HTTPException(503, "Admin authentication is not configured")
    # Supabase verifies the access token online; never trust unverified JWT claims
    # or user-editable metadata to grant access.
    try:
        response = httpx.get(
            f"{settings.supabase_url}/auth/v1/user",
            headers={"Authorization": f"Bearer {credentials.credentials}", "apikey": settings.supabase_publishable_key.get_secret_value()},
            timeout=5.0,
            follow_redirects=False,
        )
    except httpx.RequestError:
        raise HTTPException(503, "Authentication temporarily unavailable") from None
    if response.status_code in (401, 403):
        raise HTTPException(401, "Invalid or expired session", headers={"WWW-Authenticate": "Bearer"})
    if response.status_code != 200:
        raise HTTPException(503, "Authentication temporarily unavailable")
    try:
        identity = UUID(response.json()["id"])
    except (ValueError, KeyError, TypeError):
        raise HTTPException(401, "Invalid identity") from None
    if identity != settings.admin_user_id:
        raise HTTPException(403, "Administrator access required")
    return identity
