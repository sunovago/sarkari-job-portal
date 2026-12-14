import hashlib
import hmac
import secrets
from dataclasses import dataclass
from datetime import UTC, datetime
from typing import Annotated, Any

import jwt
from fastapi import Depends, Request
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.config import Settings, get_settings
from app.core.exceptions import AppException
from app.db.session import get_db_session
from app.models.admin import AdminSession, AdminUser, AdminUserRole, Role, RolePermission

ACCESS_COOKIE_NAME = "admin_access_token"
REFRESH_COOKIE_NAME = "admin_refresh_token"
CSRF_COOKIE_NAME = "admin_csrf_token"
UNSAFE_HTTP_METHODS = {"POST", "PUT", "PATCH", "DELETE"}


def ensure_utc(dt: datetime | None) -> datetime | None:
    """Normalize naive datetimes (e.g. from SQLite) to UTC-aware datetimes."""
    if dt is None:
        return None
    return dt.replace(tzinfo=UTC) if dt.tzinfo is None else dt


def hash_token(token: str) -> str:
    """Return SHA-256 hex digest for storing opaque refresh tokens."""
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def generate_opaque_token() -> str:
    """Generate a high-entropy URL-safe opaque token."""
    return secrets.token_urlsafe(48)


def decode_access_token(token: str, settings: Settings) -> dict[str, Any]:
    """Decode and verify a JWT access token."""
    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM],
        )
    except jwt.PyJWTError as exc:
        raise AppException(
            message="Invalid or expired authentication token",
            code="UNAUTHORIZED",
            status_code=401,
        ) from exc
    if not isinstance(payload, dict) or not payload.get("sub") or not payload.get("jti"):
        raise AppException(
            message="Malformed authentication token",
            code="UNAUTHORIZED",
            status_code=401,
        )
    return payload


@dataclass(slots=True)
class AdminAuthContext:
    """Authenticated admin user, session, roles, and resolved permission codes."""

    user: AdminUser
    session: AdminSession
    roles: set[str]
    permissions: set[str]


async def load_user_with_rbac(db: AsyncSession, user_id: Any) -> AdminUser | None:
    """Load an AdminUser eagerly with roles and permissions."""
    stmt = (
        select(AdminUser)
        .options(
            selectinload(AdminUser.user_roles)
            .selectinload(AdminUserRole.role)
            .selectinload(Role.role_permissions)
            .selectinload(RolePermission.permission)
        )
        .where(AdminUser.id == user_id)
    )
    return (await db.execute(stmt)).scalar_one_or_none()


def extract_roles_and_permissions(user: AdminUser) -> tuple[set[str], set[str]]:
    """Collect role names and permission codes for an AdminUser."""
    roles: set[str] = set()
    permissions: set[str] = set()
    for user_role in user.user_roles:
        if user_role.role is not None:
            roles.add(user_role.role.name)
            for rp in user_role.role.role_permissions:
                if rp.permission is not None:
                    permissions.add(rp.permission.code)
    return roles, permissions


async def get_current_admin_context(
    request: Request,
    db: Annotated[AsyncSession, Depends(get_db_session)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> AdminAuthContext:
    """Authenticate an admin request via Bearer header or HttpOnly cookie + CSRF."""
    auth_header = request.headers.get("Authorization", "")
    used_cookie = False
    token = ""
    if auth_header.startswith("Bearer "):
        token = auth_header.removeprefix("Bearer ").strip()
    elif ACCESS_COOKIE_NAME in request.cookies:
        token = request.cookies.get(ACCESS_COOKIE_NAME, "").strip()
        used_cookie = True

    if not token:
        raise AppException(
            message="Authentication required",
            code="UNAUTHORIZED",
            status_code=401,
        )

    payload = decode_access_token(token, settings)
    jti = str(payload["jti"])

    session = (
        await db.execute(select(AdminSession).where(AdminSession.jti == jti))
    ).scalar_one_or_none()
    now = datetime.now(UTC)
    if (
        session is None
        or session.revoked_at is not None
        or (ensure_utc(session.expires_at) or now) <= now
    ):
        raise AppException(
            message="Session expired or revoked",
            code="UNAUTHORIZED",
            status_code=401,
        )

    if used_cookie and request.method.upper() in UNSAFE_HTTP_METHODS:
        csrf_header = request.headers.get("X-CSRF-Token", "")
        if not csrf_header or not hmac.compare_digest(csrf_header, session.csrf_token):
            raise AppException(
                message="Invalid or missing CSRF token",
                code="CSRF_VALIDATION_FAILED",
                status_code=403,
            )

    user = await load_user_with_rbac(db, session.user_id)
    if user is None or not user.is_active:
        raise AppException(
            message="Admin account is inactive or missing",
            code="UNAUTHORIZED",
            status_code=401,
        )

    roles, permissions = extract_roles_and_permissions(user)
    return AdminAuthContext(
        user=user,
        session=session,
        roles=roles,
        permissions=permissions,
    )


AdminContextDep = Annotated[AdminAuthContext, Depends(get_current_admin_context)]


def require_permission(permission_code: str):
    """FastAPI dependency enforcing a specific RBAC permission."""

    async def _dependency(ctx: AdminContextDep) -> AdminAuthContext:
        if "SUPER_ADMIN" in ctx.roles or permission_code in ctx.permissions:
            return ctx
        raise AppException(
            message=f"Permission '{permission_code}' is required for this action",
            code="FORBIDDEN",
            status_code=403,
        )

    return Depends(_dependency)
