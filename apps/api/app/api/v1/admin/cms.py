from datetime import UTC, datetime
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Request
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.admin_auth import AdminAuthContext, require_permission
from app.core.exceptions import AppException, NotFoundException
from app.db.session import get_db_session
from app.models.admin import CmsMenu, CmsMenuItem, CmsPage, SeoSetting
from app.schemas.admin import (
    AdminMenuResponse,
    AdminMenuUpsert,
    AdminPageItem,
    AdminPageUpsert,
    AdminSeoItem,
    AdminSeoUpsert,
)
from app.schemas.common import ApiResponse
from app.services.audit_service import record_audit_log

router = APIRouter(tags=["Admin CMS"])


# ---- PAGES ----
@router.get("/pages", response_model=ApiResponse[list[AdminPageItem]])
async def list_admin_pages(
    _ctx: Annotated[AdminAuthContext, require_permission("cms:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[list[AdminPageItem]]:
    rows = (await db.execute(select(CmsPage).order_by(CmsPage.updated_at.desc()))).scalars().all()
    return ApiResponse(data=[AdminPageItem.model_validate(p) for p in rows])


@router.post("/pages", response_model=ApiResponse[AdminPageItem], status_code=201)
async def create_admin_page(
    payload: AdminPageUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("cms:manage")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminPageItem]:
    if (await db.execute(select(CmsPage).where(CmsPage.slug == payload.slug))).scalar_one_or_none():
        raise AppException(f"Page slug '{payload.slug}' already exists", "CONFLICT", 409)
    page = CmsPage(
        **payload.model_dump(),
        published_at=datetime.now(UTC) if payload.publication_status == "PUBLISHED" else None,
    )
    db.add(page)
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="CMS_PAGE_CREATED",
        entity_type="cms_page",
        entity_id=str(page.id),
        summary=f"Created CMS page '{page.slug}'",
        request=request,
    )
    await db.commit()
    await db.refresh(page)
    return ApiResponse(data=AdminPageItem.model_validate(page))


@router.put("/pages/{page_id}", response_model=ApiResponse[AdminPageItem])
async def update_admin_page(
    page_id: UUID,
    payload: AdminPageUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("cms:manage")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminPageItem]:
    page = (await db.execute(select(CmsPage).where(CmsPage.id == page_id))).scalar_one_or_none()
    if page is None:
        raise NotFoundException("CmsPage", str(page_id))
    for k, v in payload.model_dump().items():
        setattr(page, k, v)
    if page.publication_status == "PUBLISHED" and page.published_at is None:
        page.published_at = datetime.now(UTC)
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="CMS_PAGE_UPDATED",
        entity_type="cms_page",
        entity_id=str(page.id),
        summary=f"Updated CMS page '{page.slug}'",
        request=request,
    )
    await db.commit()
    await db.refresh(page)
    return ApiResponse(data=AdminPageItem.model_validate(page))


# ---- MENUS ----
@router.get("/menus", response_model=ApiResponse[list[AdminMenuResponse]])
async def list_admin_menus(
    _ctx: Annotated[AdminAuthContext, require_permission("cms:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[list[AdminMenuResponse]]:
    rows = (await db.execute(select(CmsMenu).order_by(CmsMenu.code.asc()))).scalars().all()
    return ApiResponse(data=[AdminMenuResponse.model_validate(m) for m in rows])


@router.put("/menus/{code}", response_model=ApiResponse[AdminMenuResponse])
async def upsert_admin_menu(
    code: str,
    payload: AdminMenuUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("cms:manage")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminMenuResponse]:
    menu = (
        await db.execute(
            select(CmsMenu).options(selectinload(CmsMenu.items)).where(CmsMenu.code == code)
        )
    ).scalar_one_or_none()
    items = [
        CmsMenuItem(
            label_hi=item.label_hi,
            label_en=item.label_en,
            href=item.href,
            sort_order=item.sort_order if item.sort_order else idx,
            is_active=item.is_active,
            open_in_new_tab=item.open_in_new_tab,
        )
        for idx, item in enumerate(payload.items)
    ]
    if menu is None:
        menu = CmsMenu(
            code=code,
            name=payload.name,
            description=payload.description,
            items=items,
        )
        db.add(menu)
        await db.flush()
    else:
        menu.name = payload.name
        menu.description = payload.description
        menu.items = items
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="CMS_MENU_UPDATED",
        entity_type="cms_menu",
        entity_id=str(menu.id),
        summary=f"Updated menu '{menu.code}' ({len(payload.items)} items)",
        request=request,
    )
    await db.commit()
    loaded = (
        await db.execute(
            select(CmsMenu).options(selectinload(CmsMenu.items)).where(CmsMenu.id == menu.id)
        )
    ).scalar_one()
    return ApiResponse(data=AdminMenuResponse.model_validate(loaded))


# ---- SEO SETTINGS ----
@router.get("/seo", response_model=ApiResponse[list[AdminSeoItem]])
async def list_admin_seo(
    _ctx: Annotated[AdminAuthContext, require_permission("cms:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[list[AdminSeoItem]]:
    rows = (
        (await db.execute(select(SeoSetting).order_by(SeoSetting.route_pattern.asc())))
        .scalars()
        .all()
    )
    return ApiResponse(data=[AdminSeoItem.model_validate(s) for s in rows])


@router.post("/seo", response_model=ApiResponse[AdminSeoItem], status_code=201)
async def upsert_admin_seo(
    payload: AdminSeoUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("cms:manage")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminSeoItem]:
    item = (
        await db.execute(
            select(SeoSetting).where(SeoSetting.route_pattern == payload.route_pattern)
        )
    ).scalar_one_or_none()
    action = "SEO_UPDATED"
    if item is None:
        item = SeoSetting(**payload.model_dump())
        db.add(item)
        action = "SEO_CREATED"
    else:
        for k, v in payload.model_dump().items():
            setattr(item, k, v)
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action=action,
        entity_type="seo_setting",
        entity_id=str(item.id),
        summary=f"Saved SEO settings for '{item.route_pattern}'",
        request=request,
    )
    await db.commit()
    await db.refresh(item)
    return ApiResponse(data=AdminSeoItem.model_validate(item))
