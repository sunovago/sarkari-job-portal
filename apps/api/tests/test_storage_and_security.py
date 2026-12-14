import pytest

from app.core.config import Settings
from app.core.security import create_access_token, hash_password, verify_password
from app.services.storage import (
    CloudflareR2StorageProvider,
    sanitize_filename,
    validate_upload_constraints,
)


def test_password_hashing_roundtrip() -> None:
    hashed = hash_password("StrongPassword!123")
    assert hashed != "StrongPassword!123"
    assert verify_password("StrongPassword!123", hashed) is True
    assert verify_password("WrongPassword", hashed) is False


def test_create_access_token() -> None:
    settings = Settings(APP_ENV="test")
    token = create_access_token("admin-1", settings)
    assert isinstance(token, str)
    assert len(token.split(".")) == 3


def test_sanitize_filename_removes_traversal() -> None:
    assert sanitize_filename("../../etc/passwd") == "passwd"
    assert sanitize_filename("SSC CGL Notice 2026.pdf") == "SSC-CGL-Notice-2026.pdf"


def test_validate_upload_constraints_rejects_invalid_mime_and_size() -> None:
    with pytest.raises(ValueError, match="Unsupported content type"):
        validate_upload_constraints(
            filename="script.exe",
            content_type="application/x-msdownload",
            size_bytes=1024,
            max_size_bytes=10_000,
        )

    with pytest.raises(ValueError, match="exceeds maximum limit"):
        validate_upload_constraints(
            filename="large.pdf",
            content_type="application/pdf",
            size_bytes=20_000,
            max_size_bytes=10_000,
        )


def test_r2_storage_provider_not_configured_by_default() -> None:
    settings = Settings(
        APP_ENV="test",
        R2_ACCOUNT_ID="",
        R2_ACCESS_KEY_ID="",
        R2_SECRET_ACCESS_KEY="",
    )
    provider = CloudflareR2StorageProvider(settings)
    assert provider.is_configured() is False
    key = provider.build_object_key("notifications", "SSC Notice.pdf")
    assert key.startswith("notifications/")
    assert key.endswith("-SSC-Notice.pdf")
