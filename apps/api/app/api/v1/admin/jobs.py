from datetime import UTC, datetime
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.admin_auth import AdminAuthContext, require_permission
from app.core.exceptions import AppException, NotFoundException
from app.db.session import get_db_session
from app.models.job import Job, JobDocument, JobFee, JobTranslation, JobVacancy
from app.schemas.admin import AdminJobItem, AdminJobUpsert, WorkflowTransitionRequest
from app.schemas.common import ApiResponse, PaginationMeta
from app.services.audit_service import record_audit_log
from app.services.workflow import WORKFLOW_ACTION_PERMISSION, validate_workflow_transition

router = APIRouter(prefix="/jobs", tags=["Admin Jobs"])


def _check_workflow_permission(ctx: AdminAuthContext, prefix: str, action: str) -> None:
    suffix = WORKFLOW_ACTION_PERMISSION[action]
    needed = f"{prefix}:{suffix}"
    if "SUPER_ADMIN" not in ctx.roles and needed not in ctx.permissions:
        raise AppException(
            message=f"Permission '{needed}' is required for workflow action '{action}'",
            code="FORBIDDEN",
            status_code=403,
        )


async def _reload_job(db: AsyncSession, job_id: UUID) -> Job:
    stmt = (
        select(Job)
        .options(
            selectinload(Job.translations),
            selectinload(Job.fees),
            selectinload(Job.vacancies),
            selectinload(Job.documents),
        )
        .where(Job.id == job_id)
    )
    return (await db.execute(stmt)).scalar_one()


def _apply_job_children(job: Job, payload: AdminJobUpsert) -> None:
    job.translations = [
        JobTranslation(
            language=t.language,
            title=t.title,
            short_description=t.short_description,
            detailed_description=t.detailed_description,
            eligibility=t.eligibility,
            selection_process=t.selection_process,
            exam_pattern=t.exam_pattern,
            syllabus=t.syllabus,
            important_instructions=t.important_instructions,
            seo_title=t.seo_title,
            seo_description=t.seo_description,
        )
        for t in payload.translations
    ]
    job.fees = [
        JobFee(
            category_name=f.category_name,
            amount=f.amount,
            currency=f.currency,
            is_waived=f.is_waived,
            payment_notes=f.payment_notes,
        )
        for f in payload.fees
    ]
    job.vacancies = [
        JobVacancy(
            post_name=v.post_name,
            category_name=v.category_name,
            state=v.state,
            vacancy_count=v.vacancy_count,
        )
        for v in payload.vacancies
    ]
    job.documents = [
        JobDocument(
            document_type=d.document_type,
            title=d.title,
            storage_key=d.storage_key,
            external_url=d.external_url,
            language=d.language,
        )
        for d in payload.documents
    ]


@router.get("", response_model=ApiResponse[list[AdminJobItem]])
async def list_admin_jobs(
    _ctx: Annotated[AdminAuthContext, require_permission("jobs:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    publication_status: str | None = Query(default=None),
    include_deleted: bool = Query(default=False),
) -> ApiResponse[list[AdminJobItem]]:
    stmt = select(Job)
    count_stmt = select(func.count(Job.id))
    if not include_deleted:
        stmt = stmt.where(Job.deleted_at.is_(None))
        count_stmt = count_stmt.where(Job.deleted_at.is_(None))
    if publication_status:
        stmt = stmt.where(Job.publication_status == publication_status)
        count_stmt = count_stmt.where(Job.publication_status == publication_status)

    total = int((await db.execute(count_stmt)).scalar_one() or 0)
    rows = (
        (
            await db.execute(
                stmt.order_by(Job.updated_at.desc()).offset((page - 1) * page_size).limit(page_size)
            )
        )
        .scalars()
        .all()
    )

    return ApiResponse(
        data=[AdminJobItem.model_validate(j) for j in rows],
        meta=PaginationMeta.build(page=page, limit=page_size, total=total),
    )


@router.post("", response_model=ApiResponse[AdminJobItem], status_code=201)
async def create_admin_job(
    payload: AdminJobUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("jobs:create")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminJobItem]:
    existing = (await db.execute(select(Job).where(Job.slug == payload.slug))).scalar_one_or_none()
    if existing is not None:
        raise AppException(f"Job slug '{payload.slug}' already exists", "CONFLICT", 409)

    job = Job(
        slug=payload.slug,
        organization_id=payload.organization_id,
        department_id=payload.department_id,
        recruitment_board_id=payload.recruitment_board_id,
        category_id=payload.category_id,
        category_code=payload.category_code,
        job_status=payload.job_status,
        total_vacancies=payload.total_vacancies,
        employment_type=payload.employment_type,
        qualification=payload.qualification,
        state=payload.state,
        application_start_date=payload.application_start_date,
        application_end_date=payload.application_end_date,
        notification_date=payload.notification_date,
        examination_date=payload.examination_date,
        minimum_age=payload.minimum_age,
        maximum_age=payload.maximum_age,
        official_notification_url=payload.official_notification_url,
        official_website_url=payload.official_website_url,
        apply_online_url=payload.apply_online_url,
        publication_status="DRAFT",
    )
    _apply_job_children(job, payload)
    db.add(job)
    await db.flush()

    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="JOB_CREATED",
        entity_type="job",
        entity_id=str(job.id),
        summary=f"Created job draft '{job.slug}'",
        after_data={"slug": job.slug, "publication_status": job.publication_status},
        request=request,
    )
    await db.commit()
    loaded = await _reload_job(db, job.id)
    return ApiResponse(data=AdminJobItem.model_validate(loaded))


@router.get("/{job_id}", response_model=ApiResponse[AdminJobItem])
async def get_admin_job(
    job_id: UUID,
    _ctx: Annotated[AdminAuthContext, require_permission("jobs:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminJobItem]:
    job = (await db.execute(select(Job).where(Job.id == job_id))).scalar_one_or_none()
    if job is None:
        raise NotFoundException("Job", str(job_id))
    return ApiResponse(data=AdminJobItem.model_validate(job))


@router.put("/{job_id}", response_model=ApiResponse[AdminJobItem])
async def update_admin_job(
    job_id: UUID,
    payload: AdminJobUpsert,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("jobs:update")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminJobItem]:
    job = (await db.execute(select(Job).where(Job.id == job_id))).scalar_one_or_none()
    if job is None:
        raise NotFoundException("Job", str(job_id))

    if payload.slug != job.slug:
        conflict = (
            await db.execute(select(Job).where(Job.slug == payload.slug, Job.id != job_id))
        ).scalar_one_or_none()
        if conflict is not None:
            raise AppException(f"Job slug '{payload.slug}' already exists", "CONFLICT", 409)

    before = {
        "slug": job.slug,
        "job_status": job.job_status,
        "publication_status": job.publication_status,
    }
    for field in (
        "slug",
        "organization_id",
        "department_id",
        "recruitment_board_id",
        "category_id",
        "category_code",
        "job_status",
        "total_vacancies",
        "employment_type",
        "qualification",
        "state",
        "application_start_date",
        "application_end_date",
        "notification_date",
        "examination_date",
        "minimum_age",
        "maximum_age",
        "official_notification_url",
        "official_website_url",
        "apply_online_url",
    ):
        setattr(job, field, getattr(payload, field))

    _apply_job_children(job, payload)
    await db.flush()

    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="JOB_UPDATED",
        entity_type="job",
        entity_id=str(job.id),
        summary=f"Updated job '{job.slug}'",
        before_data=before,
        after_data={"slug": job.slug, "job_status": job.job_status},
        request=request,
    )
    await db.commit()
    loaded = await _reload_job(db, job.id)
    return ApiResponse(data=AdminJobItem.model_validate(loaded))


@router.post("/{job_id}/workflow", response_model=ApiResponse[AdminJobItem])
async def transition_admin_job_workflow(
    job_id: UUID,
    payload: WorkflowTransitionRequest,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("jobs:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminJobItem]:
    _check_workflow_permission(ctx, "jobs", payload.action)

    job = (await db.execute(select(Job).where(Job.id == job_id))).scalar_one_or_none()
    if job is None:
        raise NotFoundException("Job", str(job_id))
    if job.deleted_at is not None:
        raise AppException("Cannot transition workflow for a deleted job", "JOB_DELETED", 409)

    previous_status = job.publication_status
    next_status = validate_workflow_transition(previous_status, payload.action)
    job.publication_status = next_status
    if next_status == "PUBLISHED" and job.published_at is None:
        job.published_at = datetime.now(UTC)

    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action=f"JOB_WORKFLOW_{payload.action.upper()}",
        entity_type="job",
        entity_id=str(job.id),
        summary=payload.note or f"Job '{job.slug}' transitioned {previous_status} -> {next_status}",
        before_data={"publication_status": previous_status},
        after_data={"publication_status": next_status},
        request=request,
    )
    await db.commit()
    loaded = await _reload_job(db, job.id)
    return ApiResponse(data=AdminJobItem.model_validate(loaded))


@router.delete("/{job_id}", response_model=ApiResponse[dict[str, bool]])
async def soft_delete_admin_job(
    job_id: UUID,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("jobs:delete")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[dict[str, bool]]:
    job = (await db.execute(select(Job).where(Job.id == job_id))).scalar_one_or_none()
    if job is None:
        raise NotFoundException("Job", str(job_id))

    if job.deleted_at is None:
        job.deleted_at = datetime.now(UTC)
        if job.publication_status == "PUBLISHED":
            job.publication_status = "UNPUBLISHED"
        await record_audit_log(
            db,
            actor_user_id=ctx.user.id,
            actor_email=ctx.user.email,
            action="JOB_SOFT_DELETED",
            entity_type="job",
            entity_id=str(job.id),
            summary=f"Soft-deleted job '{job.slug}'",
            request=request,
        )
        await db.commit()
    return ApiResponse(data={"deleted": True})


@router.post("/{job_id}/restore", response_model=ApiResponse[AdminJobItem])
async def restore_admin_job(
    job_id: UUID,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("jobs:delete")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[AdminJobItem]:
    job = (await db.execute(select(Job).where(Job.id == job_id))).scalar_one_or_none()
    if job is None:
        raise NotFoundException("Job", str(job_id))

    job.deleted_at = None
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="JOB_RESTORED",
        entity_type="job",
        entity_id=str(job.id),
        summary=f"Restored job '{job.slug}'",
        request=request,
    )
    await db.commit()
    loaded = await _reload_job(db, job.id)
    return ApiResponse(data=AdminJobItem.model_validate(loaded))
