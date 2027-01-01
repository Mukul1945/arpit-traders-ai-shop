from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .routes import public, admin
from .media import router as media_router
from .google_reviews import router as reviews_router
from .site_images import public as images_public, admin as images_admin


def create_app() -> FastAPI:

    settings = get_settings()

    app = FastAPI(
        title="Arpit Traders API",
        version="0.1.0"
    )

    # CORS configuration
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=False,
        allow_methods=["GET", "HEAD", "POST", "PUT", "DELETE"],
        allow_headers=["Authorization", "Content-Type"],
    )

    # Prevent caching of API responses
    @app.middleware("http")
    async def prevent_admin_caching(request: Request, call_next):

        response = await call_next(request)

        if request.url.path.startswith("/api/v1/"):
            response.headers["Cache-Control"] = "no-store"

        return response

    # Health check for Render and UptimeRobot
    @app.api_route("/health", methods=["GET", "HEAD"])
    def health():
        return {
            "status": "ok",
            "service": "arpit-traders-api"
        }

    # Register API routes
    app.include_router(public, prefix="/api/v1")
    app.include_router(admin, prefix="/api/v1/admin")
    app.include_router(media_router, prefix="/api/v1/admin")

    app.include_router(reviews_router, prefix="/api/v1")
    app.include_router(images_public, prefix="/api/v1")
    app.include_router(images_admin, prefix="/api/v1/admin")

    return app


# Factory entrypoint:
# uvicorn app.main:create_app --factory
