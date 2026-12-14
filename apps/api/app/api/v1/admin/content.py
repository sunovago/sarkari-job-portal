from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.admin_auth import AdminAuthContext, require_permission
from app.db.session import get_db_session
from app.schemas.common import ApiResponse
from app.schemas.content import (
    ContentCreateRequest,
    ContentDashboardStats,
    ContentEntryAdminDetail,
    ContentEntryAdminListItem,
    ContentRestoreRevisionRequest,
    ContentRevisionOut,
    ContentSectionInput,
    ContentSectionPresetInput,
    ContentSectionPresetOut,
    ContentSectionReorderRequest,
    ContentTemplateInput,
    ContentTemplateOut,
    ContentTypeCode,
    ContentUpdateRequest,
    ContentWorkflowRequest,
)
from app.services.content_service import ContentEngineService

router = APIRouter(prefix="/content", tags=["Admin Content Engine"])


@router.get("/stats", response_model=ApiResponse[ContentDashboardStats])
async def get_content_dashboard_stats(
    db: Annotated[AsyncSession, Depends(get_db_session)],
    _ctx: Annotated[AdminAuthContext, require_permission("content.read")],
) -> ApiResponse[ContentDashboardStats]:
    return ApiResponse(data=await ContentEngineService(db).admin_dashboard_stats())


@router.get("/templates", response_model=ApiResponse[list[ContentTemplateOut]])
async def list_content_templates(
    db: Annotated[AsyncSession, Depends(get_db_session)],
    _ctx: Annotated[AdminAuthContext, require_permission("content.read")],
) -> ApiResponse[list[ContentTemplateOut]]:
    return ApiResponse(data=await ContentEngineService(db).list_templates())


@router.post("/templates", response_model=ApiResponse[ContentTemplateOut], status_code=201)
async def create_content_template(
    payload: ContentTemplateInput,
    db: Annotated[AsyncSession, Depends(get_db_session)],
    _ctx: Annotated[AdminAuthContext, require_permission("content.manage_templates")],
) -> ApiResponse[ContentTemplateOut]:
    return ApiResponse(data=await ContentEngineService(db).create_template(payload))


@router.get("/section-presets", response_model=ApiResponse[list[ContentSectionPresetOut]])
async def list_section_presets(
    db: Annotated[AsyncSession, Depends(get_db_session)],
    _ctx: Annotated[AdminAuthContext, require_permission("content.read")],
) -> ApiResponse[list[ContentSectionPresetOut]]:
    return ApiResponse(data=await ContentEngineService(db).list_section_presets())


@router.post(
    "/section-presets", response_model=ApiResponse[ContentSectionPresetOut], status_code=201
)
async def create_section_preset(
    payload: ContentSectionPresetInput,
    db: Annotated[AsyncSession, Depends(get_db_session)],
    _ctx: Annotated[AdminAuthContext, require_permission("content.manage_sections")],
) -> ApiResponse[ContentSectionPresetOut]:
    return ApiResponse(data=await ContentEngineService(db).create_section_preset(payload))


@router.get("", response_model=ApiResponse[list[ContentEntryAdminListItem]])
async def list_admin_content(
    db: Annotated[AsyncSession, Depends(get_db_session)],
    _ctx: Annotated[AdminAuthContext, require_permission("content.read")],
    content_type: Annotated[ContentTypeCode | None, Query()] = None,
    publication_status: Annotated[str | None, Query()] = None,
    include_deleted: Annotated[bool, Query()] = False,
    search: Annotated[str | None, Query()] = None,
) -> ApiResponse[list[ContentEntryAdminListItem]]:
    items = await ContentEngineService(db).admin_list_content(
        content_type_code=content_type,
        publication_status=publication_status,
        include_deleted=include_deleted,
        search=search,
    )
    return ApiResponse(data=items)


@router.post("", response_model=ApiResponse[ContentEntryAdminDetail], status_code=201)
async def create_admin_content(
    payload: ContentCreateRequest,
    db: Annotated[AsyncSession, Depends(get_db_session)],
    ctx: Annotated[AdminAuthContext, require_permission("content.create")],
) -> ApiResponse[ContentEntryAdminDetail]:
    detail = await ContentEngineService(db).admin_create_content(
        payload, actor_user_id=ctx.user.id, actor_email=ctx.user.email
    )
    return ApiResponse(data=detail)


@router.get("/{entry_id}", response_model=ApiResponse[ContentEntryAdminDetail])
async def get_admin_content(
    entry_id: str,
    db: Annotated[AsyncSession, Depends(get_db_session)],
    _ctx: Annotated[AdminAuthContext, require_permission("content.read")],
) -> ApiResponse[ContentEntryAdminDetail]:
    return ApiResponse(data=await ContentEngineService(db).admin_get_content(entry_id))


@router.put("/{entry_id}", response_model=ApiResponse[ContentEntryAdminDetail])
async def update_admin_content(
    entry_id: str,
    payload: ContentUpdateRequest,
    db: Annotated[AsyncSession, Depends(get_db_session)],
    ctx: Annotated[AdminAuthContext, require_permission("content.update")],
) -> ApiResponse[ContentEntryAdminDetail]:
    detail = await ContentEngineService(db).admin_update_content(
        entry_id, payload, actor_user_id=ctx.user.id, actor_email=ctx.user.email
    )
    return ApiResponse(data=detail)


@router.delete("/{entry_id}", response_model=ApiResponse[dict[str, bool]])
async def delete_admin_content(
    entry_id: str,
    db: Annotated[AsyncSession, Depends(get_db_session)],
    ctx: Annotated[AdminAuthContext, require_permission("content.delete")],
) -> ApiResponse[dict[str, bool]]:
    await ContentEngineService(db).admin_soft_delete(
        entry_id, actor_user_id=ctx.user.id, actor_email=ctx.user.email
    )
    return ApiResponse(data={"deleted": True})


@router.post("/{entry_id}/duplicate", response_model=ApiResponse[ContentEntryAdminDetail])
async def duplicate_admin_content(
    entry_id: str,
    db: Annotated[AsyncSession, Depends(get_db_session)],
    ctx: Annotated[AdminAuthContext, require_permission("content.create")],
) -> ApiResponse[ContentEntryAdminDetail]:
    detail = await ContentEngineService(db).admin_duplicate_content(
        entry_id, actor_user_id=ctx.user.id, actor_email=ctx.user.email
    )
    return ApiResponse(data=detail)


@router.post("/{entry_id}/submit-review", response_model=ApiResponse[ContentEntryAdminDetail])
async def submit_content_for_review(
    entry_id: str,
    db: Annotated[AsyncSession, Depends(get_db_session)],
    ctx: Annotated[AdminAuthContext, require_permission("content.update")],
    payload: ContentWorkflowRequest | None = None,
) -> ApiResponse[ContentEntryAdminDetail]:
    detail = await ContentEngineService(db).admin_transition_workflow(
        entry_id,
        "submit_review",
        payload or ContentWorkflowRequest(),
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
    )
    return ApiResponse(data=detail)


@router.post("/{entry_id}/approve", response_model=ApiResponse[ContentEntryAdminDetail])
async def approve_content(
    entry_id: str,
    db: Annotated[AsyncSession, Depends(get_db_session)],
    ctx: Annotated[AdminAuthContext, require_permission("content.approve")],
    payload: ContentWorkflowRequest | None = None,
) -> ApiResponse[ContentEntryAdminDetail]:
    detail = await ContentEngineService(db).admin_transition_workflow(
        entry_id,
        "approve",
        payload or ContentWorkflowRequest(),
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
    )
    return ApiResponse(data=detail)


@router.post("/{entry_id}/request-changes", response_model=ApiResponse[ContentEntryAdminDetail])
async def request_content_changes(
    entry_id: str,
    db: Annotated[AsyncSession, Depends(get_db_session)],
    ctx: Annotated[AdminAuthContext, require_permission("content.review")],
    payload: ContentWorkflowRequest | None = None,
) -> ApiResponse[ContentEntryAdminDetail]:
    detail = await ContentEngineService(db).admin_transition_workflow(
        entry_id,
        "request_changes",
        payload or ContentWorkflowRequest(),
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
    )
    return ApiResponse(data=detail)


@router.post("/{entry_id}/publish", response_model=ApiResponse[ContentEntryAdminDetail])
async def publish_content(
    entry_id: str,
    db: Annotated[AsyncSession, Depends(get_db_session)],
    ctx: Annotated[AdminAuthContext, require_permission("content.publish")],
    payload: ContentWorkflowRequest | None = None,
) -> ApiResponse[ContentEntryAdminDetail]:
    detail = await ContentEngineService(db).admin_transition_workflow(
        entry_id,
        "publish",
        payload or ContentWorkflowRequest(),
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
    )
    return ApiResponse(data=detail)


@router.post("/{entry_id}/unpublish", response_model=ApiResponse[ContentEntryAdminDetail])
async def unpublish_content(
    entry_id: str,
    db: Annotated[AsyncSession, Depends(get_db_session)],
    ctx: Annotated[AdminAuthContext, require_permission("content.publish")],
    payload: ContentWorkflowRequest | None = None,
) -> ApiResponse[ContentEntryAdminDetail]:
    detail = await ContentEngineService(db).admin_transition_workflow(
        entry_id,
        "unpublish",
        payload or ContentWorkflowRequest(),
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
    )
    return ApiResponse(data=detail)


@router.post("/{entry_id}/archive", response_model=ApiResponse[ContentEntryAdminDetail])
async def archive_content(
    entry_id: str,
    db: Annotated[AsyncSession, Depends(get_db_session)],
    ctx: Annotated[AdminAuthContext, require_permission("content.archive")],
    payload: ContentWorkflowRequest | None = None,
) -> ApiResponse[ContentEntryAdminDetail]:
    detail = await ContentEngineService(db).admin_transition_workflow(
        entry_id,
        "archive",
        payload or ContentWorkflowRequest(),
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
    )
    return ApiResponse(data=detail)


@router.get("/{entry_id}/revisions", response_model=ApiResponse[list[ContentRevisionOut]])
async def list_content_revisions(
    entry_id: str,
    db: Annotated[AsyncSession, Depends(get_db_session)],
    _ctx: Annotated[AdminAuthContext, require_permission("content.read")],
) -> ApiResponse[list[ContentRevisionOut]]:
    return ApiResponse(data=await ContentEngineService(db).admin_list_revisions(entry_id))


@router.post("/{entry_id}/restore-revision", response_model=ApiResponse[ContentEntryAdminDetail])
async def restore_content_revision(
    entry_id: str,
    payload: ContentRestoreRevisionRequest,
    db: Annotated[AsyncSession, Depends(get_db_session)],
    ctx: Annotated[AdminAuthContext, require_permission("content.restore")],
) -> ApiResponse[ContentEntryAdminDetail]:
    detail = await ContentEngineService(db).admin_restore_revision(
        entry_id,
        payload.revision_number,
        change_summary=payload.change_summary,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
    )
    return ApiResponse(data=detail)


@router.post("/{entry_id}/sections", response_model=ApiResponse[ContentEntryAdminDetail])
async def add_content_section(
    entry_id: str,
    payload: ContentSectionInput,
    db: Annotated[AsyncSession, Depends(get_db_session)],
    ctx: Annotated[AdminAuthContext, require_permission("content.update")],
) -> ApiResponse[ContentEntryAdminDetail]:
    detail = await ContentEngineService(db).admin_add_section(
        entry_id, payload, actor_user_id=ctx.user.id
    )
    return ApiResponse(data=detail)


@router.put("/{entry_id}/sections/reorder", response_model=ApiResponse[ContentEntryAdminDetail])
async def reorder_content_sections(
    entry_id: str,
    payload: ContentSectionReorderRequest,
    db: Annotated[AsyncSession, Depends(get_db_session)],
    ctx: Annotated[AdminAuthContext, require_permission("content.update")],
) -> ApiResponse[ContentEntryAdminDetail]:
    detail = await ContentEngineService(db).admin_reorder_sections(
        entry_id, payload.section_ids, actor_user_id=ctx.user.id
    )
    return ApiResponse(data=detail)
