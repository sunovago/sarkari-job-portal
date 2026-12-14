import re

from app.repositories.interfaces.search_repository import SearchRepository
from app.schemas.common import ApiResponse, PaginationMeta
from app.schemas.search import GlobalSearchParams, GlobalSearchResponse

_WHITESPACE_RE = re.compile(r"\s+")


def normalize_search_query(raw: str | None) -> str | None:
    """Collapse repeated whitespace and strip surrounding spaces safely."""
    if raw is None:
        return None
    cleaned = _WHITESPACE_RE.sub(" ", raw).strip()
    return cleaned or None


class SearchService:
    """Business logic for bounded global search."""

    def __init__(self, repository: SearchRepository) -> None:
        self._repo = repository

    async def search(self, params: GlobalSearchParams) -> ApiResponse[GlobalSearchResponse]:
        normalized = params.model_copy(update={"q": normalize_search_query(params.q)})
        result, total = await self._repo.search(normalized)
        meta = PaginationMeta.build(
            page=normalized.page,
            limit=normalized.limit,
            total=total,
        )
        return ApiResponse(data=result, meta=meta)
