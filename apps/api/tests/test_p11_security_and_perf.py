import asyncio
import shutil
import statistics
import time
from collections.abc import AsyncGenerator
from datetime import UTC, datetime
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from httpx import ASGITransport, AsyncClient
from sqlalchemy import event, select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.core.config import get_settings
from app.core.rbac import ensure_default_rbac
from app.core.security import hash_password
from app.db.base import Base
from app.db.session import get_db_session
from app.main import create_app
from app.models.admin import AdminUser, AdminUserRole
from app.models.job import Job, JobTranslation
from app.models.taxonomy import Organization
from app.services.ad_service import sanitize_ad_html


@pytest.fixture
async def sec_client(monkeypatch: pytest.MonkeyPatch) -> AsyncGenerator[AsyncClient, None]:
    monkeypatch.setenv("APP_ENV", "test")
    get_settings.cache_clear()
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
        admin = AdminUser(
            email="sec-admin@example.gov.in",
            full_name="Security Admin",
            password_hash=hash_password("SecAdminPass#2026"),
            is_active=True,
        )
        db.add(admin)
        await db.flush()
        db.add(AdminUserRole(user_id=admin.id, role_id=roles["SUPER_ADMIN"].id))
        db.add(
            Job(
                slug="sec-test-job",
                category_code="SSC",
                publication_status="PUBLISHED",
                published_at=datetime.now(UTC),
                translations=[JobTranslation(language="en", title="Security Test Job")],
            )
        )
        await db.commit()

    app = create_app()

    async def _override_db() -> AsyncGenerator[AsyncSession, None]:
        async with session_factory() as session:
            yield session

    app.dependency_overrides[get_db_session] = _override_db
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        yield client
    app.dependency_overrides.clear()
    await engine.dispose()
    get_settings.cache_clear()


def test_html_sanitizer_blocks_unquoted_events_and_svg_and_style() -> None:
    payload = (
        '<img src=x onerror=alert(1) style="width:expression(alert(1))">'
        "<svg onload=alert(2)><script>evil()</script></svg>"
        '<a href="javascript:alert(3)">click</a>'
    )
    cleaned = sanitize_ad_html(payload) or ""
    assert "onerror" not in cleaned.lower()
    assert "onload" not in cleaned.lower()
    assert "<svg" not in cleaned.lower()
    assert "<script" not in cleaned.lower()
    assert "style=" not in cleaned.lower()
    assert "javascript:" not in cleaned.lower()


@pytest.mark.asyncio
async def test_security_headers_cache_control_and_sqli_safety(sec_client: AsyncClient) -> None:
    pub_resp = await sec_client.get(
        "/api/v1/jobs",
        params={"q": "' OR 1=1 --; DROP TABLE jobs;"},
    )
    assert pub_resp.status_code == 200
    assert pub_resp.headers["X-Content-Type-Options"] == "nosniff"
    assert pub_resp.headers["X-Frame-Options"] == "DENY"
    assert "public, max-age=30" in pub_resp.headers.get("Cache-Control", "")

    ads_resp = await sec_client.get("/api/v1/ads/serve")
    assert ads_resp.status_code == 200
    assert "public, max-age=30" not in ads_resp.headers.get("Cache-Control", "")

    login = await sec_client.post(
        "/api/v1/admin/auth/login",
        json={"email": "sec-admin@example.gov.in", "password": "SecAdminPass#2026"},
    )
    assert login.status_code == 200
    assert login.headers.get("Cache-Control") == "no-store"
    csrf = login.json()["data"]["csrf_token"]

    # Sensitive fields must never appear in user list
    users_resp = await sec_client.get("/api/v1/admin/users")
    assert users_resp.status_code == 200
    assert users_resp.headers.get("Cache-Control") == "no-store"
    assert "password_hash" not in users_resp.text

    # Unsafe URL rejected in AdminJobUpsert and AdminMenuUpsert
    bad_job = await sec_client.post(
        "/api/v1/admin/jobs",
        headers={"X-CSRF-Token": csrf},
        json={
            "slug": "xss-job",
            "category_code": "SSC",
            "apply_online_url": "javascript:alert(1)",
            "translations": [{"language": "en", "title": "XSS Job"}],
        },
    )
    assert bad_job.status_code == 422

    bad_menu = await sec_client.put(
        "/api/v1/admin/menus/header_main",
        headers={"X-CSRF-Token": csrf},
        json={
            "code": "header_main",
            "name": "Header",
            "items": [{"label_hi": "a", "label_en": "a", "href": "//evil.example/phish"}],
        },
    )
    assert bad_menu.status_code == 422


@pytest.mark.asyncio
async def test_controlled_concurrency_latency(sec_client: AsyncClient) -> None:
    async def _hit() -> tuple[int, float]:
        t0 = time.perf_counter()
        res = await sec_client.get("/api/v1/jobs")
        return res.status_code, (time.perf_counter() - t0) * 1000.0

    results = await asyncio.gather(*[_hit() for _ in range(30)])
    statuses = [s for s, _ in results]
    latencies = sorted(lat for _, lat in results)
    assert all(s == 200 for s in statuses)
    p95 = latencies[int(0.95 * len(latencies)) - 1]
    avg = statistics.mean(latencies)
    assert avg >= 0.0
    assert p95 < 2000.0


@pytest.mark.asyncio
async def test_backup_and_restore_roundtrip(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    primary_db = tmp_path / "primary.db"
    backup_db = tmp_path / "backup.db"
    restored_db = tmp_path / "restored.db"

    monkeypatch.setenv("DATABASE_URL", f"sqlite+aiosqlite:///{primary_db.as_posix()}")
    alembic_cfg = Config(str(Path(__file__).resolve().parents[1] / "alembic.ini"))
    await asyncio.to_thread(command.upgrade, alembic_cfg, "head")

    engine = create_async_engine(f"sqlite+aiosqlite:///{primary_db.as_posix()}")
    session_factory = async_sessionmaker(bind=engine, class_=AsyncSession, expire_on_commit=False)
    async with session_factory() as db:
        org = Organization(name="Staff Selection Commission", slug="ssc")
        job = Job(
            slug="backup-verify-job",
            category_code="SSC",
            publication_status="PUBLISHED",
            translations=[JobTranslation(language="en", title="Backup Verify Job")],
        )
        db.add_all([org, job])
        await db.commit()
    await engine.dispose()

    # Backup and restore into clean destination
    shutil.copy2(primary_db, backup_db)
    primary_db.unlink()
    shutil.copy2(backup_db, restored_db)

    restored_engine = create_async_engine(f"sqlite+aiosqlite:///{restored_db.as_posix()}")
    restored_factory = async_sessionmaker(bind=restored_engine, class_=AsyncSession)
    async with restored_factory() as db:
        restored_job = (
            await db.execute(select(Job).where(Job.slug == "backup-verify-job"))
        ).scalar_one_or_none()
        restored_org = (
            await db.execute(select(Organization).where(Organization.slug == "ssc"))
        ).scalar_one_or_none()
        assert restored_job is not None
        assert restored_org is not None
    await restored_engine.dispose()
