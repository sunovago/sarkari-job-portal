from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.admin_auth import AdminAuthContext, require_permission
from app.core.exceptions import AppException, NotFoundException
from app.core.rbac import ensure_default_rbac
from app.core.security import hash_password
from app.db.session import get_db_session
from app.models.admin import (
    AdminUser,
    AdminUserRole,
    AuditLog,
    Permission,
    Role,
    RolePermission,
    SystemSetting,
)
from app.schemas.admin import (
    AdminRoleItem,
    AdminRoleUpdate,
    AdminUserCreate,
    AdminUserListItem,
    AdminUserUpdate,
    AuditLogItem,
    SystemSettingItem,
    SystemSettingUpsert,
)
from app.schemas.common import ApiResponse, PaginationMeta
from app.services.audit_service import record_audit_log

router = APIRouter(tags=["Admin Users, Roles, Audit & Settings"])


async def _count_active_super_admins(db: AsyncSession, exclude_user_id: UUID | None = None) -> int:
    stmt = (
        select(func.count(func.distinct(AdminUser.id)))
        .join(AdminUserRole, AdminUserRole.user_id == AdminUser.id)
        .join(Role, Role.id == AdminUserRole.role_id)
        .where(AdminUser.is_active.is_(True), Role.name == "SUPER_ADMIN")
    )
    if exclude_user_id is not None:
        stmt = stmt.where(AdminUser.id != exclude_user_id)
    return int((await db.execute(stmt)).scalar_one() or 0)


def _to_user_list_item(user: AdminUser) -> AdminUserListItem:
    role_names = sorted({ur.role.name for ur in user.user_roles if ur.role is not None})
    return AdminUserListItem(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        is_active=user.is_active,
        roles=role_names,
        last_login_at=user.last_login_at,
        created_at=user.created_at,
    )


# ---- USERS ----
@router.get("/users", response_model=ApiResponse[list[AdminUserListItem]])
async def list_admin_users(
    _ctx: Annotated[AdminAuthContext, require_permission("users:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[list[AdminUserListItem]]:
    rows = (
        (
            await db.execute(
                select(AdminUser)
                .options(selectinload(AdminUser.user_roles).selectinload(AdminUserRole.role))
                .order_by(AdminUser.created_at.desc())
            )
        )
        .scalars()
        .all()
    )
    return ApiResponse(data=[_to_user_list_item(u) for u in rows])


@router.post("/users", response_model=ApiResponse[AdminUserListItem], status_code=201)
async def create_admin_user(
    payload: AdminUserCreate,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("users:manage")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminUserListItem]:
    if "SUPER_ADMIN" in payload.roles and "SUPER_ADMIN" not in ctx.roles:
        raise AppException("Only SUPER_ADMIN can assign the SUPER_ADMIN role", "FORBIDDEN", 403)

    email = payload.email.strip().lower()
    if (await db.execute(select(AdminUser).where(AdminUser.email == email))).scalar_one_or_none():
        raise AppException(f"Admin user '{email}' already exists", "CONFLICT", 409)

    await ensure_default_rbac(db)
    role_rows = (await db.execute(select(Role).where(Role.name.in_(payload.roles)))).scalars().all()
    role_map = {r.name: r for r in role_rows}
    missing = set(payload.roles) - set(role_map.keys())
    if missing:
        raise AppException(f"Unknown roles: {sorted(missing)}", "INVALID_ROLE", 400)

    user = AdminUser(
        email=email,
        full_name=payload.full_name.strip(),
        password_hash=hash_password(payload.password),
        is_active=payload.is_active,
    )
    db.add(user)
    await db.flush()
    for rname in payload.roles:
        db.add(AdminUserRole(user_id=user.id, role_id=role_map[rname].id))
    await db.flush()

    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="ADMIN_USER_CREATED",
        entity_type="admin_user",
        entity_id=str(user.id),
        summary=f"Created admin user '{user.email}' with roles {sorted(payload.roles)}",
        request=request,
    )
    await db.commit()
    loaded = (
        await db.execute(
            select(AdminUser)
            .options(selectinload(AdminUser.user_roles).selectinload(AdminUserRole.role))
            .where(AdminUser.id == user.id)
        )
    ).scalar_one()
    return ApiResponse(data=_to_user_list_item(loaded))


@router.patch("/users/{user_id}", response_model=ApiResponse[AdminUserListItem])
async def update_admin_user(
    user_id: UUID,
    payload: AdminUserUpdate,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("users:manage")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminUserListItem]:
    user = (
        await db.execute(
            select(AdminUser)
            .options(selectinload(AdminUser.user_roles).selectinload(AdminUserRole.role))
            .where(AdminUser.id == user_id)
        )
    ).scalar_one_or_none()
    if user is None:
        raise NotFoundException("AdminUser", str(user_id))

    current_roles = {ur.role.name for ur in user.user_roles if ur.role is not None}
    was_super = "SUPER_ADMIN" in current_roles
    target_active = payload.is_active if payload.is_active is not None else user.is_active
    target_roles = set(payload.roles) if payload.roles is not None else current_roles

    if (
        "SUPER_ADMIN" in target_roles
        and "SUPER_ADMIN" not in current_roles
        and "SUPER_ADMIN" not in ctx.roles
    ):
        raise AppException("Only SUPER_ADMIN can grant SUPER_ADMIN role", "FORBIDDEN", 403)

    if was_super and (not target_active or "SUPER_ADMIN" not in target_roles):
        remaining_super = await _count_active_super_admins(db, exclude_user_id=user.id)
        if remaining_super == 0:
            raise AppException(
                "Cannot deactivate or demote the last active SUPER_ADMIN",
                "LAST_SUPER_ADMIN_PROTECTED",
                409,
            )

    if payload.full_name is not None:
        user.full_name = payload.full_name.strip()
    if payload.is_active is not None:
        user.is_active = payload.is_active
    if payload.password is not None:
        user.password_hash = hash_password(payload.password)

    if payload.roles is not None:
        role_rows = (
            (await db.execute(select(Role).where(Role.name.in_(payload.roles)))).scalars().all()
        )
        role_map = {r.name: r for r in role_rows}
        missing = set(payload.roles) - set(role_map.keys())
        if missing:
            raise AppException(f"Unknown roles: {sorted(missing)}", "INVALID_ROLE", 400)
        user.user_roles.clear()
        await db.flush()
        for rname in payload.roles:
            user.user_roles.append(AdminUserRole(user_id=user.id, role_id=role_map[rname].id))

    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="ADMIN_USER_UPDATED",
        entity_type="admin_user",
        entity_id=str(user.id),
        summary=f"Updated admin user '{user.email}'",
        request=request,
    )
    await db.commit()
    loaded = (
        await db.execute(
            select(AdminUser)
            .options(selectinload(AdminUser.user_roles).selectinload(AdminUserRole.role))
            .where(AdminUser.id == user.id)
        )
    ).scalar_one()
    return ApiResponse(data=_to_user_list_item(loaded))


# ---- ROLES & PERMISSIONS ----
@router.get("/roles", response_model=ApiResponse[list[AdminRoleItem]])
async def list_admin_roles(
    _ctx: Annotated[AdminAuthContext, require_permission("roles:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[list[AdminRoleItem]]:
    await ensure_default_rbac(db)
    await db.commit()
    rows = (
        (
            await db.execute(
                select(Role)
                .options(
                    selectinload(Role.role_permissions).selectinload(RolePermission.permission)
                )
                .order_by(Role.name.asc())
            )
        )
        .scalars()
        .all()
    )
    items = [
        AdminRoleItem(
            id=r.id,
            name=r.name,
            description=r.description,
            is_system=r.is_system,
            permissions=sorted(
                {rp.permission.code for rp in r.role_permissions if rp.permission is not None}
            ),
        )
        for r in rows
    ]
    return ApiResponse(data=items)


@router.put("/roles/{role_id}", response_model=ApiResponse[AdminRoleItem])
async def update_admin_role(
    role_id: UUID,
    payload: AdminRoleUpdate,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("roles:manage")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminRoleItem]:
    role = (
        await db.execute(
            select(Role)
            .options(selectinload(Role.role_permissions).selectinload(RolePermission.permission))
            .where(Role.id == role_id)
        )
    ).scalar_one_or_none()
    if role is None:
        raise NotFoundException("Role", str(role_id))
    if role.name == "SUPER_ADMIN":
        raise AppException("SUPER_ADMIN role permissions cannot be restricted", "FORBIDDEN", 403)

    perms = (
        (await db.execute(select(Permission).where(Permission.code.in_(payload.permissions))))
        .scalars()
        .all()
    )
    perm_map = {p.code: p for p in perms}
    missing = set(payload.permissions) - set(perm_map.keys())
    if missing:
        raise AppException(f"Unknown permissions: {sorted(missing)}", "INVALID_PERMISSION", 400)

    if payload.description is not None:
        role.description = payload.description
    role.role_permissions.clear()
    await db.flush()
    for code in payload.permissions:
        role.role_permissions.append(
            RolePermission(role_id=role.id, permission_id=perm_map[code].id)
        )

    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="ROLE_UPDATED",
        entity_type="role",
        entity_id=str(role.id),
        summary=f"Updated permissions on role '{role.name}'",
        request=request,
    )
    await db.commit()
    loaded = (
        await db.execute(
            select(Role)
            .options(selectinload(Role.role_permissions).selectinload(RolePermission.permission))
            .where(Role.id == role.id)
        )
    ).scalar_one()
    return ApiResponse(
        data=AdminRoleItem(
            id=loaded.id,
            name=loaded.name,
            description=loaded.description,
            is_system=loaded.is_system,
            permissions=sorted(
                {rp.permission.code for rp in loaded.role_permissions if rp.permission}
            ),
        )
    )


# ---- AUDIT LOGS ----
@router.get("/audit-logs", response_model=ApiResponse[list[AuditLogItem]])
async def list_audit_logs(
    _ctx: Annotated[AdminAuthContext, require_permission("audit_logs:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=25, ge=1, le=100),
    entity_type: str | None = Query(default=None),
    action: str | None = Query(default=None),
) -> ApiResponse[list[AuditLogItem]]:
    stmt = select(AuditLog)
    count_stmt = select(func.count(AuditLog.id))
    if entity_type:
        stmt = stmt.where(AuditLog.entity_type == entity_type)
        count_stmt = count_stmt.where(AuditLog.entity_type == entity_type)
    if action:
        stmt = stmt.where(AuditLog.action == action)
        count_stmt = count_stmt.where(AuditLog.action == action)

    total = int((await db.execute(count_stmt)).scalar_one() or 0)
    rows = (
        (
            await db.execute(
                stmt.order_by(AuditLog.created_at.desc())
                .offset((page - 1) * page_size)
                .limit(page_size)
            )
        )
        .scalars()
        .all()
    )
    return ApiResponse(
        data=[AuditLogItem.model_validate(item) for item in rows],
        meta=PaginationMeta.build(page=page, limit=page_size, total=total),
    )


# ---- SYSTEM SETTINGS ----
@router.get("/settings", response_model=ApiResponse[list[SystemSettingItem]])
async def list_system_settings(
    _ctx: Annotated[AdminAuthContext, require_permission("settings:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[list[SystemSettingItem]]:
    rows = (
        (await db.execute(select(SystemSetting).order_by(SystemSetting.key.asc()))).scalars().all()
    )
    return ApiResponse(data=[SystemSettingItem.model_validate(s) for s in rows])


@router.put("/settings/{key}", response_model=ApiResponse[SystemSettingItem])
async def upsert_system_setting(
    key: str,
    payload: SystemSettingUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("settings:manage")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[SystemSettingItem]:
    item = (
        await db.execute(select(SystemSetting).where(SystemSetting.key == key))
    ).scalar_one_or_none()
    if item is None:
        item = SystemSetting(
            key=key,
            value_json=payload.value_json,
            description=payload.description,
            is_public=payload.is_public,
        )
        db.add(item)
    else:
        item.value_json = payload.value_json
        item.description = payload.description
        item.is_public = payload.is_public
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="SYSTEM_SETTING_UPDATED",
        entity_type="system_setting",
        entity_id=str(item.id),
        summary=f"Updated system setting '{key}'",
        request=request,
    )
    await db.commit()
    await db.refresh(item)
    return ApiResponse(data=SystemSettingItem.model_validate(item))
