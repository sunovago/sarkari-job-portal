from typing import Annotated

from fastapi import APIRouter, Depends, Path, Query

from app.api.dependencies import CategoryServiceDep
from app.core.rate_limit import enforce_rate_limit
from app.schemas.category import CategoryContentResponse, CategoryItem, CategoryType
from app.schemas.common import SLUG_PATTERN, ApiResponse, LanguageCode

router = APIRouter(
    prefix="/categories",
    tags=["Categories"],
    dependencies=[Depends(enforce_rate_limit)],
)


@router.get("", response_model=ApiResponse[list[CategoryItem]], summary="List active categories")
async def list_categories(
    service: CategoryServiceDep,
    type: Annotated[CategoryType | None, Query()] = None,
) -> ApiResponse[list[CategoryItem]]:
    """Return active categories optionally filtered by category type."""
    return await service.list_categories(category_type=type)


@router.get(
    "/{slug}",
    response_model=ApiResponse[CategoryItem],
    summary="Get category metadata by slug",
)
async def get_category(
    service: CategoryServiceDep,
    slug: str = Path(..., pattern=SLUG_PATTERN, max_length=160),
) -> ApiResponse[CategoryItem]:
    """Return active category metadata."""
    return await service.get_category(slug=slug)


@router.get(
    "/{slug}/content",
    response_model=ApiResponse[CategoryContentResponse],
    summary="List published content in category",
)
async def get_category_content(
    service: CategoryServiceDep,
    slug: str = Path(..., pattern=SLUG_PATTERN, max_length=160),
    page: Annotated[int, Query(ge=1, le=1000)] = 1,
    limit: Annotated[int, Query(ge=1, le=100)] = 12,
    language: Annotated[LanguageCode | None, Query()] = None,
) -> ApiResponse[CategoryContentResponse]:
    """Return paginated published content connected to a category."""
    return await service.get_category_content(
        slug=slug,
        page=page,
        limit=limit,
        language=language,
    )
