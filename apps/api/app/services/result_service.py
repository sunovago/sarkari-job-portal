from app.core.exceptions import NotFoundException
from app.repositories.interfaces.result_repository import ResultRepository
from app.schemas.common import ApiResponse, PaginationMeta
from app.schemas.result import ResultDetail, ResultItem, ResultListParams


class ResultService:
    """Business logic for public examination results."""

    def __init__(self, repository: ResultRepository) -> None:
        self._repo = repository

    async def list_results(self, params: ResultListParams) -> ApiResponse[list[ResultItem]]:
        items, total = await self._repo.list_published(params)
        meta = PaginationMeta.build(page=params.page, limit=params.limit, total=total)
        return ApiResponse(data=items, meta=meta)

    async def get_result_by_slug(
        self,
        slug: str,
        language: str | None = None,
    ) -> ApiResponse[ResultDetail]:
        result = await self._repo.get_published_by_slug(slug=slug, language=language)
        if result is None:
            raise NotFoundException(
                message=f"Result '{slug}' not found.",
                code="RESULT_NOT_FOUND",
            )
        return ApiResponse(data=result)

    async def list_latest_results(
        self,
        limit: int = 12,
        language: str | None = None,
    ) -> ApiResponse[list[ResultItem]]:
        items = await self._repo.list_latest_published(limit=limit, language=language)
        return ApiResponse(data=items, meta={"limit": limit, "count": len(items)})
