from abc import ABC, abstractmethod

from app.schemas.admit_card import AdmitCardDetail, AdmitCardItem, AdmitCardListParams


class AdmitCardRepository(ABC):
    """Repository contract for published admit card records."""

    @abstractmethod
    async def list_published(
        self,
        params: AdmitCardListParams,
    ) -> tuple[list[AdmitCardItem], int]:
        """Return (items, total_count) of published admit cards matching params."""

    @abstractmethod
    async def get_published_by_slug(
        self,
        slug: str,
        language: str | None = None,
    ) -> AdmitCardDetail | None:
        """Return a published admit card detail by slug, or None if not found."""

    @abstractmethod
    async def list_latest_published(
        self,
        limit: int = 12,
        language: str | None = None,
    ) -> list[AdmitCardItem]:
        """Return most recently published admit cards."""
