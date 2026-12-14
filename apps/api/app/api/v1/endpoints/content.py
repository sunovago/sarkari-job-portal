from typing import Annotated

from fastapi import APIRouter, Depends, Path, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.rate_limit import enforce_rate_limit
from app.db.session import get_db_session
from app.schemas.common import SLUG_PATTERN, ApiResponse, LanguageCode
from app.schemas.content import (
    ContentEntryPublicDetail,
    ContentEntryPublicListItem,
    ContentPublicListParams,
    ContentRelatedPublicItem,
    ContentSectionPublicOut,
    ContentSlugResolveResponse,
    ContentTypeCode,
    ContentTypeOut,
)
from app.services.content_service import ContentEngineService

router = APIRouter(tags=["Dynamic Content Engine"], dependencies=[Depends(enforce_rate_limit)])


@router.get(
    "/content-types",
    response_model=ApiResponse[list[ContentTypeOut]],
    summary="List active content types",
)
async def list_content_types(
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[list[ContentTypeOut]]:
    service = ContentEngineService(db)
    return ApiResponse(data=await service.list_content_types())


@router.get(
    "/content",
    response_model=ApiResponse[list[ContentEntryPublicListItem]],
    summary="List published dynamic content entries",
)
async def list_public_content(
    db: Annotated[AsyncSession, Depends(get_db_session)],
    params: Annotated[ContentPublicListParams, Query()],
) -> ApiResponse[list[ContentEntryPublicListItem]]:
    service = ContentEngineService(db)
    return await service.list_public_content(params)


@router.get(
    "/content/resolve/{slug}",
    response_model=ApiResponse[ContentSlugResolveResponse],
    summary="Resolve a published dynamic content entry or historical slug redirect",
)
async def resolve_content_by_slug(
    db: Annotated[AsyncSession, Depends(get_db_session)],
    slug: str = Path(..., pattern=SLUG_PATTERN, max_length=160),
    content_type: Annotated[ContentTypeCode | None, Query()] = None,
    language: Annotated[LanguageCode, Query()] = "hi",
) -> ApiResponse[ContentSlugResolveResponse]:
    service = ContentEngineService(db)
    res = await service.resolve_public_content(
        slug, content_type_code=content_type, language=language
    )
    return ApiResponse(data=res)


@router.get(
    "/content/{content_type}/{slug}",
    response_model=ApiResponse[ContentEntryPublicDetail],
    summary="Get published dynamic content detail by content type and slug",
)
async def get_public_content_detail(
    db: Annotated[AsyncSession, Depends(get_db_session)],
    content_type: Annotated[ContentTypeCode, Path(...)],
    slug: Annotated[str, Path(pattern=SLUG_PATTERN, max_length=160)],
    language: Annotated[LanguageCode, Query()] = "hi",
) -> ApiResponse[ContentEntryPublicDetail]:
    service = ContentEngineService(db)
    res = await service.resolve_public_content(
        slug, content_type_code=content_type, language=language
    )
    if res.content is None:
        # Re-resolve target if historical redirect matched
        target_slug = res.redirect_to_slug or slug
        res = await service.resolve_public_content(
            target_slug, content_type_code=content_type, language=language
        )
    assert res.content is not None
    return ApiResponse(data=res.content)


@router.get(
    "/content/{content_type}/{slug}/sections",
    response_model=ApiResponse[list[ContentSectionPublicOut]],
    summary="Get enabled localized sections for a published dynamic content entry",
)
async def get_public_content_sections(
    db: Annotated[AsyncSession, Depends(get_db_session)],
    content_type: Annotated[ContentTypeCode, Path(...)],
    slug: Annotated[str, Path(pattern=SLUG_PATTERN, max_length=160)],
    language: Annotated[LanguageCode, Query()] = "hi",
) -> ApiResponse[list[ContentSectionPublicOut]]:
    service = ContentEngineService(db)
    res = await service.resolve_public_content(
        slug, content_type_code=content_type, language=language
    )
    sections = res.content.sections if res.content else []
    return ApiResponse(data=sections)


@router.get(
    "/content/{content_type}/{slug}/related",
    response_model=ApiResponse[list[ContentRelatedPublicItem]],
    summary="Get related published entries for a dynamic content entry",
)
async def get_public_content_related(
    db: Annotated[AsyncSession, Depends(get_db_session)],
    content_type: Annotated[ContentTypeCode, Path(...)],
    slug: Annotated[str, Path(pattern=SLUG_PATTERN, max_length=160)],
    language: Annotated[LanguageCode, Query()] = "hi",
) -> ApiResponse[list[ContentRelatedPublicItem]]:
    service = ContentEngineService(db)
    res = await service.resolve_public_content(
        slug, content_type_code=content_type, language=language
    )
    related = res.content.related if res.content else []
    return ApiResponse(data=related)


@router.get(
    "/recruitments",
    response_model=ApiResponse[list[ContentEntryPublicListItem]],
    summary="List published recruitment entries from the Universal Dynamic Details Engine",
)
async def list_public_recruitments(
    db: Annotated[AsyncSession, Depends(get_db_session)],
    params: Annotated[ContentPublicListParams, Query()],
) -> ApiResponse[list[ContentEntryPublicListItem]]:
    params.content_type = "recruitment"
    service = ContentEngineService(db)
    return await service.list_public_content(params)


@router.get(
    "/recruitments/{slug}",
    response_model=ApiResponse[ContentEntryPublicDetail],
    summary="Get published recruitment detail by slug",
)
async def get_public_recruitment_detail(
    db: Annotated[AsyncSession, Depends(get_db_session)],
    slug: str = Path(..., pattern=SLUG_PATTERN, max_length=160),
    language: Annotated[LanguageCode, Query()] = "hi",
) -> ApiResponse[ContentEntryPublicDetail]:
    service = ContentEngineService(db)
    res = await service.resolve_public_content(
        slug, content_type_code="recruitment", language=language
    )
    if res.content is None and res.redirect_to_slug:
        res = await service.resolve_public_content(
            res.redirect_to_slug, content_type_code="recruitment", language=language
        )
    assert res.content is not None
    return ApiResponse(data=res.content)
