from typing import Annotated

from fastapi import APIRouter, Depends, Path, Query

from app.api.dependencies import ResultServiceDep
from app.core.rate_limit import enforce_rate_limit
from app.schemas.common import SLUG_PATTERN, ApiResponse, LanguageCode
from app.schemas.result import ResultDetail, ResultItem, ResultListParams

router = APIRouter(
    prefix="/results",
    tags=["Results"],
    dependencies=[Depends(enforce_rate_limit)],
)


@router.get("", response_model=ApiResponse[list[ResultItem]], summary="List published results")
async def list_results(
    service: ResultServiceDep,
    params: Annotated[ResultListParams, Query()],
) -> ApiResponse[list[ResultItem]]:
    """Return paginated published examination results."""
    return await service.list_results(params)


@router.get(
    "/latest",
    response_model=ApiResponse[list[ResultItem]],
    summary="List latest published results",
)
async def list_latest_results(
    service: ResultServiceDep,
    limit: Annotated[int, Query(ge=1, le=50)] = 12,
    language: Annotated[LanguageCode | None, Query()] = None,
) -> ApiResponse[list[ResultItem]]:
    """Return most recently published results."""
    return await service.list_latest_results(limit=limit, language=language)


@router.get(
    "/{slug}",
    response_model=ApiResponse[ResultDetail],
    summary="Get published result details by slug",
)
async def get_result_detail(
    service: ResultServiceDep,
    slug: str = Path(..., pattern=SLUG_PATTERN, max_length=160),
    language: Annotated[LanguageCode | None, Query()] = None,
) -> ApiResponse[ResultDetail]:
    """Return full details for a single published examination result."""
    return await service.get_result_by_slug(slug=slug, language=language)
