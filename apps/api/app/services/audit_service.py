from typing import Any

from fastapi import Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.admin import AuditLog

SENSITIVE_KEYS = {
    "password",
    "current_password",
    "new_password",
    "password_hash",
    "secret",
    "secret_key",
    "access_token",
    "refresh_token",
    "refresh_token_hash",
    "csrf_token",
    "authorization",
}


def sanitize_audit_payload(data: Any) -> Any:
    """Recursively redact sensitive fields before storing in audit logs."""
    if isinstance(data, dict):
        sanitized: dict[str, Any] = {}
        for k, v in data.items():
            if str(k).lower() in SENSITIVE_KEYS:
                sanitized[k] = "[REDACTED]"
            else:
                sanitized[k] = sanitize_audit_payload(v)
        return sanitized
    if isinstance(data, list):
        return [sanitize_audit_payload(item) for item in data]
    return data


async def record_audit_log(
    db: AsyncSession,
    *,
    actor_user_id: Any | None,
    actor_email: str | None,
    action: str,
    entity_type: str,
    entity_id: str | None = None,
    summary: str | None = None,
    before_data: dict[str, Any] | None = None,
    after_data: dict[str, Any] | None = None,
    request: Request | None = None,
) -> AuditLog:
    """Append an immutable audit log entry inside the active transaction."""
    ip_address: str | None = None
    user_agent: str | None = None
    if request is not None:
        forwarded_for = request.headers.get("x-forwarded-for")
        ip_address = (
            forwarded_for.split(",")[0].strip()
            if forwarded_for
            else (request.client.host if request.client else None)
        )
        user_agent = request.headers.get("user-agent", "")[:500] or None

    entry = AuditLog(
        actor_user_id=actor_user_id,
        actor_email=actor_email,
        action=action,
        entity_type=entity_type,
        entity_id=entity_id,
        summary=summary[:500] if summary else None,
        before_data=sanitize_audit_payload(before_data) if before_data is not None else None,
        after_data=sanitize_audit_payload(after_data) if after_data is not None else None,
        ip_address=ip_address,
        user_agent=user_agent,
    )
    db.add(entry)
    await db.flush()
    return entry
