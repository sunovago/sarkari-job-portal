from collections.abc import AsyncGenerator
from datetime import UTC, datetime

import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy import event
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.db.base import Base
from app.db.session import get_db_session
from app.main import create_app
from app.models.admin import CmsPage, SeoSetting
from app.models.examination import AdmitCard, AnswerKey, Result
from app.models.job import Job, JobTranslation
from app.models.taxonomy import Category, CategoryTranslation


@pytest.fixture
async def seo_client() -> AsyncGenerator[AsyncClient, None]:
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
        pub_job = Job(
            slug="published-ssc-job",
            category_code="SSC",
            publication_status="PUBLISHED",
            published_at=datetime.now(UTC),
            translations=[
                JobTranslation(language="hi", title="एसएससी नौकरी"),
                JobTranslation(language="en", title="SSC Job"),
            ],
        )
        draft_job = Job(
            slug="draft-secret-job",
            category_code="SSC",
            publication_status="DRAFT",
            translations=[JobTranslation(language="en", title="Draft Job")],
        )
        archived_job = Job(
            slug="archived-job",
            category_code="SSC",
            publication_status="ARCHIVED",
            translations=[JobTranslation(language="en", title="Archived Job")],
        )
        deleted_job = Job(
            slug="deleted-job",
            category_code="SSC",
            publication_status="PUBLISHED",
            deleted_at=datetime.now(UTC),
            translations=[JobTranslation(language="en", title="Deleted Job")],
        )
        pub_result = Result(
            slug="ssc-result-2026",
            examination_name="SSC CGL",
            result_type="FINAL_RESULT",
            publication_status="PUBLISHED",
        )
        draft_ac = AdmitCard(
            slug="draft-ac",
            examination_name="Draft AC",
            publication_status="DRAFT",
        )
        pub_ak = AnswerKey(
            slug="pub-ak-2026",
            examination_name="Pub AK",
            answer_key_type="PROVISIONAL",
            publication_status="PUBLISHED",
        )
        cat = Category(
            slug="graduate",
            category_type="QUALIFICATION",
            is_active=True,
            translations=[CategoryTranslation(language="en", name="Graduate")],
        )
        pub_page = CmsPage(
            slug="privacy-policy",
            title_hi="गोपनीयता नीति",
            title_en="Privacy Policy",
            publication_status="PUBLISHED",
        )
        draft_page = CmsPage(
            slug="internal-draft-page",
            title_hi="ड्राफ्ट",
            title_en="Internal Draft",
            publication_status="DRAFT",
        )
        seo_rule = SeoSetting(
            route_pattern="/jobs",
            title_hi="सभी सरकारी नौकरियाँ",
            title_en="All Government Jobs",
            noindex=False,
        )
        noindex_rule = SeoSetting(
            route_pattern="/hi/private-promo",
            noindex=True,
        )
        db.add_all(
            [
                pub_job,
                draft_job,
                archived_job,
                deleted_job,
                pub_result,
                draft_ac,
                pub_ak,
                cat,
                pub_page,
                draft_page,
                seo_rule,
                noindex_rule,
            ]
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


@pytest.mark.asyncio
async def test_sitemap_feed_excludes_drafts_archived_and_deleted(
    seo_client: AsyncClient,
) -> None:
    resp = await seo_client.get("/api/v1/seo/sitemap-feed")
    assert resp.status_code == 200
    data = resp.json()["data"]

    job_slugs = [j["slug"] for j in data["jobs"]]
    assert job_slugs == ["published-ssc-job"]
    assert [r["slug"] for r in data["results"]] == ["ssc-result-2026"]
    assert data["admit_cards"] == []
    assert [a["slug"] for a in data["answer_keys"]] == ["pub-ak-2026"]
    assert [c["slug"] for c in data["categories"]] == ["graduate"]
    assert [p["slug"] for p in data["pages"]] == ["privacy-policy"]
    assert "/hi/private-promo" in data["noindex_routes"]


@pytest.mark.asyncio
async def test_seo_resolve_endpoint_returns_override(seo_client: AsyncClient) -> None:
    resp = await seo_client.get("/api/v1/seo/resolve", params={"route_pattern": "/jobs"})
    assert resp.status_code == 200
    assert resp.json()["data"]["title_en"] == "All Government Jobs"

    missing = await seo_client.get("/api/v1/seo/resolve", params={"route_pattern": "/unknown"})
    assert missing.status_code == 200
    assert missing.json()["data"] is None
