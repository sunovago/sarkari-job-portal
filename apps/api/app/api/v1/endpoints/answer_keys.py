from typing import Annotated

from fastapi import APIRouter, Depends, Path, Query

from app.api.dependencies import AnswerKeyServiceDep
from app.core.rate_limit import enforce_rate_limit
from app.schemas.answer_key import AnswerKeyDetail, AnswerKeyItem, AnswerKeyListParams
from app.schemas.common import SLUG_PATTERN, ApiResponse, LanguageCode

router = APIRouter(
    prefix="/answer-keys",
    tags=["Answer Keys"],
    dependencies=[Depends(enforce_rate_limit)],
)


@router.get(
    "",
    response_model=ApiResponse[list[AnswerKeyItem]],
    summary="List published answer keys",
)
async def list_answer_keys(
    service: AnswerKeyServiceDep,
    params: Annotated[AnswerKeyListParams, Query()],
) -> ApiResponse[list[AnswerKeyItem]]:
    """Return paginated published answer keys."""
    return await service.list_answer_keys(params)


@router.get(
    "/latest",
    response_model=ApiResponse[list[AnswerKeyItem]],
    summary="List latest published answer keys",
)
async def list_latest_answer_keys(
    service: AnswerKeyServiceDep,
    limit: Annotated[int, Query(ge=1, le=50)] = 12,
    language: Annotated[LanguageCode | None, Query()] = None,
) -> ApiResponse[list[AnswerKeyItem]]:
    """Return most recently published answer keys."""
    return await service.list_latest_answer_keys(limit=limit, language=language)


@router.get(
    "/{slug}",
    response_model=ApiResponse[AnswerKeyDetail],
    summary="Get published answer key details by slug",
)
async def get_answer_key_detail(
    service: AnswerKeyServiceDep,
    slug: str = Path(..., pattern=SLUG_PATTERN, max_length=160),
    language: Annotated[LanguageCode | None, Query()] = None,
) -> ApiResponse[AnswerKeyDetail]:
    """Return full details for a single published answer key."""
    return await service.get_answer_key_by_slug(slug=slug, language=language)
