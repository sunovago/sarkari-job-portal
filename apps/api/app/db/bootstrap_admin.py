"""Secure CLI bootstrap for creating the initial SUPER_ADMIN account.

Usage:
    ADMIN_BOOTSTRAP_EMAIL=admin@example.com \
    ADMIN_BOOTSTRAP_PASSWORD='StrongPassword123!' \
    ADMIN_BOOTSTRAP_NAME='Portal Super Admin' \
    uv run python -m app.db.bootstrap_admin
"""

import asyncio
import os
import sys

from sqlalchemy import select

from app.core.rbac import ensure_default_rbac
from app.core.security import hash_password
from app.db.session import AsyncSessionFactory
from app.models.admin import AdminUser, AdminUserRole
from app.services.audit_service import record_audit_log


async def bootstrap_super_admin(
    *,
    email: str,
    password: str,
    full_name: str,
) -> AdminUser:
    """Create or elevate the initial SUPER_ADMIN user without hardcoded credentials."""
    if len(password) < 12:
        raise ValueError("Initial admin password must be at least 12 characters long.")

    normalized_email = email.strip().lower()
    if "@" not in normalized_email:
        raise ValueError("A valid email address is required.")

    async with AsyncSessionFactory() as db:
        roles = await ensure_default_rbac(db)
        super_admin_role = roles["SUPER_ADMIN"]

        existing = (
            await db.execute(select(AdminUser).where(AdminUser.email == normalized_email))
        ).scalar_one_or_none()
        if existing is not None:
            raise ValueError(f"Admin user '{normalized_email}' already exists.")

        user = AdminUser(
            email=normalized_email,
            full_name=full_name.strip() or "Super Admin",
            password_hash=hash_password(password),
            is_active=True,
        )
        db.add(user)
        await db.flush()

        db.add(AdminUserRole(user_id=user.id, role_id=super_admin_role.id))
        await record_audit_log(
            db,
            actor_user_id=user.id,
            actor_email=user.email,
            action="BOOTSTRAP_SUPER_ADMIN",
            entity_type="admin_user",
            entity_id=str(user.id),
            summary=f"Provisioned initial SUPER_ADMIN account {user.email}",
        )
        await db.commit()
        return user


def main() -> int:
    email = os.environ.get("ADMIN_BOOTSTRAP_EMAIL", "").strip()
    password = os.environ.get("ADMIN_BOOTSTRAP_PASSWORD", "")
    full_name = os.environ.get("ADMIN_BOOTSTRAP_NAME", "Portal Super Admin").strip()

    if not email or not password:
        print(
            "Error: Set ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD environment variables.",
            file=sys.stderr,
        )
        return 1

    user = asyncio.run(bootstrap_super_admin(email=email, password=password, full_name=full_name))
    print(f"Created SUPER_ADMIN user: {user.email} (id={user.id})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
