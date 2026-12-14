import uuid
from collections.abc import AsyncGenerator

import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.core.rbac import ensure_default_rbac
from app.core.security import hash_password
from app.db.base import Base
from app.db.session import get_db_session
from app.main import create_app
from app.models.admin import AdminUser, AdminUserRole


@pytest.fixture
async def p13_client() -> AsyncGenerator[
    tuple[AsyncClient, async_sessionmaker[AsyncSession]], None
]:
    engine = create_async_engine("sqlite+aiosqlite:///:memory:", future=True)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    session_factory = async_sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)
    async with session_factory() as session:
        roles = await ensure_default_rbac(session)
        admin = AdminUser(
            id=uuid.uuid4(),
            email="p13-admin@example.com",
            full_name="P13 Super Admin",
            password_hash=hash_password("SuperSecurePass123!"),
            is_active=True,
        )
        editor = AdminUser(
            id=uuid.uuid4(),
            email="p13-editor@example.com",
            full_name="P13 Editor",
            password_hash=hash_password("EditorSecurePass123!"),
            is_active=True,
        )
        session.add_all([admin, editor])
        await session.flush()
        session.add(AdminUserRole(user_id=admin.id, role_id=roles["SUPER_ADMIN"].id))
        session.add(AdminUserRole(user_id=editor.id, role_id=roles["EDITOR"].id))
        await session.commit()

    app = create_app()

    async def override_db() -> AsyncGenerator[AsyncSession, None]:
        async with session_factory() as s:
            yield s

    app.dependency_overrides[get_db_session] = override_db
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        yield client, session_factory

    await engine.dispose()


async def _login(client: AsyncClient, email: str, password: str) -> str:
    res = await client.post(
        "/api/v1/admin/auth/login",
        json={"email": email, "password": password},
    )
    assert res.status_code == 200
    return res.cookies.get("admin_csrf_token", "")


@pytest.mark.asyncio
async def test_p13_full_lifecycle_revisions_redirects_and_seo(
    p13_client: tuple[AsyncClient, async_sessionmaker[AsyncSession]],
) -> None:
    client, _ = p13_client
    csrf = await _login(client, "p13-admin@example.com", "SuperSecurePass123!")
    headers = {"X-CSRF-Token": csrf}

    # 1. Content types and templates seeded
    ct_res = await client.get("/api/v1/content-types")
    assert ct_res.status_code == 200
    codes = {c["code"] for c in ct_res.json()["data"]}
    assert {"recruitment", "result", "admit_card", "answer_key", "admission", "syllabus"} <= codes

    # 2. Create draft from police-recruitment template with XSS payload to verify sanitization
    create_res = await client.post(
        "/api/v1/admin/content",
        headers=headers,
        json={
            "content_type_code": "recruitment",
            "template_code": "police-recruitment",
            "slug": "up-police-si-2027",
            "category_code": "POLICE",
            "application_status": "APPLICATION_OPEN",
            "total_vacancies": 4543,
            "official_source_url": "https://uppbpb.gov.in",
            "translations": [
                {
                    "language": "hi",
                    "title": "यूपी पुलिस SI भर्ती 2027",
                    "short_description": "सब इंस्पेक्टर भर्ती <script>alert(1)</script>",
                },
                {
                    "language": "en",
                    "title": "UP Police SI Recruitment 2027",
                    "short_description": "Sub Inspector Recruitment 2027",
                },
            ],
        },
    )
    assert create_res.status_code == 201
    created = create_res.json()["data"]
    entry_id = created["id"]
    assert created["publication_status"] == "DRAFT"
    assert len(created["sections"]) >= 8
    hi_tr = next(t for t in created["translations"] if t["language"] == "hi")
    assert "<script>" not in (hi_tr["short_description"] or "")

    # 3. Draft privacy: public resolve must return 404
    pub_draft = await client.get("/api/v1/content/resolve/up-police-si-2027")
    assert pub_draft.status_code == 404

    # 4. Workflow: submit-review -> approve -> publish
    assert (
        await client.post(
            f"/api/v1/admin/content/{entry_id}/submit-review", headers=headers
        )
    ).status_code == 200
    assert (
        await client.post(f"/api/v1/admin/content/{entry_id}/approve", headers=headers)
    ).status_code == 200
    pub_res = await client.post(f"/api/v1/admin/content/{entry_id}/publish", headers=headers)
    assert pub_res.status_code == 200
    assert pub_res.json()["data"]["publication_status"] == "PUBLISHED"

    # 5. Public endpoints & sitemap now include it
    resolved = await client.get("/api/v1/content/resolve/up-police-si-2027?language=en")
    assert resolved.status_code == 200
    assert resolved.json()["data"]["content"]["title"] == "UP Police SI Recruitment 2027"

    sitemap = await client.get("/api/v1/seo/sitemap-feed")
    assert sitemap.status_code == 200
    dyn_slugs = {d["slug"] for d in sitemap.json()["data"]["dynamic_content"]}
    assert "up-police-si-2027" in dyn_slugs

    # 6. Optimistic concurrency check & slug update redirect
    stale_update = await client.put(
        f"/api/v1/admin/content/{entry_id}",
        headers=headers,
        json={"expected_version": 1, "total_vacancies": 5000},
    )
    assert stale_update.status_code == 409

    cur_version = pub_res.json()["data"]["version"]
    upd_res = await client.put(
        f"/api/v1/admin/content/{entry_id}",
        headers=headers,
        json={
            "expected_version": cur_version,
            "slug": "up-police-si-bharti-2027",
            "total_vacancies": 4600,
            "change_summary": "Updated slug and vacancies",
        },
    )
    assert upd_res.status_code == 200

    old_slug_res = await client.get("/api/v1/content/resolve/up-police-si-2027")
    assert old_slug_res.status_code == 200
    assert old_slug_res.json()["data"]["resolved"] is False
    assert old_slug_res.json()["data"]["redirect_to_slug"] == "up-police-si-bharti-2027"

    # 7. Revision history and restore
    revs = await client.get(f"/api/v1/admin/content/{entry_id}/revisions")
    assert revs.status_code == 200
    assert len(revs.json()["data"]) >= 3

    restore = await client.post(
        f"/api/v1/admin/content/{entry_id}/restore-revision",
        headers=headers,
        json={"revision_number": 1, "change_summary": "Restore initial vacancy count"},
    )
    assert restore.status_code == 200
    assert restore.json()["data"]["total_vacancies"] == 4543


@pytest.mark.asyncio
async def test_p13_security_rbac_reserved_slugs_and_unsafe_urls(
    p13_client: tuple[AsyncClient, async_sessionmaker[AsyncSession]],
) -> None:
    client, _ = p13_client

    # Unauthenticated access blocked
    assert (await client.get("/api/v1/admin/content")).status_code == 401

    # Editor can create draft, cannot publish
    editor_csrf = await _login(client, "p13-editor@example.com", "EditorSecurePass123!")
    headers = {"X-CSRF-Token": editor_csrf}

    # Reserved slug rejected
    reserved = await client.post(
        "/api/v1/admin/content",
        headers=headers,
        json={
            "content_type_code": "recruitment",
            "slug": "admin",
            "translations": [{"language": "en", "title": "Reserved"}],
        },
    )
    assert reserved.status_code == 422

    # Unsafe javascript: URL in section rejected
    unsafe_sec = await client.post(
        "/api/v1/admin/content",
        headers=headers,
        json={
            "content_type_code": "result",
            "slug": "ssc-cgl-result-2027",
            "translations": [{"language": "en", "title": "SSC CGL Result 2027"}],
            "sections": [
                {
                    "section_key": "links",
                    "section_type": "important_links",
                    "title_hi": "लिंक",
                    "title_en": "Links",
                    "payload_en": {"links": [{"label": "Bad", "url": "javascript:alert(1)"}]},
                }
            ],
        },
    )
    assert unsafe_sec.status_code == 422

    # Valid creation by editor
    ok = await client.post(
        "/api/v1/admin/content",
        headers=headers,
        json={
            "content_type_code": "result",
            "slug": "ssc-cgl-result-2027",
            "translations": [{"language": "en", "title": "SSC CGL Result 2027"}],
        },
    )
    assert ok.status_code == 201
    entry_id = ok.json()["data"]["id"]

    # Editor cannot publish (403 Forbidden)
    pub_attempt = await client.post(f"/api/v1/admin/content/{entry_id}/publish", headers=headers)
    assert pub_attempt.status_code == 403
