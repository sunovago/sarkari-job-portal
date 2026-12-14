from collections.abc import AsyncGenerator

import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy import event, select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.core.rbac import ensure_default_rbac
from app.core.security import hash_password
from app.db.base import Base
from app.db.session import get_db_session
from app.main import create_app
from app.models.admin import AdminUser, AdminUserRole, AuditLog


@pytest.fixture
async def admin_client() -> AsyncGenerator[
    tuple[AsyncClient, async_sessionmaker[AsyncSession]], None
]:
    engine = create_async_engine("sqlite+aiosqlite:///:memory:")

    @event.listens_for(engine.sync_engine, "connect")
    def _enable_sqlite_fk(dbapi_conn: object, _record: object) -> None:
        cursor = dbapi_conn.cursor()  # type: ignore[attr-defined]
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    session_factory = async_sessionmaker(bind=engine, class_=AsyncSession, expire_on_commit=False)

    async with session_factory() as db:
        roles = await ensure_default_rbac(db)
        super_admin = AdminUser(
            email="super@example.gov.in",
            full_name="Portal Super Admin",
            password_hash=hash_password("SuperSecurePass#2026"),
            is_active=True,
        )
        editor = AdminUser(
            email="editor@example.gov.in",
            full_name="Editorial User",
            password_hash=hash_password("EditorSecurePass#2026"),
            is_active=True,
        )
        viewer = AdminUser(
            email="viewer@example.gov.in",
            full_name="Read Only Viewer",
            password_hash=hash_password("ViewerSecurePass#2026"),
            is_active=True,
        )
        db.add_all([super_admin, editor, viewer])
        await db.flush()
        db.add_all(
            [
                AdminUserRole(user_id=super_admin.id, role_id=roles["SUPER_ADMIN"].id),
                AdminUserRole(user_id=editor.id, role_id=roles["EDITOR"].id),
                AdminUserRole(user_id=viewer.id, role_id=roles["VIEWER"].id),
            ]
        )
        await db.commit()

    app = create_app()

    async def _override_db() -> AsyncGenerator[AsyncSession, None]:
        async with session_factory() as session:
            yield session

    app.dependency_overrides[get_db_session] = _override_db

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        yield client, session_factory

    app.dependency_overrides.clear()
    await engine.dispose()


async def _login(client: AsyncClient, email: str, password: str) -> str:
    resp = await client.post(
        "/api/v1/admin/auth/login",
        json={"email": email, "password": password},
    )
    assert resp.status_code == 200, resp.text
    body = resp.json()["data"]
    return body["csrf_token"]


@pytest.mark.asyncio
async def test_unauthenticated_admin_routes_rejected(
    admin_client: tuple[AsyncClient, async_sessionmaker[AsyncSession]],
) -> None:
    client, _ = admin_client
    for path in (
        "/api/v1/admin/auth/me",
        "/api/v1/admin/dashboard",
        "/api/v1/admin/jobs",
        "/api/v1/admin/users",
    ):
        resp = await client.get(path)
        assert resp.status_code == 401


@pytest.mark.asyncio
async def test_csrf_protection_and_session_lifecycle(
    admin_client: tuple[AsyncClient, async_sessionmaker[AsyncSession]],
) -> None:
    client, _ = admin_client
    csrf = await _login(client, "super@example.gov.in", "SuperSecurePass#2026")

    # Cookie-authenticated POST without CSRF fails with 403
    no_csrf = await client.post(
        "/api/v1/admin/organizations",
        json={"name": "Staff Selection Commission", "slug": "ssc"},
    )
    assert no_csrf.status_code == 403
    assert no_csrf.json()["error"]["code"] == "CSRF_VALIDATION_FAILED"

    # With CSRF header it succeeds
    with_csrf = await client.post(
        "/api/v1/admin/organizations",
        headers={"X-CSRF-Token": csrf},
        json={"name": "Staff Selection Commission", "slug": "ssc"},
    )
    assert with_csrf.status_code == 201

    # Refresh rotates tokens and CSRF
    refreshed = await client.post("/api/v1/admin/auth/refresh")
    assert refreshed.status_code == 200
    new_csrf = refreshed.json()["data"]["csrf_token"]
    assert new_csrf != csrf

    # Logout revokes session
    logout = await client.post(
        "/api/v1/admin/auth/logout",
        headers={"X-CSRF-Token": new_csrf},
    )
    assert logout.status_code == 200
    me_after = await client.get("/api/v1/admin/auth/me")
    assert me_after.status_code == 401


@pytest.mark.asyncio
async def test_failed_login_lockout(
    admin_client: tuple[AsyncClient, async_sessionmaker[AsyncSession]],
) -> None:
    client, _ = admin_client
    for _ in range(5):
        resp = await client.post(
            "/api/v1/admin/auth/login",
            json={"email": "viewer@example.gov.in", "password": "WrongPassword123"},
        )
        assert resp.status_code == 401

    locked = await client.post(
        "/api/v1/admin/auth/login",
        json={"email": "viewer@example.gov.in", "password": "ViewerSecurePass#2026"},
    )
    assert locked.status_code == 423
    assert locked.json()["error"]["code"] == "ACCOUNT_LOCKED"


@pytest.mark.asyncio
async def test_rbac_and_job_workflow_and_public_visibility(
    admin_client: tuple[AsyncClient, async_sessionmaker[AsyncSession]],
) -> None:
    client, _ = admin_client

    # Viewer cannot create job
    viewer_csrf = await _login(client, "viewer@example.gov.in", "ViewerSecurePass#2026")
    forbidden_create = await client.post(
        "/api/v1/admin/jobs",
        headers={"X-CSRF-Token": viewer_csrf},
        json={
            "slug": "ssc-cgl-2026",
            "category_code": "SSC",
            "translations": [{"language": "en", "title": "SSC CGL 2026"}],
        },
    )
    assert forbidden_create.status_code == 403

    # Editor creates draft and submits for review, but cannot publish
    editor_csrf = await _login(client, "editor@example.gov.in", "EditorSecurePass#2026")
    created = await client.post(
        "/api/v1/admin/jobs",
        headers={"X-CSRF-Token": editor_csrf},
        json={
            "slug": "ssc-cgl-2026",
            "category_code": "SSC",
            "job_status": "APPLICATION_OPEN",
            "total_vacancies": 1500,
            "translations": [
                {"language": "hi", "title": "एसएससी सीजीएल 2026"},
                {"language": "en", "title": "SSC CGL 2026 Recruitment"},
            ],
        },
    )
    assert created.status_code == 201
    job_id = created.json()["data"]["id"]
    assert created.json()["data"]["publication_status"] == "DRAFT"

    # Draft must NOT appear in public API
    public_before = await client.get("/api/v1/jobs")
    assert public_before.status_code == 200
    assert public_before.json()["data"] == []

    # Invalid direct DRAFT -> PUBLISH fails even for super admin
    super_csrf = await _login(client, "super@example.gov.in", "SuperSecurePass#2026")
    bad_transition = await client.post(
        f"/api/v1/admin/jobs/{job_id}/workflow",
        headers={"X-CSRF-Token": super_csrf},
        json={"action": "publish"},
    )
    assert bad_transition.status_code == 409

    # Valid sequence: submit_review -> approve -> publish
    editor_csrf = await _login(client, "editor@example.gov.in", "EditorSecurePass#2026")
    submitted = await client.post(
        f"/api/v1/admin/jobs/{job_id}/workflow",
        headers={"X-CSRF-Token": editor_csrf},
        json={"action": "submit_review"},
    )
    assert submitted.status_code == 200
    assert submitted.json()["data"]["publication_status"] == "IN_REVIEW"

    # Editor cannot approve
    editor_approve = await client.post(
        f"/api/v1/admin/jobs/{job_id}/workflow",
        headers={"X-CSRF-Token": editor_csrf},
        json={"action": "approve"},
    )
    assert editor_approve.status_code == 403

    super_csrf = await _login(client, "super@example.gov.in", "SuperSecurePass#2026")
    approved = await client.post(
        f"/api/v1/admin/jobs/{job_id}/workflow",
        headers={"X-CSRF-Token": super_csrf},
        json={"action": "approve"},
    )
    assert approved.status_code == 200
    assert approved.json()["data"]["publication_status"] == "APPROVED"

    published = await client.post(
        f"/api/v1/admin/jobs/{job_id}/workflow",
        headers={"X-CSRF-Token": super_csrf},
        json={"action": "publish"},
    )
    assert published.status_code == 200
    assert published.json()["data"]["publication_status"] == "PUBLISHED"

    # Now appears in public API
    public_after = await client.get("/api/v1/jobs")
    assert public_after.status_code == 200
    assert len(public_after.json()["data"]) == 1

    # Soft delete hides from public API; restore brings back
    deleted = await client.delete(
        f"/api/v1/admin/jobs/{job_id}",
        headers={"X-CSRF-Token": super_csrf},
    )
    assert deleted.status_code == 200
    public_deleted = await client.get("/api/v1/jobs")
    assert public_deleted.json()["data"] == []

    restored = await client.post(
        f"/api/v1/admin/jobs/{job_id}/restore",
        headers={"X-CSRF-Token": super_csrf},
    )
    assert restored.status_code == 200
    assert restored.json()["data"]["deleted_at"] is None


@pytest.mark.asyncio
async def test_media_magic_bytes_and_reference_protection(
    admin_client: tuple[AsyncClient, async_sessionmaker[AsyncSession]],
) -> None:
    client, _ = admin_client
    csrf = await _login(client, "super@example.gov.in", "SuperSecurePass#2026")

    # Fake PDF rejected by magic-byte check
    bad_upload = await client.post(
        "/api/v1/admin/media/upload",
        headers={"X-CSRF-Token": csrf},
        files={"file": ("fake.pdf", b"not-a-real-pdf", "application/pdf")},
        data={"is_private": "true"},
    )
    assert bad_upload.status_code == 400

    # Valid PNG accepted
    png_bytes = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR"
    good_upload = await client.post(
        "/api/v1/admin/media/upload",
        headers={"X-CSRF-Token": csrf},
        files={"file": ("logo.png", png_bytes, "image/png")},
        data={"is_private": "false"},
    )
    assert good_upload.status_code == 201
    media_id = good_upload.json()["data"]["id"]

    # Reference media in Organization
    org = await client.post(
        "/api/v1/admin/organizations",
        headers={"X-CSRF-Token": csrf},
        json={"name": "UPSC", "slug": "upsc", "logo_media_id": media_id},
    )
    assert org.status_code == 201

    # Deleting referenced media fails with 409
    del_in_use = await client.delete(
        f"/api/v1/admin/media/{media_id}",
        headers={"X-CSRF-Token": csrf},
    )
    assert del_in_use.status_code == 409
    assert del_in_use.json()["error"]["code"] == "MEDIA_IN_USE"


@pytest.mark.asyncio
async def test_last_super_admin_protection_and_cms_and_audit(
    admin_client: tuple[AsyncClient, async_sessionmaker[AsyncSession]],
) -> None:
    client, session_factory = admin_client
    csrf = await _login(client, "super@example.gov.in", "SuperSecurePass#2026")

    users_resp = await client.get("/api/v1/admin/users")
    assert users_resp.status_code == 200
    super_user = next(u for u in users_resp.json()["data"] if u["email"] == "super@example.gov.in")

    # Cannot deactivate last active SUPER_ADMIN
    deactivate_resp = await client.patch(
        f"/api/v1/admin/users/{super_user['id']}",
        headers={"X-CSRF-Token": csrf},
        json={"is_active": False},
    )
    assert deactivate_resp.status_code == 409
    assert deactivate_resp.json()["error"]["code"] == "LAST_SUPER_ADMIN_PROTECTED"

    # CMS Page, Menu, SEO, Settings, Dashboard
    page = await client.post(
        "/api/v1/admin/pages",
        headers={"X-CSRF-Token": csrf},
        json={
            "slug": "about-us",
            "title_hi": "हमारे बारे में",
            "title_en": "About Us",
            "publication_status": "PUBLISHED",
        },
    )
    assert page.status_code == 201

    menu = await client.put(
        "/api/v1/admin/menus/header_main",
        headers={"X-CSRF-Token": csrf},
        json={
            "code": "header_main",
            "name": "Header Navigation",
            "items": [
                {"label_hi": "नवीनतम नौकरियाँ", "label_en": "Latest Jobs", "href": "/latest-jobs"}
            ],
        },
    )
    assert menu.status_code == 200

    seo = await client.post(
        "/api/v1/admin/seo",
        headers={"X-CSRF-Token": csrf},
        json={"route_pattern": "/latest-jobs", "title_en": "Latest Government Jobs"},
    )
    assert seo.status_code == 201

    setting = await client.put(
        "/api/v1/admin/settings/maintenance_mode",
        headers={"X-CSRF-Token": csrf},
        json={"key": "maintenance_mode", "value_json": {"enabled": False}, "is_public": True},
    )
    assert setting.status_code == 200

    dashboard = await client.get("/api/v1/admin/dashboard")
    assert dashboard.status_code == 200
    assert dashboard.json()["data"]["pages_total"] == 1
    assert dashboard.json()["data"]["users_total"] == 3

    async with session_factory() as db:
        logs = (await db.execute(select(AuditLog))).scalars().all()
        assert len(logs) >= 5
