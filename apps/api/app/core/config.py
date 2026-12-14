from functools import lru_cache
from typing import Literal

from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application configuration loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=(".env", "../../.env"),
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=True,
    )

    APP_ENV: Literal["development", "staging", "production", "test"] = "development"
    APP_NAME: str = "Sarkari Job Portal"
    APP_VERSION: str = "0.1.0"
    APP_URL: str = "http://localhost:3000"
    API_URL: str = "http://localhost:8000"
    API_V1_PREFIX: str = "/api/v1"

    DEFAULT_LOCALE: Literal["hi", "en"] = "hi"
    SUPPORTED_LOCALES: list[str] = ["hi", "en"]

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/sarkari_portal"
    DB_POOL_SIZE: int = Field(default=10, ge=1, le=100)
    DB_MAX_OVERFLOW: int = Field(default=20, ge=0, le=100)
    DB_POOL_TIMEOUT: int = Field(default=30, ge=1, le=120)
    DB_ECHO: bool = False

    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"
    REDIS_SOCKET_TIMEOUT: float = 2.0

    # Security
    SECRET_KEY: str = "dev-only-insecure-change-me-in-production-min-32-chars"  # noqa: S105
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(default=30, ge=5, le=1440)
    CORS_ORIGINS: list[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]
    RATE_LIMIT_PER_MINUTE: int = Field(default=120, ge=1)

    # Object Storage (Cloudflare R2 — S3 compatible)
    R2_ACCOUNT_ID: str = ""
    R2_ACCESS_KEY_ID: str = ""
    R2_SECRET_ACCESS_KEY: str = ""
    R2_BUCKET_NAME: str = "sarkari-portal-documents"
    R2_PUBLIC_BASE_URL: str = ""
    STORAGE_MAX_FILE_SIZE_BYTES: int = 10 * 1024 * 1024  # 10 MB

    # Logging
    LOG_LEVEL: Literal["DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"] = "INFO"

    @model_validator(mode="after")
    def validate_production_settings(self) -> "Settings":
        """Enforce strict secret and origin rules outside development/test."""
        if self.APP_ENV in {"production", "staging"}:
            if not self.SECRET_KEY or "dev-only" in self.SECRET_KEY or len(self.SECRET_KEY) < 32:
                raise ValueError(
                    "SECRET_KEY must be a strong secret (>= 32 chars) in staging/production."
                )
            if "postgres:postgres@" in self.DATABASE_URL:
                raise ValueError(
                    "Default development DATABASE_URL credentials are forbidden in production."
                )
            if not self.CORS_ORIGINS or "*" in self.CORS_ORIGINS:
                raise ValueError("Wildcard or empty CORS_ORIGINS are forbidden in production.")
        return self


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings instance."""
    return Settings()
