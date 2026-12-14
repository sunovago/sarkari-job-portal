from typing import Annotated

from fastapi import APIRouter, Depends, Path, Query

from app.api.dependencies import CategoryServiceDep, JobServiceDep
from app.core.rate_limit import enforce_rate_limit
from app.schemas.category import CategoryItem
from app.schemas.common import SLUG_PATTERN, ApiResponse, LanguageCode
from app.schemas.job import JobDetail, JobListingItem, JobListParams

router = APIRouter(
    prefix="/jobs",
    tags=["Jobs"],
    dependencies=[Depends(enforce_rate_limit)],
)


@router.get("", response_model=ApiResponse[list[JobListingItem]], summary="List published jobs")
async def list_jobs(
    service: JobServiceDep,
    params: Annotated[JobListParams, Query()],
) -> ApiResponse[list[JobListingItem]]:
    """Return paginated published jobs matching validated filters and sorting."""
    return await service.list_jobs(params)


@router.get(
    "/latest",
    response_model=ApiResponse[list[JobListingItem]],
    summary="List latest published jobs",
)
async def list_latest_jobs(
    service: JobServiceDep,
    limit: Annotated[int, Query(ge=1, le=50)] = 12,
    language: Annotated[LanguageCode | None, Query()] = None,
) -> ApiResponse[list[JobListingItem]]:
    """Return most recently published jobs."""
    return await service.list_latest_jobs(limit=limit, language=language)


@router.get(
    "/categories",
    response_model=ApiResponse[list[CategoryItem]],
    summary="List job examination categories",
)
async def list_job_categories(service: CategoryServiceDep) -> ApiResponse[list[CategoryItem]]:
    """Return active examination categories associated with jobs."""
    return await service.list_categories(category_type="EXAMINATION")


@router.get(
    "/{slug}",
    response_model=ApiResponse[JobDetail],
    summary="Get published job details by slug",
)
async def get_job_detail(
    service: JobServiceDep,
    slug: str = Path(..., pattern=SLUG_PATTERN, max_length=160),
    language: Annotated[LanguageCode | None, Query()] = None,
) -> ApiResponse[JobDetail]:
    """Return full details for a single published job notification."""
    return await service.get_job_by_slug(slug=slug, language=language)
