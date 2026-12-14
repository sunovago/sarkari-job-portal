from abc import ABC, abstractmethod

from app.schemas.search import GlobalSearchParams, GlobalSearchResponse


class SearchRepository(ABC):
    """Repository contract for global cross-module search."""

    @abstractmethod
    async def search(self, params: GlobalSearchParams) -> tuple[GlobalSearchResponse, int]:
        """Execute bounded search across published records and return (response, total)."""
