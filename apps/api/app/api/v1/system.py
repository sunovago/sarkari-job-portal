from fastapi import APIRouter

from app.api.dependencies import SettingsDep
from app.modules.system.schemas import SystemInfoResponse
from app.modules.system.service import get_system_info

router = APIRouter(prefix="/system", tags=["System"])


@router.get("/info", response_model=SystemInfoResponse, summary="Public system metadata")
async def system_info(settings: SettingsDep) -> SystemInfoResponse:
    """Return non-sensitive system configuration metadata."""
    return get_system_info(settings)
