from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Request
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.admin_auth import AdminAuthContext, require_permission
from app.core.exceptions import AppException, NotFoundException
from app.db.session import get_db_session
from app.models.taxonomy import (
    Category,
    CategoryTranslation,
    Department,
    Organization,
    RecruitmentBoard,
)
from app.schemas.admin import (
    AdminCategoryItem,
    AdminCategoryUpsert,
    AdminDepartmentItem,
    AdminDepartmentUpsert,
    AdminOrganizationItem,
    AdminOrganizationUpsert,
    AdminRecruitmentBoardItem,
    AdminRecruitmentBoardUpsert,
)
from app.schemas.common import ApiResponse
from app.services.audit_service import record_audit_log

router = APIRouter(tags=["Admin Taxonomies"])


# ---- CATEGORIES ----
@router.get("/categories", response_model=ApiResponse[list[AdminCategoryItem]])
async def list_admin_categories(
    _ctx: Annotated[AdminAuthContext, require_permission("taxonomies:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[list[AdminCategoryItem]]:
    rows = (
        (
            await db.execute(
                select(Category).order_by(Category.sort_order.asc(), Category.slug.asc())
            )
        )
        .scalars()
        .all()
    )
    return ApiResponse(data=[AdminCategoryItem.model_validate(c) for c in rows])


@router.post("/categories", response_model=ApiResponse[AdminCategoryItem], status_code=201)
async def create_admin_category(
    payload: AdminCategoryUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("taxonomies:manage")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminCategoryItem]:
    if (
        await db.execute(select(Category).where(Category.slug == payload.slug))
    ).scalar_one_or_none():
        raise AppException(f"Category slug '{payload.slug}' already exists", "CONFLICT", 409)
    item = Category(
        slug=payload.slug,
        category_type=payload.category_type,
        parent_id=payload.parent_id,
        sort_order=payload.sort_order,
        is_active=payload.is_active,
        translations=[
            CategoryTranslation(
                language=t.language,
                name=t.name,
                description=t.description,
            )
            for t in payload.translations
        ],
    )
    db.add(item)
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="CATEGORY_CREATED",
        entity_type="category",
        entity_id=str(item.id),
        summary=f"Created category '{item.slug}'",
        request=request,
    )
    await db.commit()
    return ApiResponse(data=AdminCategoryItem.model_validate(item))


@router.put("/categories/{category_id}", response_model=ApiResponse[AdminCategoryItem])
async def update_admin_category(
    category_id: UUID,
    payload: AdminCategoryUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("taxonomies:manage")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminCategoryItem]:
    item = (
        await db.execute(select(Category).where(Category.id == category_id))
    ).scalar_one_or_none()
    if item is None:
        raise NotFoundException("Category", str(category_id))
    item.slug = payload.slug
    item.category_type = payload.category_type
    item.parent_id = payload.parent_id
    item.sort_order = payload.sort_order
    item.is_active = payload.is_active
    item.translations.clear()
    for t in payload.translations:
        item.translations.append(
            CategoryTranslation(language=t.language, name=t.name, description=t.description)
        )
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="CATEGORY_UPDATED",
        entity_type="category",
        entity_id=str(item.id),
        summary=f"Updated category '{item.slug}'",
        request=request,
    )
    await db.commit()
    return ApiResponse(data=AdminCategoryItem.model_validate(item))


# ---- ORGANIZATIONS ----
@router.get("/organizations", response_model=ApiResponse[list[AdminOrganizationItem]])
async def list_admin_organizations(
    _ctx: Annotated[AdminAuthContext, require_permission("taxonomies:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[list[AdminOrganizationItem]]:
    rows = (
        (await db.execute(select(Organization).order_by(Organization.name.asc()))).scalars().all()
    )
    return ApiResponse(data=[AdminOrganizationItem.model_validate(o) for o in rows])


@router.post("/organizations", response_model=ApiResponse[AdminOrganizationItem], status_code=201)
async def create_admin_organization(
    payload: AdminOrganizationUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("taxonomies:manage")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminOrganizationItem]:
    if (
        await db.execute(select(Organization).where(Organization.slug == payload.slug))
    ).scalar_one_or_none():
        raise AppException(f"Organization slug '{payload.slug}' already exists", "CONFLICT", 409)
    item = Organization(**payload.model_dump())
    db.add(item)
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="ORGANIZATION_CREATED",
        entity_type="organization",
        entity_id=str(item.id),
        summary=f"Created organization '{item.slug}'",
        request=request,
    )
    await db.commit()
    await db.refresh(item)
    return ApiResponse(data=AdminOrganizationItem.model_validate(item))


@router.put("/organizations/{org_id}", response_model=ApiResponse[AdminOrganizationItem])
async def update_admin_organization(
    org_id: UUID,
    payload: AdminOrganizationUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("taxonomies:manage")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminOrganizationItem]:
    item = (
        await db.execute(select(Organization).where(Organization.id == org_id))
    ).scalar_one_or_none()
    if item is None:
        raise NotFoundException("Organization", str(org_id))
    for k, v in payload.model_dump().items():
        setattr(item, k, v)
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="ORGANIZATION_UPDATED",
        entity_type="organization",
        entity_id=str(item.id),
        summary=f"Updated organization '{item.slug}'",
        request=request,
    )
    await db.commit()
    await db.refresh(item)
    return ApiResponse(data=AdminOrganizationItem.model_validate(item))


# ---- DEPARTMENTS ----
@router.get("/departments", response_model=ApiResponse[list[AdminDepartmentItem]])
async def list_admin_departments(
    _ctx: Annotated[AdminAuthContext, require_permission("taxonomies:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[list[AdminDepartmentItem]]:
    rows = (await db.execute(select(Department).order_by(Department.name.asc()))).scalars().all()
    return ApiResponse(data=[AdminDepartmentItem.model_validate(d) for d in rows])


@router.post("/departments", response_model=ApiResponse[AdminDepartmentItem], status_code=201)
async def create_admin_department(
    payload: AdminDepartmentUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("taxonomies:manage")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminDepartmentItem]:
    if (
        await db.execute(select(Department).where(Department.slug == payload.slug))
    ).scalar_one_or_none():
        raise AppException(f"Department slug '{payload.slug}' already exists", "CONFLICT", 409)
    item = Department(**payload.model_dump())
    db.add(item)
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="DEPARTMENT_CREATED",
        entity_type="department",
        entity_id=str(item.id),
        summary=f"Created department '{item.slug}'",
        request=request,
    )
    await db.commit()
    await db.refresh(item)
    return ApiResponse(data=AdminDepartmentItem.model_validate(item))


@router.put("/departments/{dept_id}", response_model=ApiResponse[AdminDepartmentItem])
async def update_admin_department(
    dept_id: UUID,
    payload: AdminDepartmentUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("taxonomies:manage")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminDepartmentItem]:
    item = (
        await db.execute(select(Department).where(Department.id == dept_id))
    ).scalar_one_or_none()
    if item is None:
        raise NotFoundException("Department", str(dept_id))
    for k, v in payload.model_dump().items():
        setattr(item, k, v)
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="DEPARTMENT_UPDATED",
        entity_type="department",
        entity_id=str(item.id),
        summary=f"Updated department '{item.slug}'",
        request=request,
    )
    await db.commit()
    await db.refresh(item)
    return ApiResponse(data=AdminDepartmentItem.model_validate(item))


# ---- RECRUITMENT BOARDS ----
@router.get("/recruitment-boards", response_model=ApiResponse[list[AdminRecruitmentBoardItem]])
async def list_admin_recruitment_boards(
    _ctx: Annotated[AdminAuthContext, require_permission("taxonomies:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[list[AdminRecruitmentBoardItem]]:
    rows = (
        (await db.execute(select(RecruitmentBoard).order_by(RecruitmentBoard.name.asc())))
        .scalars()
        .all()
    )
    return ApiResponse(data=[AdminRecruitmentBoardItem.model_validate(b) for b in rows])


@router.post(
    "/recruitment-boards",
    response_model=ApiResponse[AdminRecruitmentBoardItem],
    status_code=201,
)
async def create_admin_recruitment_board(
    payload: AdminRecruitmentBoardUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("taxonomies:manage")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminRecruitmentBoardItem]:
    if (
        await db.execute(select(RecruitmentBoard).where(RecruitmentBoard.slug == payload.slug))
    ).scalar_one_or_none():
        raise AppException(
            f"RecruitmentBoard slug '{payload.slug}' already exists", "CONFLICT", 409
        )
    item = RecruitmentBoard(**payload.model_dump())
    db.add(item)
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="RECRUITMENT_BOARD_CREATED",
        entity_type="recruitment_board",
        entity_id=str(item.id),
        summary=f"Created recruitment board '{item.slug}'",
        request=request,
    )
    await db.commit()
    await db.refresh(item)
    return ApiResponse(data=AdminRecruitmentBoardItem.model_validate(item))


@router.put(
    "/recruitment-boards/{board_id}",
    response_model=ApiResponse[AdminRecruitmentBoardItem],
)
async def update_admin_recruitment_board(
    board_id: UUID,
    payload: AdminRecruitmentBoardUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("taxonomies:manage")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminRecruitmentBoardItem]:
    item = (
        await db.execute(select(RecruitmentBoard).where(RecruitmentBoard.id == board_id))
    ).scalar_one_or_none()
    if item is None:
        raise NotFoundException("RecruitmentBoard", str(board_id))
    for k, v in payload.model_dump().items():
        setattr(item, k, v)
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="RECRUITMENT_BOARD_UPDATED",
        entity_type="recruitment_board",
        entity_id=str(item.id),
        summary=f"Updated recruitment board '{item.slug}'",
        request=request,
    )
    await db.commit()
    await db.refresh(item)
    return ApiResponse(data=AdminRecruitmentBoardItem.model_validate(item))
