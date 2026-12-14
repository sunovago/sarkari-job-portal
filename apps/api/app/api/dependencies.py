from typing import Annotated

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings, get_settings
from app.db.session import get_db_session
from app.repositories.interfaces.admit_card_repository import AdmitCardRepository
from app.repositories.interfaces.answer_key_repository import AnswerKeyRepository
from app.repositories.interfaces.category_repository import CategoryRepository
from app.repositories.interfaces.job_repository import JobRepository
from app.repositories.interfaces.result_repository import ResultRepository
from app.repositories.interfaces.search_repository import SearchRepository
from app.repositories.sqlalchemy.admit_card_repository import SqlAlchemyAdmitCardRepository
from app.repositories.sqlalchemy.answer_key_repository import SqlAlchemyAnswerKeyRepository
from app.repositories.sqlalchemy.category_repository import SqlAlchemyCategoryRepository
from app.repositories.sqlalchemy.job_repository import SqlAlchemyJobRepository
from app.repositories.sqlalchemy.result_repository import SqlAlchemyResultRepository
from app.repositories.sqlalchemy.search_repository import SqlAlchemySearchRepository
from app.services.admit_card_service import AdmitCardService
from app.services.answer_key_service import AnswerKeyService
from app.services.category_service import CategoryService
from app.services.job_service import JobService
from app.services.result_service import ResultService
from app.services.search_service import SearchService

SettingsDep = Annotated[Settings, Depends(get_settings)]
DbSessionDep = Annotated[AsyncSession, Depends(get_db_session)]


def get_job_repository(session: DbSessionDep) -> JobRepository:
    return SqlAlchemyJobRepository(session)


def get_result_repository(session: DbSessionDep) -> ResultRepository:
    return SqlAlchemyResultRepository(session)


def get_admit_card_repository(session: DbSessionDep) -> AdmitCardRepository:
    return SqlAlchemyAdmitCardRepository(session)


def get_answer_key_repository(session: DbSessionDep) -> AnswerKeyRepository:
    return SqlAlchemyAnswerKeyRepository(session)


def get_category_repository(session: DbSessionDep) -> CategoryRepository:
    return SqlAlchemyCategoryRepository(session)


def get_search_repository(session: DbSessionDep) -> SearchRepository:
    return SqlAlchemySearchRepository(session)


def get_job_service(repo: Annotated[JobRepository, Depends(get_job_repository)]) -> JobService:
    return JobService(repo)


def get_result_service(
    repo: Annotated[ResultRepository, Depends(get_result_repository)],
) -> ResultService:
    return ResultService(repo)


def get_admit_card_service(
    repo: Annotated[AdmitCardRepository, Depends(get_admit_card_repository)],
) -> AdmitCardService:
    return AdmitCardService(repo)


def get_answer_key_service(
    repo: Annotated[AnswerKeyRepository, Depends(get_answer_key_repository)],
) -> AnswerKeyService:
    return AnswerKeyService(repo)


def get_category_service(
    repo: Annotated[CategoryRepository, Depends(get_category_repository)],
) -> CategoryService:
    return CategoryService(repo)


def get_search_service(
    repo: Annotated[SearchRepository, Depends(get_search_repository)],
) -> SearchService:
    return SearchService(repo)


JobServiceDep = Annotated[JobService, Depends(get_job_service)]
ResultServiceDep = Annotated[ResultService, Depends(get_result_service)]
AdmitCardServiceDep = Annotated[AdmitCardService, Depends(get_admit_card_service)]
AnswerKeyServiceDep = Annotated[AnswerKeyService, Depends(get_answer_key_service)]
CategoryServiceDep = Annotated[CategoryService, Depends(get_category_service)]
SearchServiceDep = Annotated[SearchService, Depends(get_search_service)]
