from fastapi import APIRouter, Depends

from app.api.dependencies import CategoryServiceDep
from app.core.rate_limit import enforce_rate_limit
from app.schemas.category import FilterMetadataResponse
from app.schemas.common import ApiResponse
from app.schemas.search import SearchContentType

router = APIRouter(
    prefix="/filters",
    tags=["Filters"],
    dependencies=[Depends(enforce_rate_limit)],
)


@router.get(
    "",
    response_model=ApiResponse[FilterMetadataResponse],
    summary="Get global filter options",
)
async def get_all_filters(service: CategoryServiceDep) -> ApiResponse[FilterMetadataResponse]:
    """Return valid filter metadata derived from published content."""
    return await service.get_filters(content_type="all")


@router.get(
    "/{content_type}",
    response_model=ApiResponse[FilterMetadataResponse],
    summary="Get filter options by content type",
)
async def get_filters_by_content_type(
    service: CategoryServiceDep,
    content_type: SearchContentType,
) -> ApiResponse[FilterMetadataResponse]:
    """Return valid filter metadata for a specific content type."""
    return await service.get_filters(content_type=content_type)
