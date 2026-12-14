from abc import ABC, abstractmethod

from app.schemas.job import JobDetail, JobListingItem, JobListParams


class JobRepository(ABC):
    """Repository contract for published job records."""

    @abstractmethod
    async def list_published(self, params: JobListParams) -> tuple[list[JobListingItem], int]:
        """Return (items, total_count) of published jobs matching params."""

    @abstractmethod
    async def get_published_by_slug(
        self,
        slug: str,
        language: str | None = None,
    ) -> JobDetail | None:
        """Return a published job detail by slug, or None if not found."""

    @abstractmethod
    async def list_latest_published(
        self,
        limit: int = 12,
        language: str | None = None,
    ) -> list[JobListingItem]:
        """Return most recently published jobs."""
