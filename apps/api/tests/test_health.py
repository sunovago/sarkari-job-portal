from unittest.mock import AsyncMock, patch

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_health_endpoint(client: AsyncClient) -> None:
    response = await client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert "timestamp" in data
    assert "X-Request-ID" in response.headers
    assert response.headers["X-Content-Type-Options"] == "nosniff"
    assert response.headers["X-Frame-Options"] == "DENY"


@pytest.mark.asyncio
async def test_liveness_probe(client: AsyncClient) -> None:
    response = await client.get("/api/v1/health/live")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


@pytest.mark.asyncio
async def test_readiness_probe_healthy(client: AsyncClient) -> None:
    with (
        patch(
            "app.modules.health.service.check_database_health",
            new=AsyncMock(return_value=(True, None)),
        ),
        patch(
            "app.modules.health.service.check_redis_health",
            new=AsyncMock(return_value=(True, None)),
        ),
    ):
        response = await client.get("/api/v1/health/ready")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert payload["checks"]["database"]["status"] == "healthy"
    assert payload["checks"]["redis"]["status"] == "healthy"


@pytest.mark.asyncio
async def test_readiness_probe_unhealthy_dependency(client: AsyncClient) -> None:
    with (
        patch(
            "app.modules.health.service.check_database_health",
            new=AsyncMock(return_value=(False, "postgresql://secret-url")),
        ),
        patch(
            "app.modules.health.service.check_redis_health",
            new=AsyncMock(return_value=(True, None)),
        ),
    ):
        response = await client.get("/api/v1/health/ready")
    assert response.status_code == 503
    payload = response.json()
    assert payload["status"] == "error"
    assert payload["checks"]["database"]["status"] == "unhealthy"
    assert "secret-url" not in response.text
