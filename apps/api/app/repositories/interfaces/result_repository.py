from abc import ABC, abstractmethod

from app.schemas.result import ResultDetail, ResultItem, ResultListParams


class ResultRepository(ABC):
    """Repository contract for published examination result records."""

    @abstractmethod
    async def list_published(self, params: ResultListParams) -> tuple[list[ResultItem], int]:
        """Return (items, total_count) of published results matching params."""

    @abstractmethod
    async def get_published_by_slug(
        self,
        slug: str,
        language: str | None = None,
    ) -> ResultDetail | None:
        """Return a published result detail by slug, or None if not found."""

    @abstractmethod
    async def list_latest_published(
        self,
        limit: int = 12,
        language: str | None = None,
    ) -> list[ResultItem]:
        """Return most recently published results."""
