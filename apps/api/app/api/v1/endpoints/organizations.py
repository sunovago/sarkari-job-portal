from fastapi import APIRouter, Depends, Path, Query

from app.api.dependencies import CategoryServiceDep
from app.core.rate_limit import enforce_rate_limit
from app.schemas.category import OrganizationItem
from app.schemas.common import SLUG_PATTERN, ApiResponse

router = APIRouter(
    prefix="/organizations",
    tags=["Organizations"],
    dependencies=[Depends(enforce_rate_limit)],
)


@router.get(
    "",
    response_model=ApiResponse[list[OrganizationItem]],
    summary="List active organizations",
)
async def list_organizations(
    service: CategoryServiceDep,
    page: int = Query(default=1, ge=1, le=1000),
    limit: int = Query(default=20, ge=1, le=100),
) -> ApiResponse[list[OrganizationItem]]:
    """Return paginated active recruitment organizations."""
    return await service.list_organizations(page=page, limit=limit)


@router.get(
    "/{slug}",
    response_model=ApiResponse[OrganizationItem],
    summary="Get organization by slug",
)
async def get_organization(
    service: CategoryServiceDep,
    slug: str = Path(..., pattern=SLUG_PATTERN, max_length=160),
) -> ApiResponse[OrganizationItem]:
    """Return organization metadata by slug."""
    return await service.get_organization(slug=slug)
