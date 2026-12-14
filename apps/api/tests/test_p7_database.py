import uuid
from collections.abc import AsyncGenerator
from datetime import UTC, datetime
from decimal import Decimal
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from httpx import ASGITransport, AsyncClient
from sqlalchemy import event
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.db.base import Base
from app.db.seed_reference import seed_reference_categories
from app.db.session import get_db_session
from app.main import create_app
from app.models.examination import AdmitCard, AnswerKey, Result, ResultCutoff
from app.models.job import Job, JobFee, JobTranslation
from app.models.taxonomy import Category, CategoryTranslation, Organization
from app.repositories.sqlalchemy.admit_card_repository import SqlAlchemyAdmitCardRepository
from app.repositories.sqlalchemy.answer_key_repository import SqlAlchemyAnswerKeyRepository
from app.repositories.sqlalchemy.category_repository import SqlAlchemyCategoryRepository
from app.repositories.sqlalchemy.job_repository import SqlAlchemyJobRepository
from app.repositories.sqlalchemy.result_repository import SqlAlchemyResultRepository
from app.repositories.sqlalchemy.search_repository import SqlAlchemySearchRepository
from app.schemas.admit_card import AdmitCardListParams
from app.schemas.answer_key import AnswerKeyListParams
from app.schemas.job import JobListParams
from app.schemas.result import ResultListParams
from app.schemas.search import GlobalSearchParams


@pytest.fixture
async def db_session() -> AsyncGenerator[AsyncSession, None]:
    engine = create_async_engine("sqlite+aiosqlite:///:memory:")

    @event.listens_for(engine.sync_engine, "connect")
    def _enable_sqlite_fk(dbapi_conn: object, _record: object) -> None:
        cursor = dbapi_conn.cursor()  # type: ignore[attr-defined]
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    session_factory = async_sessionmaker(bind=engine, class_=AsyncSession, expire_on_commit=False)
    async with session_factory() as session:
        yield session

    await engine.dispose()


def test_alembic_upgrade_and_downgrade_on_fresh_database(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    db_file = tmp_path / "alembic_test.db"
    monkeypatch.setenv("DATABASE_URL", f"sqlite+aiosqlite:///{db_file.as_posix()}")

    from app.core.config import get_settings

    get_settings.cache_clear()
    try:
        alembic_cfg = Config("alembic.ini")
        command.upgrade(alembic_cfg, "head")
        command.downgrade(alembic_cfg, "base")
        command.upgrade(alembic_cfg, "head")
    finally:
        get_settings.cache_clear()


@pytest.mark.asyncio
async def test_constraints_and_translation_uniqueness(db_session: AsyncSession) -> None:
    org1 = Organization(name="Org One", slug="org-one")
    org2 = Organization(name="Org Duplicate", slug="org-one")
    db_session.add(org1)
    await db_session.flush()

    db_session.add(org2)
    with pytest.raises(IntegrityError):
        await db_session.flush()
    await db_session.rollback()

    cat = Category(category_type="EXAMINATION", slug="ssc-test")
    db_session.add(cat)
    await db_session.flush()

    db_session.add(CategoryTranslation(category_id=cat.id, language="hi", name="SSC"))
    await db_session.flush()
    db_session.add(CategoryTranslation(category_id=cat.id, language="hi", name="SSC Duplicate"))
    with pytest.raises(IntegrityError):
        await db_session.flush()
    await db_session.rollback()

    orphan_fee = JobFee(
        job_id=uuid.uuid4(),
        category_name="General",
        amount=Decimal("100.00"),
        currency="INR",
    )
    db_session.add(orphan_fee)
    with pytest.raises(IntegrityError):
        await db_session.flush()
    await db_session.rollback()


@pytest.mark.asyncio
async def test_job_repository_published_only_pagination_and_localization(
    db_session: AsyncSession,
) -> None:
    now = datetime.now(UTC)
    published_job = Job(
        slug="pub-job-1",
        category_code="SSC",
        job_status="APPLICATION_OPEN",
        publication_status="PUBLISHED",
        published_at=now,
        translations=[
            JobTranslation(language="hi", title="प्रकाशित भर्ती 1"),
            JobTranslation(language="en", title="Published Job 1"),
        ],
    )
    draft_job = Job(
        slug="draft-job-1",
        category_code="SSC",
        job_status="UPCOMING",
        publication_status="DRAFT",
        translations=[JobTranslation(language="en", title="Draft Job")],
    )
    deleted_job = Job(
        slug="deleted-job-1",
        category_code="SSC",
        job_status="ARCHIVED",
        publication_status="PUBLISHED",
        deleted_at=now,
        translations=[JobTranslation(language="en", title="Deleted Job")],
    )
    db_session.add_all([published_job, draft_job, deleted_job])
    await db_session.commit()

    repo = SqlAlchemyJobRepository(db_session)
    items, total = await repo.list_published(JobListParams(language="hi"))
    assert total == 1
    assert len(items) == 1
    assert items[0].slug == "pub-job-1"
    assert items[0].title == "प्रकाशित भर्ती 1"

    en_detail = await repo.get_published_by_slug("pub-job-1", language="en")
    assert en_detail is not None
    assert en_detail.title == "Published Job 1"

    assert await repo.get_published_by_slug("draft-job-1") is None
    assert await repo.get_published_by_slug("deleted-job-1") is None


@pytest.mark.asyncio
async def test_result_admit_card_answer_key_and_search_repositories(
    db_session: AsyncSession,
) -> None:
    now = datetime.now(UTC)
    res = Result(
        slug="res-2026",
        category_code="SSC",
        examination_name="Test Exam 2026",
        examination_year=2026,
        result_type="FINAL_RESULT",
        result_status="DECLARED",
        publication_status="PUBLISHED",
        published_at=now,
        cutoffs=[ResultCutoff(category_name="General", cutoff_value=Decimal("150.25"))],
    )
    ac = AdmitCard(
        slug="ac-2026",
        category_code="RAILWAY",
        examination_name="Railway Test 2026",
        examination_year=2026,
        admit_card_status="RELEASED",
        publication_status="PUBLISHED",
        published_at=now,
    )
    ak = AnswerKey(
        slug="ak-2026",
        category_code="UPSC",
        examination_name="UPSC Test 2026",
        examination_year=2026,
        answer_key_type="PROVISIONAL",
        answer_key_status="PROVISIONAL_RELEASED",
        publication_status="PUBLISHED",
        published_at=now,
    )
    db_session.add_all([res, ac, ak])
    await db_session.commit()

    r_items, r_total = await SqlAlchemyResultRepository(db_session).list_published(
        ResultListParams()
    )
    assert r_total == 1
    assert r_items[0].slug == "res-2026"

    ac_items, ac_total = await SqlAlchemyAdmitCardRepository(db_session).list_published(
        AdmitCardListParams()
    )
    assert ac_total == 1
    assert ac_items[0].slug == "ac-2026"

    ak_items, ak_total = await SqlAlchemyAnswerKeyRepository(db_session).list_published(
        AnswerKeyListParams()
    )
    assert ak_total == 1
    assert ak_items[0].slug == "ak-2026"

    search_res, search_total = await SqlAlchemySearchRepository(db_session).search(
        GlobalSearchParams(q="2026", type="all")
    )
    assert search_total == 3
    assert len(search_res.results) == 1
    assert len(search_res.admit_cards) == 1
    assert len(search_res.answer_keys) == 1


@pytest.mark.asyncio
async def test_idempotent_reference_seeder_and_fastapi_integration(
    db_session: AsyncSession,
) -> None:
    first_count = await seed_reference_categories(db_session)
    second_count = await seed_reference_categories(db_session)
    await db_session.commit()

    assert first_count > 0
    assert second_count == 0

    cats = await SqlAlchemyCategoryRepository(db_session).list_active_categories()
    assert len(cats) == first_count

    app = create_app()

    async def _override_session() -> AsyncGenerator[AsyncSession, None]:
        yield db_session

    app.dependency_overrides[get_db_session] = _override_session
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        jobs_resp = await client.get("/api/v1/jobs")
        assert jobs_resp.status_code == 200
        assert jobs_resp.json()["data"] == []

        cats_resp = await client.get("/api/v1/categories")
        assert cats_resp.status_code == 200
        assert len(cats_resp.json()["data"]) == first_count
