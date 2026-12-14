from app.core.exceptions import NotFoundException
from app.repositories.interfaces.admit_card_repository import AdmitCardRepository
from app.schemas.admit_card import AdmitCardDetail, AdmitCardItem, AdmitCardListParams
from app.schemas.common import ApiResponse, PaginationMeta


class AdmitCardService:
    """Business logic for public admit cards."""

    def __init__(self, repository: AdmitCardRepository) -> None:
        self._repo = repository

    async def list_admit_cards(
        self,
        params: AdmitCardListParams,
    ) -> ApiResponse[list[AdmitCardItem]]:
        items, total = await self._repo.list_published(params)
        meta = PaginationMeta.build(page=params.page, limit=params.limit, total=total)
        return ApiResponse(data=items, meta=meta)

    async def get_admit_card_by_slug(
        self,
        slug: str,
        language: str | None = None,
    ) -> ApiResponse[AdmitCardDetail]:
        admit_card = await self._repo.get_published_by_slug(slug=slug, language=language)
        if admit_card is None:
            raise NotFoundException(
                message=f"Admit card '{slug}' not found.",
                code="ADMIT_CARD_NOT_FOUND",
            )
        return ApiResponse(data=admit_card)

    async def list_latest_admit_cards(
        self,
        limit: int = 12,
        language: str | None = None,
    ) -> ApiResponse[list[AdmitCardItem]]:
        items = await self._repo.list_latest_published(limit=limit, language=language)
        return ApiResponse(data=items, meta={"limit": limit, "count": len(items)})
