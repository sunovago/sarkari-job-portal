import uuid
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, Request, UploadFile
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.admin_auth import AdminAuthContext, require_permission
from app.core.config import Settings, get_settings
from app.core.exceptions import AppException, NotFoundException
from app.db.session import get_db_session
from app.models.examination import AnswerKeyDocument, ResultDocument
from app.models.job import JobDocument
from app.models.taxonomy import MediaMetadata, Organization
from app.schemas.admin import AdminMediaItem
from app.schemas.common import ApiResponse
from app.services.audit_service import record_audit_log
from app.services.storage.r2 import CloudflareR2StorageProvider
from app.services.storage.validation import validate_magic_bytes, validate_upload_constraints

router = APIRouter(prefix="/media", tags=["Admin Media"])


@router.get("", response_model=ApiResponse[list[AdminMediaItem]])
async def list_admin_media(
    _ctx: Annotated[AdminAuthContext, require_permission("media:read")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[list[AdminMediaItem]]:
    rows = (
        (await db.execute(select(MediaMetadata).order_by(MediaMetadata.created_at.desc())))
        .scalars()
        .all()
    )
    return ApiResponse(data=[AdminMediaItem.model_validate(m) for m in rows])


@router.post("/upload", response_model=ApiResponse[AdminMediaItem], status_code=201)
async def upload_admin_media(
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("media:upload")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
    settings: Annotated[Settings, Depends(get_settings)],
    file: Annotated[UploadFile, File()],
    is_private: Annotated[bool, Form()] = True,
) -> ApiResponse[AdminMediaItem]:
    data = await file.read()
    content_type = file.content_type or "application/octet-stream"
    filename = file.filename or "upload.bin"

    try:
        safe_name = validate_upload_constraints(
            filename=filename,
            content_type=content_type,
            size_bytes=len(data),
            max_size_bytes=settings.STORAGE_MAX_FILE_SIZE_BYTES,
        )
        validate_magic_bytes(data=data, content_type=content_type)
    except ValueError as exc:
        raise AppException(str(exc), "INVALID_MEDIA_UPLOAD", 400) from exc

    object_key = f"uploads/{uuid.uuid4().hex}/{safe_name}"
    if settings.R2_ACCOUNT_ID and settings.R2_ACCESS_KEY_ID and settings.R2_SECRET_ACCESS_KEY:
        provider = CloudflareR2StorageProvider(settings)
        await provider.put_object(
            object_key=object_key,
            data=data,
            content_type=content_type,
            is_private=is_private,
        )

    media = MediaMetadata(
        object_key=object_key,
        original_filename=safe_name,
        content_type=content_type,
        size_bytes=len(data),
        is_private=is_private,
    )
    db.add(media)
    await db.flush()
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="MEDIA_UPLOADED",
        entity_type="media",
        entity_id=str(media.id),
        summary=f"Uploaded media '{safe_name}' ({content_type}, {len(data)} bytes)",
        request=request,
    )
    await db.commit()
    await db.refresh(media)
    return ApiResponse(data=AdminMediaItem.model_validate(media))


@router.delete("/{media_id}", response_model=ApiResponse[dict[str, bool]])
async def delete_admin_media(
    media_id: UUID,
    request: Request,
    ctx: Annotated[AdminAuthContext, require_permission("media:delete")],
    db: Annotated[AsyncSession, Depends(get_db_session)],
) -> ApiResponse[dict[str, bool]]:
    media = (
        await db.execute(select(MediaMetadata).where(MediaMetadata.id == media_id))
    ).scalar_one_or_none()
    if media is None:
        raise NotFoundException("Media", str(media_id))

    ref_checks = [
        select(func.count(Organization.id)).where(Organization.logo_media_id == media_id),
        select(func.count(JobDocument.id)).where(JobDocument.storage_key == media.object_key),
        select(func.count(ResultDocument.id)).where(ResultDocument.storage_key == media.object_key),
        select(func.count(AnswerKeyDocument.id)).where(
            AnswerKeyDocument.storage_key == media.object_key
        ),
    ]
    for stmt in ref_checks:
        if int((await db.execute(stmt)).scalar_one() or 0) > 0:
            raise AppException(
                "Media asset is referenced by existing content and cannot be deleted",
                "MEDIA_IN_USE",
                409,
            )

    await db.delete(media)
    await record_audit_log(
        db,
        actor_user_id=ctx.user.id,
        actor_email=ctx.user.email,
        action="MEDIA_DELETED",
        entity_type="media",
        entity_id=str(media_id),
        summary=f"Deleted media '{media.original_filename}'",
        request=request,
    )
    await db.commit()
    return ApiResponse(data={"deleted": True})
