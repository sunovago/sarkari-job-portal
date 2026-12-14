import secrets
from datetime import UTC, datetime, timedelta
from typing import Annotated

from fastapi import APIRouter, Depends, Request, Response
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.admin_auth import (
    ACCESS_COOKIE_NAME,
    CSRF_COOKIE_NAME,
    REFRESH_COOKIE_NAME,
    AdminContextDep,
    ensure_utc,
    extract_roles_and_permissions,
    generate_opaque_token,
    hash_token,
    load_user_with_rbac,
)
from app.core.config import Settings, get_settings
from app.core.exceptions import AppException
from app.core.rate_limit import enforce_rate_limit
from app.core.security import (
    create_access_token,
    get_cookie_settings,
    hash_password,
    verify_password,
)
from app.db.session import get_db_session
from app.models.admin import AdminSession, AdminUser
from app.schemas.admin import (
    AdminAuthResponse,
    AdminChangePasswordRequest,
    AdminLoginRequest,
    AdminUserSummary,
)
from app.schemas.common import ApiResponse
from app.services.audit_service import record_audit_log

router = APIRouter(prefix="/auth", tags=["Admin Auth"])

MAX_FAILED_ATTEMPTS = 5
LOCKOUT_MINUTES = 15
REFRESH_EXPIRE_DAYS = 7


def _set_auth_cookies(
    response: Response,
    *,
    access_token: str,
    refresh_token: str,
    csrf_token: str,
    settings: Settings,
) -> None:
    cookie_opts = get_cookie_settings(settings)
    response.set_cookie(
        key=ACCESS_COOKIE_NAME,
        value=access_token,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        **cookie_opts,
    )
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=refresh_token,
        max_age=REFRESH_EXPIRE_DAYS * 24 * 60 * 60,
        **cookie_opts,
    )
    response.set_cookie(
        key=CSRF_COOKIE_NAME,
        value=csrf_token,
        max_age=REFRESH_EXPIRE_DAYS * 24 * 60 * 60,
        httponly=False,
        secure=cookie_opts["secure"],
        samesite=cookie_opts["samesite"],
        path="/",
    )


def _clear_auth_cookies(response: Response) -> None:
    for name in (ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME, CSRF_COOKIE_NAME):
        response.delete_cookie(key=name, path="/")


def _to_user_summary(user: AdminUser) -> AdminUserSummary:
    roles, permissions = extract_roles_and_permissions(user)
    return AdminUserSummary(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        is_active=user.is_active,
        roles=sorted(roles),
        permissions=sorted(permissions),
        last_login_at=user.last_login_at,
    )


@router.post(
    "/login",
    response_model=ApiResponse[AdminAuthResponse],
    dependencies=[Depends(enforce_rate_limit)],
)
async def admin_login(
    payload: AdminLoginRequest,
    request: Request,
    response: Response,
    db: Annotated[AsyncSession, Depends(get_db_session)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> ApiResponse[AdminAuthResponse]:
    email = payload.email.strip().lower()
    user = (
        await db.execute(select(AdminUser).where(AdminUser.email == email))
    ).scalar_one_or_none()
    now = datetime.now(UTC)

    if user is None:
        await record_audit_log(
            db,
            actor_user_id=None,
            actor_email=email,
            action="LOGIN_FAILED",
            entity_type="admin_auth",
            summary=f"Failed login for unknown email {email}",
            request=request,
        )
        await db.commit()
        raise AppException("Invalid email or password", "INVALID_CREDENTIALS", 401)

    locked_until = ensure_utc(user.locked_until)
    if locked_until and locked_until > now:
        raise AppException(
            "Account temporarily locked due to repeated failed login attempts",
            "ACCOUNT_LOCKED",
            423,
        )

    if not user.is_active:
        raise AppException("Account is disabled", "ACCOUNT_DISABLED", 403)

    if not verify_password(payload.password, user.password_hash):
        user.failed_login_attempts += 1
        if user.failed_login_attempts >= MAX_FAILED_ATTEMPTS:
            user.locked_until = now + timedelta(minutes=LOCKOUT_MINUTES)
        await record_audit_log(
            db,
            actor_user_id=user.id,
            actor_email=user.email,
            action="LOGIN_FAILED",
            entity_type="admin_auth",
            entity_id=str(user.id),
            summary="Failed login attempt (invalid password)",
            request=request,
        )
        await db.commit()
        raise AppException("Invalid email or password", "INVALID_CREDENTIALS", 401)

    user.failed_login_attempts = 0
    user.locked_until = None
    user.last_login_at = now

    jti = secrets.token_hex(16)
    refresh_token = generate_opaque_token()
    csrf_token = generate_opaque_token()

    session = AdminSession(
        user_id=user.id,
        jti=jti,
        refresh_token_hash=hash_token(refresh_token),
        csrf_token=csrf_token,
        user_agent=request.headers.get("user-agent", "")[:500] or None,
        ip_address=request.client.host if request.client else None,
        expires_at=now + timedelta(days=REFRESH_EXPIRE_DAYS),
    )
    db.add(session)
    await db.flush()

    access_token = create_access_token(
        subject=str(user.id),
        settings=settings,
        extra={"jti": jti, "type": "access"},
    )
    _set_auth_cookies(
        response,
        access_token=access_token,
        refresh_token=refresh_token,
        csrf_token=csrf_token,
        settings=settings,
    )

    loaded_user = await load_user_with_rbac(db, user.id)
    await record_audit_log(
        db,
        actor_user_id=user.id,
        actor_email=user.email,
        action="LOGIN_SUCCESS",
        entity_type="admin_auth",
        entity_id=str(session.id),
        summary="Admin user logged in",
        request=request,
    )
    await db.commit()

    return ApiResponse(
        data=AdminAuthResponse(
            user=_to_user_summary(loaded_user or user),
            csrf_token=csrf_token,
        )
    )


@router.post(
    "/refresh",
    response_model=ApiResponse[AdminAuthResponse],
    dependencies=[Depends(enforce_rate_limit)],
)
async def admin_refresh(
    request: Request,
    response: Response,
    db: Annotated[AsyncSession, Depends(get_db_session)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> ApiResponse[AdminAuthResponse]:
    raw_refresh = request.cookies.get(REFRESH_COOKIE_NAME, "").strip()
    if not raw_refresh:
        raise AppException("Missing refresh token", "UNAUTHORIZED", 401)

    now = datetime.now(UTC)
    session = (
        await db.execute(
            select(AdminSession).where(AdminSession.refresh_token_hash == hash_token(raw_refresh))
        )
    ).scalar_one_or_none()
    if (
        session is None
        or session.revoked_at is not None
        or (ensure_utc(session.expires_at) or now) <= now
    ):
        raise AppException("Refresh session expired or revoked", "UNAUTHORIZED", 401)

    user = await load_user_with_rbac(db, session.user_id)
    if user is None or not user.is_active:
        raise AppException("Admin account is inactive", "UNAUTHORIZED", 401)

    new_jti = secrets.token_hex(16)
    new_refresh = generate_opaque_token()
    new_csrf = generate_opaque_token()
    session.jti = new_jti
    session.refresh_token_hash = hash_token(new_refresh)
    session.csrf_token = new_csrf
    session.expires_at = now + timedelta(days=REFRESH_EXPIRE_DAYS)

    access_token = create_access_token(
        subject=str(user.id),
        settings=settings,
        extra={"jti": new_jti, "type": "access"},
    )
    _set_auth_cookies(
        response,
        access_token=access_token,
        refresh_token=new_refresh,
        csrf_token=new_csrf,
        settings=settings,
    )
    await db.commit()

    return ApiResponse(data=AdminAuthResponse(user=_to_user_summary(user), csrf_token=new_csrf))


@router.post("/logout", response_model=ApiResponse[dict[str, bool]])
async def admin_logout(
    request: Request,
    response: Response,
    ctx: AdminContextDep,
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[dict[str, bool]]:
    ctx.session.revoked_at = datetime.now(UTC)
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="LOGOUT",
        entity_type="admin_auth",
        entity_id=str(ctx.session.id),
        summary="Admin user logged out",
        request=request,
    )
    await db.commit()
    _clear_auth_cookies(response)
    return ApiResponse(data={"logged_out": True})


@router.get("/me", response_model=ApiResponse[AdminUserSummary])
async def admin_me(ctx: AdminContextDep) -> ApiResponse[AdminUserSummary]:
    return ApiResponse(data=_to_user_summary(ctx.user))


@router.post("/change-password", response_model=ApiResponse[dict[str, bool]])
async def admin_change_password(
    payload: AdminChangePasswordRequest,
    request: Request,
    ctx: AdminContextDep,
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[dict[str, bool]]:
    if not verify_password(payload.current_password, ctx.user.password_hash):
        raise AppException("Current password is incorrect", "INVALID_CREDENTIALS", 400)

    now = datetime.now(UTC)
    ctx.user.password_hash = hash_password(payload.new_password)
    ctx.user.password_changed_at = now

    await db.execute(
        update(AdminSession)
        .where(
            AdminSession.user_id == ctx.user.id,
            AdminSession.id != ctx.session.id,
            AdminSession.revoked_at.is_(None),
        )
        .values(revoked_at=now)
    )
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="PASSWORD_CHANGED",
        entity_type="admin_user",
        entity_id=str(ctx.user.id),
        summary="Admin user changed own password and revoked other sessions",
        request=request,
    )
    await db.commit()
    return ApiResponse(data={"changed": True})
