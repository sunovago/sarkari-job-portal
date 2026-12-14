from abc import ABC, abstractmethod

from app.schemas.category import (
    CategoryContentResponse,
    CategoryItem,
    CategoryType,
    DepartmentItem,
    FilterMetadataResponse,
    OrganizationItem,
)


class CategoryRepository(ABC):
    """Repository contract for categories, organizations, departments, and filter metadata."""

    @abstractmethod
    async def list_active_categories(
        self,
        category_type: CategoryType | None = None,
    ) -> list[CategoryItem]:
        """Return active categories optionally filtered by type."""

    @abstractmethod
    async def get_category_by_slug(self, slug: str) -> CategoryItem | None:
        """Return an active category by slug, or None."""

    @abstractmethod
    async def get_category_content(
        self,
        slug: str,
        page: int = 1,
        limit: int = 12,
        language: str | None = None,
    ) -> tuple[CategoryContentResponse, int]:
        """Return connected published content for a category and total count."""

    @abstractmethod
    async def list_organizations(
        self,
        page: int = 1,
        limit: int = 20,
    ) -> tuple[list[OrganizationItem], int]:
        """Return paginated active organizations."""

    @abstractmethod
    async def get_organization_by_slug(self, slug: str) -> OrganizationItem | None:
        """Return an active organization by slug, or None."""

    @abstractmethod
    async def list_departments(
        self,
        page: int = 1,
        limit: int = 20,
    ) -> tuple[list[DepartmentItem], int]:
        """Return paginated active departments."""

    @abstractmethod
    async def get_department_by_slug(self, slug: str) -> DepartmentItem | None:
        """Return an active department by slug, or None."""

    @abstractmethod
    async def get_filter_metadata(self, content_type: str) -> FilterMetadataResponse:
        """Return valid filter groups derived from published content."""
