from typing import Annotated

from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.rate_limit import enforce_rate_limit
from app.db.session import get_db_session
from app.schemas.ads import (
    AdPosition,
    DeviceType,
    PageType,
    PublicAdConfigResponse,
    PublicAdEventRequest,
    PublicAdEventResponse,
    PublicAdServeResponse,
)
from app.schemas.common import ApiResponse
from app.services.ad_service import (
    get_public_ad_config,
    record_ad_event,
    select_eligible_ad,
)

router = APIRouter(prefix="/ads", tags=["Public Ads"])


@router.get("/config", response_model=ApiResponse[PublicAdConfigResponse])
async def public_ad_config(
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[PublicAdConfigResponse]:
    """Return non-secret ad network and consent configuration."""
    return ApiResponse(data=await get_public_ad_config(db))


@router.get("/serve", response_model=ApiResponse[PublicAdServeResponse | None])
async def serve_public_ad(
    db: Annotated[AsyncSession, Depends(get_db_session)],
    page_type: Annotated[PageType, Query()] = "HOMEPAGE",
    position: Annotated[AdPosition, Query()] = "HEADER",
    device: Annotated[DeviceType, Query()] = "DESKTOP",
    placement_key: Annotated[str | None, Query(max_length=100)] = None,
) -> ApiResponse[PublicAdServeResponse | None]:
    """Select an eligible advertisement for the requested placement and device."""
    result = await select_eligible_ad(
        db,
        page_type=page_type,
        position=position,
        device=device,
        placement_key=placement_key,
    )
    return ApiResponse(data=result)


@router.post(
    "/events",
    response_model=ApiResponse[PublicAdEventResponse],
    dependencies=[Depends(enforce_rate_limit)],
)
async def track_public_ad_event(
    payload: PublicAdEventRequest,
    request: Request,
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[PublicAdEventResponse]:
    """Record a privacy-conscious, deduplicated ad event."""
    result = await record_ad_event(db, payload=payload, request=request)
    return ApiResponse(data=result)
