from abc import ABC, abstractmethod

from app.schemas.answer_key import AnswerKeyDetail, AnswerKeyItem, AnswerKeyListParams


class AnswerKeyRepository(ABC):
    """Repository contract for published answer key records."""

    @abstractmethod
    async def list_published(
        self,
        params: AnswerKeyListParams,
    ) -> tuple[list[AnswerKeyItem], int]:
        """Return (items, total_count) of published answer keys matching params."""

    @abstractmethod
    async def get_published_by_slug(
        self,
        slug: str,
        language: str | None = None,
    ) -> AnswerKeyDetail | None:
        """Return a published answer key detail by slug, or None if not found."""

    @abstractmethod
    async def list_latest_published(
        self,
        limit: int = 12,
        language: str | None = None,
    ) -> list[AnswerKeyItem]:
        """Return most recently published answer keys."""
