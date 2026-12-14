from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.api.dependencies import SearchServiceDep
from app.core.rate_limit import enforce_rate_limit
from app.schemas.common import ApiResponse
from app.schemas.search import GlobalSearchParams, GlobalSearchResponse

router = APIRouter(
    prefix="/search",
    tags=["Search"],
    dependencies=[Depends(enforce_rate_limit)],
)


@router.get("", response_model=ApiResponse[GlobalSearchResponse], summary="Global portal search")
async def global_search(
    service: SearchServiceDep,
    params: Annotated[GlobalSearchParams, Query()],
) -> ApiResponse[GlobalSearchResponse]:
    """Search across published jobs, results, admit cards, and answer keys."""
    return await service.search(params)
