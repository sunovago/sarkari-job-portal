from fastapi import APIRouter, Response, status

from app.api.dependencies import SettingsDep
from app.modules.health.schemas import HealthResponse
from app.modules.health.service import get_liveness_status, get_readiness_status

router = APIRouter(prefix="/health", tags=["Health"])


@router.get("", response_model=HealthResponse, summary="Overall application health")
async def health_check(settings: SettingsDep) -> HealthResponse:
    """Return basic application health status."""
    return await get_liveness_status(settings)


@router.get("/live", response_model=HealthResponse, summary="Liveness probe")
async def liveness_probe(settings: SettingsDep) -> HealthResponse:
    """Confirm the API process is running."""
    return await get_liveness_status(settings)


@router.get("/ready", response_model=HealthResponse, summary="Readiness probe")
async def readiness_probe(settings: SettingsDep, response: Response) -> HealthResponse:
    """Verify database and Redis dependencies are reachable."""
    is_ready, payload = await get_readiness_status(settings)
    if not is_ready:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    return payload
