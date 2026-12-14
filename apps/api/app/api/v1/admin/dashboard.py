from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.admin_auth import AdminAuthContext, require_permission
from app.db.session import get_db_session
from app.models.admin import AdminUser, AuditLog, CmsPage
from app.models.examination import AdmitCard, AnswerKey, Result
from app.models.job import Job
from app.models.taxonomy import (
    Category,
    Department,
    MediaMetadata,
    Organization,
    RecruitmentBoard,
)
from app.schemas.admin import AuditLogItem, DashboardSummaryResponse
from app.schemas.common import ApiResponse

router = APIRouter(prefix="/dashboard", tags=["Admin Dashboard"])


@router.get("", response_model=ApiResponse[DashboardSummaryResponse])
async def get_admin_dashboard(
    _ctx: Annotated[AdminAuthContext, require_permission("dashboard:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[DashboardSummaryResponse]:
    async def _scalar(stmt) -> int:
        return int((await db.execute(stmt)).scalar_one() or 0)

    jobs_total = await _scalar(select(func.count(Job.id)).where(Job.deleted_at.is_(None)))
    jobs_published = await _scalar(
        select(func.count(Job.id)).where(
            Job.deleted_at.is_(None), Job.publication_status == "PUBLISHED"
        )
    )
    jobs_draft = await _scalar(
        select(func.count(Job.id)).where(
            Job.deleted_at.is_(None), Job.publication_status == "DRAFT"
        )
    )
    jobs_in_review = await _scalar(
        select(func.count(Job.id)).where(
            Job.deleted_at.is_(None), Job.publication_status == "IN_REVIEW"
        )
    )
    jobs_deleted = await _scalar(select(func.count(Job.id)).where(Job.deleted_at.is_not(None)))

    results_total = await _scalar(select(func.count(Result.id)))
    results_published = await _scalar(
        select(func.count(Result.id)).where(Result.publication_status == "PUBLISHED")
    )
    admit_cards_total = await _scalar(select(func.count(AdmitCard.id)))
    admit_cards_published = await _scalar(
        select(func.count(AdmitCard.id)).where(AdmitCard.publication_status == "PUBLISHED")
    )
    answer_keys_total = await _scalar(select(func.count(AnswerKey.id)))
    answer_keys_published = await _scalar(
        select(func.count(AnswerKey.id)).where(AnswerKey.publication_status == "PUBLISHED")
    )

    categories_total = await _scalar(select(func.count(Category.id)))
    organizations_total = await _scalar(select(func.count(Organization.id)))
    departments_total = await _scalar(select(func.count(Department.id)))
    recruitment_boards_total = await _scalar(select(func.count(RecruitmentBoard.id)))
    media_total = await _scalar(select(func.count(MediaMetadata.id)))
    pages_total = await _scalar(select(func.count(CmsPage.id)))
    users_total = await _scalar(select(func.count(AdminUser.id)))

    recent_logs = (
        (await db.execute(select(AuditLog).order_by(AuditLog.created_at.desc()).limit(10)))
        .scalars()
        .all()
    )

    return ApiResponse(
        data=DashboardSummaryResponse(
            jobs_total=jobs_total,
            jobs_published=jobs_published,
            jobs_draft=jobs_draft,
            jobs_in_review=jobs_in_review,
            jobs_deleted=jobs_deleted,
            results_total=results_total,
            results_published=results_published,
            admit_cards_total=admit_cards_total,
            admit_cards_published=admit_cards_published,
            answer_keys_total=answer_keys_total,
            answer_keys_published=answer_keys_published,
            categories_total=categories_total,
            organizations_total=organizations_total,
            departments_total=departments_total,
            recruitment_boards_total=recruitment_boards_total,
            media_total=media_total,
            pages_total=pages_total,
            users_total=users_total,
            recent_audit_logs=[AuditLogItem.model_validate(log) for log in recent_logs],
        )
    )
