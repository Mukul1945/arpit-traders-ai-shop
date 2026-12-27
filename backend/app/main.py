from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .routes import public, admin


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(title="Arpit Traders API", version="0.1.0")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "PUT", "DELETE"],
        allow_headers=["Authorization", "Content-Type"],
    )
    @app.get("/health")
    def health():
        return {"status": "ok", "service": "arpit-traders-api"}
    app.include_router(public, prefix="/api/v1")
    app.include_router(admin, prefix="/api/v1/admin")
    return app


# Factory entrypoint: uvicorn app.main:create_app --factory
