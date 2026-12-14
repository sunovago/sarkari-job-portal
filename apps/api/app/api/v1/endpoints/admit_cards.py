from typing import Annotated

from fastapi import APIRouter, Depends, Path, Query

from app.api.dependencies import AdmitCardServiceDep
from app.core.rate_limit import enforce_rate_limit
from app.schemas.admit_card import AdmitCardDetail, AdmitCardItem, AdmitCardListParams
from app.schemas.common import SLUG_PATTERN, ApiResponse, LanguageCode

router = APIRouter(
    prefix="/admit-cards",
    tags=["Admit Cards"],
    dependencies=[Depends(enforce_rate_limit)],
)


@router.get(
    "",
    response_model=ApiResponse[list[AdmitCardItem]],
    summary="List published admit cards",
)
async def list_admit_cards(
    service: AdmitCardServiceDep,
    params: Annotated[AdmitCardListParams, Query()],
) -> ApiResponse[list[AdmitCardItem]]:
    """Return paginated published admit cards."""
    return await service.list_admit_cards(params)


@router.get(
    "/latest",
    response_model=ApiResponse[list[AdmitCardItem]],
    summary="List latest published admit cards",
)
async def list_latest_admit_cards(
    service: AdmitCardServiceDep,
    limit: Annotated[int, Query(ge=1, le=50)] = 12,
    language: Annotated[LanguageCode | None, Query()] = None,
) -> ApiResponse[list[AdmitCardItem]]:
    """Return most recently published admit cards."""
    return await service.list_latest_admit_cards(limit=limit, language=language)


@router.get(
    "/{slug}",
    response_model=ApiResponse[AdmitCardDetail],
    summary="Get published admit card details by slug",
)
async def get_admit_card_detail(
    service: AdmitCardServiceDep,
    slug: str = Path(..., pattern=SLUG_PATTERN, max_length=160),
    language: Annotated[LanguageCode | None, Query()] = None,
) -> ApiResponse[AdmitCardDetail]:
    """Return full details for a single published admit card."""
    return await service.get_admit_card_by_slug(slug=slug, language=language)
