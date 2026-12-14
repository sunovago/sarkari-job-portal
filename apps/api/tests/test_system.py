import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_system_info_returns_safe_metadata(client: AsyncClient) -> None:
    response = await client.get("/api/v1/system/info")
    assert response.status_code == 200
    data = response.json()
    assert data["default_locale"] == "hi"
    assert data["supported_locales"] == ["hi", "en"]
    assert data["api_prefix"] == "/api/v1"
    for forbidden_key in ("SECRET_KEY", "DATABASE_URL", "REDIS_URL", "R2_SECRET_ACCESS_KEY"):
        assert forbidden_key not in data
        assert forbidden_key.lower() not in data


@pytest.mark.asyncio
async def test_request_id_echoed(client: AsyncClient) -> None:
    response = await client.get("/api/v1/system/info", headers={"X-Request-ID": "req-12345"})
    assert response.status_code == 200
    assert response.headers["X-Request-ID"] == "req-12345"
