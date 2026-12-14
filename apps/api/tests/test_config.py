import pytest
from pydantic import ValidationError

from app.core.config import Settings


def test_production_rejects_default_secret_key() -> None:
    with pytest.raises(ValidationError, match="SECRET_KEY"):
        Settings(
            APP_ENV="production",
            SECRET_KEY="dev-only-insecure-change-me-in-production-min-32-chars",
            DATABASE_URL="postgresql+asyncpg://produser:strongpass@db:5432/prod",
            CORS_ORIGINS=["https://example.com"],
        )


def test_production_rejects_default_db_credentials() -> None:
    with pytest.raises(ValidationError, match="DATABASE_URL"):
        Settings(
            APP_ENV="production",
            SECRET_KEY="a-very-strong-production-secret-key-with-more-than-32-chars",
            DATABASE_URL="postgresql+asyncpg://postgres:postgres@db:5432/prod",
            CORS_ORIGINS=["https://example.com"],
        )


def test_production_rejects_wildcard_cors() -> None:
    with pytest.raises(ValidationError, match="CORS_ORIGINS"):
        Settings(
            APP_ENV="production",
            SECRET_KEY="a-very-strong-production-secret-key-with-more-than-32-chars",
            DATABASE_URL="postgresql+asyncpg://produser:strongpass@db:5432/prod",
            CORS_ORIGINS=["*"],
        )


def test_production_accepts_valid_config() -> None:
    settings = Settings(
        APP_ENV="production",
        SECRET_KEY="a-very-strong-production-secret-key-with-more-than-32-chars",
        DATABASE_URL="postgresql+asyncpg://produser:strongpass@db:5432/prod",
        CORS_ORIGINS=["https://example.com"],
    )
    assert settings.APP_ENV == "production"
