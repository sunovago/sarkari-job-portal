from app.core.exceptions import NotFoundException
from app.repositories.interfaces.job_repository import JobRepository
from app.schemas.common import ApiResponse, PaginationMeta
from app.schemas.job import JobDetail, JobListingItem, JobListParams


class JobService:
    """Business logic for public job listings and details."""

    def __init__(self, repository: JobRepository) -> None:
        self._repo = repository

    async def list_jobs(self, params: JobListParams) -> ApiResponse[list[JobListingItem]]:
        items, total = await self._repo.list_published(params)
        meta = PaginationMeta.build(page=params.page, limit=params.limit, total=total)
        return ApiResponse(data=items, meta=meta)

    async def get_job_by_slug(
        self,
        slug: str,
        language: str | None = None,
    ) -> ApiResponse[JobDetail]:
        job = await self._repo.get_published_by_slug(slug=slug, language=language)
        if job is None:
            raise NotFoundException(message=f"Job '{slug}' not found.", code="JOB_NOT_FOUND")
        return ApiResponse(data=job)

    async def list_latest_jobs(
        self,
        limit: int = 12,
        language: str | None = None,
    ) -> ApiResponse[list[JobListingItem]]:
        items = await self._repo.list_latest_published(limit=limit, language=language)
        return ApiResponse(data=items, meta={"limit": limit, "count": len(items)})
