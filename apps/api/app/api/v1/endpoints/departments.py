from fastapi import APIRouter, Depends, Path, Query

from app.api.dependencies import CategoryServiceDep
from app.core.rate_limit import enforce_rate_limit
from app.schemas.category import DepartmentItem
from app.schemas.common import SLUG_PATTERN, ApiResponse

router = APIRouter(
    prefix="/departments",
    tags=["Departments"],
    dependencies=[Depends(enforce_rate_limit)],
)


@router.get(
    "",
    response_model=ApiResponse[list[DepartmentItem]],
    summary="List active departments",
)
async def list_departments(
    service: CategoryServiceDep,
    page: int = Query(default=1, ge=1, le=1000),
    limit: int = Query(default=20, ge=1, le=100),
) -> ApiResponse[list[DepartmentItem]]:
    """Return paginated active government departments."""
    return await service.list_departments(page=page, limit=limit)


@router.get(
    "/{slug}",
    response_model=ApiResponse[DepartmentItem],
    summary="Get department by slug",
)
async def get_department(
    service: CategoryServiceDep,
    slug: str = Path(..., pattern=SLUG_PATTERN, max_length=160),
) -> ApiResponse[DepartmentItem]:
    """Return department metadata by slug."""
    return await service.get_department(slug=slug)
