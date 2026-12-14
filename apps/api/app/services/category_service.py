from app.core.exceptions import NotFoundException
from app.repositories.interfaces.category_repository import CategoryRepository
from app.schemas.category import (
    CategoryContentResponse,
    CategoryItem,
    CategoryType,
    DepartmentItem,
    FilterMetadataResponse,
    OrganizationItem,
)
from app.schemas.common import ApiResponse, PaginationMeta


class CategoryService:
    """Business logic for categories, organizations, departments, and filters."""

    def __init__(self, repository: CategoryRepository) -> None:
        self._repo = repository

    async def list_categories(
        self,
        category_type: CategoryType | None = None,
    ) -> ApiResponse[list[CategoryItem]]:
        items = await self._repo.list_active_categories(category_type=category_type)
        return ApiResponse(data=items, meta={"count": len(items)})

    async def get_category(self, slug: str) -> ApiResponse[CategoryItem]:
        category = await self._repo.get_category_by_slug(slug=slug)
        if category is None:
            raise NotFoundException(
                message=f"Category '{slug}' not found.",
                code="CATEGORY_NOT_FOUND",
            )
        return ApiResponse(data=category)

    async def get_category_content(
        self,
        slug: str,
        page: int = 1,
        limit: int = 12,
        language: str | None = None,
    ) -> ApiResponse[CategoryContentResponse]:
        content, total = await self._repo.get_category_content(
            slug=slug,
            page=page,
            limit=limit,
            language=language,
        )
        meta = PaginationMeta.build(page=page, limit=limit, total=total)
        return ApiResponse(data=content, meta=meta)

    async def list_organizations(
        self,
        page: int = 1,
        limit: int = 20,
    ) -> ApiResponse[list[OrganizationItem]]:
        items, total = await self._repo.list_organizations(page=page, limit=limit)
        meta = PaginationMeta.build(page=page, limit=limit, total=total)
        return ApiResponse(data=items, meta=meta)

    async def get_organization(self, slug: str) -> ApiResponse[OrganizationItem]:
        org = await self._repo.get_organization_by_slug(slug=slug)
        if org is None:
            raise NotFoundException(
                message=f"Organization '{slug}' not found.",
                code="ORGANIZATION_NOT_FOUND",
            )
        return ApiResponse(data=org)

    async def list_departments(
        self,
        page: int = 1,
        limit: int = 20,
    ) -> ApiResponse[list[DepartmentItem]]:
        items, total = await self._repo.list_departments(page=page, limit=limit)
        meta = PaginationMeta.build(page=page, limit=limit, total=total)
        return ApiResponse(data=items, meta=meta)

    async def get_department(self, slug: str) -> ApiResponse[DepartmentItem]:
        dept = await self._repo.get_department_by_slug(slug=slug)
        if dept is None:
            raise NotFoundException(
                message=f"Department '{slug}' not found.",
                code="DEPARTMENT_NOT_FOUND",
            )
        return ApiResponse(data=dept)

    async def get_filters(self, content_type: str = "all") -> ApiResponse[FilterMetadataResponse]:
        metadata = await self._repo.get_filter_metadata(content_type=content_type)
        return ApiResponse(data=metadata)
