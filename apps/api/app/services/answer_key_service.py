from app.core.exceptions import NotFoundException
from app.repositories.interfaces.answer_key_repository import AnswerKeyRepository
from app.schemas.answer_key import AnswerKeyDetail, AnswerKeyItem, AnswerKeyListParams
from app.schemas.common import ApiResponse, PaginationMeta


class AnswerKeyService:
    """Business logic for public answer keys."""

    def __init__(self, repository: AnswerKeyRepository) -> None:
        self._repo = repository

    async def list_answer_keys(
        self,
        params: AnswerKeyListParams,
    ) -> ApiResponse[list[AnswerKeyItem]]:
        items, total = await self._repo.list_published(params)
        meta = PaginationMeta.build(page=params.page, limit=params.limit, total=total)
        return ApiResponse(data=items, meta=meta)

    async def get_answer_key_by_slug(
        self,
        slug: str,
        language: str | None = None,
    ) -> ApiResponse[AnswerKeyDetail]:
        answer_key = await self._repo.get_published_by_slug(slug=slug, language=language)
        if answer_key is None:
            raise NotFoundException(
                message=f"Answer key '{slug}' not found.",
                code="ANSWER_KEY_NOT_FOUND",
            )
        return ApiResponse(data=answer_key)

    async def list_latest_answer_keys(
        self,
        limit: int = 12,
        language: str | None = None,
    ) -> ApiResponse[list[AnswerKeyItem]]:
        items = await self._repo.list_latest_published(limit=limit, language=language)
        return ApiResponse(data=items, meta={"limit": limit, "count": len(items)})
