from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.admin import Permission, Role, RolePermission

ALL_PERMISSIONS: dict[str, str] = {
    "dashboard:read": "View admin dashboard statistics and editorial queues",
    "jobs:read": "View all job drafts and published notifications",
    "jobs:create": "Create new job notifications",
    "jobs:update": "Edit job notifications",
    "jobs:review": "Review, approve, or request changes on jobs",
    "jobs:publish": "Publish, unpublish, or archive jobs",
    "jobs:delete": "Soft-delete or restore jobs",
    "results:read": "View all examination results",
    "results:create": "Create examination results",
    "results:update": "Edit examination results",
    "results:review": "Review, approve, or request changes on results",
    "results:publish": "Publish, unpublish, or archive results",
    "results:delete": "Delete examination results",
    "admit_cards:read": "View all admit cards",
    "admit_cards:create": "Create admit cards",
    "admit_cards:update": "Edit admit cards",
    "admit_cards:review": "Review, approve, or request changes on admit cards",
    "admit_cards:publish": "Publish, unpublish, or archive admit cards",
    "admit_cards:delete": "Delete admit cards",
    "answer_keys:read": "View all answer keys",
    "answer_keys:create": "Create answer keys",
    "answer_keys:update": "Edit answer keys",
    "answer_keys:review": "Review, approve, or request changes on answer keys",
    "answer_keys:publish": "Publish, unpublish, or archive answer keys",
    "answer_keys:delete": "Delete answer keys",
    "taxonomies:read": "View categories, organizations, departments, and recruitment boards",
    "taxonomies:manage": "Create, edit, and delete taxonomy entities",
    "media:read": "View uploaded media metadata",
    "media:upload": "Upload media assets",
    "media:delete": "Delete unreferenced media assets",
    "cms:read": "View CMS pages, menus, and SEO settings",
    "cms:manage": "Create, edit, and publish CMS pages, menus, and SEO settings",
    "users:read": "View administrative users",
    "users:manage": "Create, update, and deactivate administrative users",
    "roles:read": "View RBAC roles and permission matrices",
    "roles:manage": "Manage RBAC roles and permissions",
    "audit_logs:read": "View administrative audit logs",
    "settings:read": "View system settings",
    "settings:manage": "Update system settings",
    "ads.read": "View advertisement placements, campaigns, and creatives",
    "ads.create": "Create advertisement campaigns and creatives",
    "ads.update": "Update advertisement campaigns and creatives",
    "ads.delete": "Delete advertisement campaigns and placements",
    "ads.publish": "Activate or deactivate advertisement campaigns",
    "ads.manage_placements": "Create and configure advertisement placements",
    "ads.view_analytics": "View advertisement analytics and reports",
    "ads.manage_settings": "Configure ad networks and consent settings",
    "content.read": "View dynamic content entries, templates, sections, and revisions",
    "content.create": "Create new dynamic content entries",
    "content.update": "Edit dynamic content entries, sections, and translations",
    "content.delete": "Soft-delete dynamic content entries",
    "content.review": "Review and request changes on dynamic content entries",
    "content.approve": "Approve dynamic content entries for publication",
    "content.publish": "Publish, unpublish, or schedule dynamic content entries",
    "content.archive": "Archive dynamic content entries",
    "content.restore": "Restore deleted dynamic content entries or previous revisions",
    "content.manage_templates": "Create and manage reusable content templates",
    "content.manage_sections": "Manage reusable section presets and structure",
    "content.manage_translations": "Verify and publish bilingual translations",
    "content.manage_seo": "Configure dynamic content SEO metadata",
}

DEFAULT_ROLE_PERMISSIONS: dict[str, tuple[str, list[str]]] = {
    "SUPER_ADMIN": ("Full unrestricted system and RBAC authority", list(ALL_PERMISSIONS.keys())),
    "ADMIN": (
        "Operational administrator for content, users, media, and CMS",
        [p for p in ALL_PERMISSIONS if p not in {"roles:manage"}],
    ),
    "CONTENT_MANAGER": (
        "End-to-end editorial and publishing manager for jobs, exams, taxonomies, and CMS",
        [
            "dashboard:read",
            "jobs:read",
            "jobs:create",
            "jobs:update",
            "jobs:review",
            "jobs:publish",
            "results:read",
            "results:create",
            "results:update",
            "results:review",
            "results:publish",
            "admit_cards:read",
            "admit_cards:create",
            "admit_cards:update",
            "admit_cards:review",
            "admit_cards:publish",
            "answer_keys:read",
            "answer_keys:create",
            "answer_keys:update",
            "answer_keys:review",
            "answer_keys:publish",
            "taxonomies:read",
            "taxonomies:manage",
            "media:read",
            "media:upload",
            "cms:read",
            "cms:manage",
            "ads.read",
            "ads.create",
            "ads.update",
            "ads.publish",
            "ads.manage_placements",
            "ads.view_analytics",
            "content.read",
            "content.create",
            "content.update",
            "content.review",
            "content.approve",
            "content.publish",
            "content.archive",
            "content.restore",
            "content.manage_templates",
            "content.manage_sections",
            "content.manage_translations",
            "content.manage_seo",
        ],
    ),
    "EDITOR": (
        "Create and edit drafts and submit for review",
        [
            "dashboard:read",
            "jobs:read",
            "jobs:create",
            "jobs:update",
            "results:read",
            "results:create",
            "results:update",
            "admit_cards:read",
            "admit_cards:create",
            "admit_cards:update",
            "answer_keys:read",
            "answer_keys:create",
            "answer_keys:update",
            "taxonomies:read",
            "media:read",
            "media:upload",
            "cms:read",
            "content.read",
            "content.create",
            "content.update",
            "content.manage_translations",
            "content.manage_seo",
        ],
    ),
    "PUBLISHER": (
        "Review, approve, publish, and unpublish prepared content",
        [
            "dashboard:read",
            "jobs:read",
            "jobs:review",
            "jobs:publish",
            "results:read",
            "results:review",
            "results:publish",
            "admit_cards:read",
            "admit_cards:review",
            "admit_cards:publish",
            "answer_keys:read",
            "answer_keys:review",
            "answer_keys:publish",
            "taxonomies:read",
            "media:read",
            "audit_logs:read",
            "content.read",
            "content.review",
            "content.approve",
            "content.publish",
            "content.archive",
        ],
    ),
    "VIEWER": (
        "Read-only access to admin dashboards, content, and logs",
        [
            p
            for p in ALL_PERMISSIONS
            if p.endswith(":read") or p in {"ads.read", "ads.view_analytics", "content.read"}
        ],
    ),
}


async def ensure_default_rbac(db: AsyncSession) -> dict[str, Role]:
    """Idempotently seed canonical permissions and roles."""
    existing_perms = {p.code: p for p in (await db.execute(select(Permission))).scalars().all()}
    for code, desc in ALL_PERMISSIONS.items():
        if code not in existing_perms:
            perm = Permission(code=code, description=desc)
            db.add(perm)
            existing_perms[code] = perm
    await db.flush()

    existing_roles = {r.name: r for r in (await db.execute(select(Role))).scalars().all()}
    for role_name, (desc, perm_codes) in DEFAULT_ROLE_PERMISSIONS.items():
        role = existing_roles.get(role_name)
        if role is None:
            role = Role(name=role_name, description=desc, is_system=True)
            db.add(role)
            await db.flush()
            existing_roles[role_name] = role
            for code in perm_codes:
                db.add(RolePermission(role_id=role.id, permission_id=existing_perms[code].id))
        elif role.is_system:
            existing_rp = set(
                (
                    await db.execute(
                        select(RolePermission.permission_id).where(
                            RolePermission.role_id == role.id
                        )
                    )
                )
                .scalars()
                .all()
            )
            for code in perm_codes:
                perm_id = existing_perms[code].id
                if perm_id not in existing_rp:
                    db.add(RolePermission(role_id=role.id, permission_id=perm_id))
                    existing_rp.add(perm_id)
    await db.flush()
    return existing_roles


async def _sync_rbac_cli() -> None:
    from app.db.session import AsyncSessionFactory

    async with AsyncSessionFactory() as db:
        await ensure_default_rbac(db)
        await db.commit()
    print("RBAC permissions and system roles synchronized.")


if __name__ == "__main__":
    import asyncio

    asyncio.run(_sync_rbac_cli())
