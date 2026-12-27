from functools import lru_cache
from uuid import UUID

from pydantic import SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: SecretStr
    supabase_url: str = ""
    supabase_publishable_key: SecretStr = SecretStr("")
    admin_user_id: UUID | None = None
    cors_origins: list[str] = ["http://localhost:8080", "http://localhost:5173"]
    cloudinary_cloud_name: str = ""
    cloudinary_api_key: SecretStr = SecretStr("")
    cloudinary_api_secret: SecretStr = SecretStr("")

    @field_validator("supabase_url")
    @classmethod
    def validate_supabase_url(cls, value: str) -> str:
        if value and (not value.startswith("https://") or "?" in value or "#" in value):
            raise ValueError("Supabase URL must be HTTPS")
        return value.rstrip("/")

    @field_validator("cors_origins")
    @classmethod
    def no_wildcard(cls, values: list[str]) -> list[str]:
        if "*" in values:
            raise ValueError("Configure explicit frontend origins")
        return values


@lru_cache
def get_settings() -> Settings:
    return Settings()
