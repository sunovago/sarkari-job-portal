from app.core.exceptions import AppException

WORKFLOW_STATES = frozenset(
    {
        "DRAFT",
        "IN_REVIEW",
        "CHANGES_REQUESTED",
        "APPROVED",
        "PUBLISHED",
        "UNPUBLISHED",
        "ARCHIVED",
    }
)

ALLOWED_TRANSITIONS: dict[str, set[str]] = {
    "DRAFT": {"IN_REVIEW", "ARCHIVED"},
    "IN_REVIEW": {"APPROVED", "CHANGES_REQUESTED", "ARCHIVED"},
    "CHANGES_REQUESTED": {"IN_REVIEW", "DRAFT", "ARCHIVED"},
    "APPROVED": {"PUBLISHED", "CHANGES_REQUESTED", "ARCHIVED"},
    "PUBLISHED": {"UNPUBLISHED", "ARCHIVED"},
    "UNPUBLISHED": {"IN_REVIEW", "PUBLISHED", "ARCHIVED"},
    "ARCHIVED": {"DRAFT"},
}

WORKFLOW_ACTION_TARGET: dict[str, str] = {
    "submit_review": "IN_REVIEW",
    "approve": "APPROVED",
    "request_changes": "CHANGES_REQUESTED",
    "publish": "PUBLISHED",
    "unpublish": "UNPUBLISHED",
    "archive": "ARCHIVED",
}

WORKFLOW_ACTION_PERMISSION: dict[str, str] = {
    "submit_review": "update",
    "approve": "review",
    "request_changes": "review",
    "publish": "publish",
    "unpublish": "publish",
    "archive": "publish",
}


def validate_workflow_transition(current_status: str, action: str) -> str:
    """Validate and resolve the target workflow status for an editorial action."""
    target_status = WORKFLOW_ACTION_TARGET.get(action)
    if target_status is None:
        raise AppException(
            message=f"Unsupported workflow action: {action}",
            code="INVALID_WORKFLOW_ACTION",
            status_code=400,
        )
    allowed_targets = ALLOWED_TRANSITIONS.get(current_status, set())
    if target_status not in allowed_targets:
        raise AppException(
            message=f"Cannot transition from {current_status} to {target_status}",
            code="INVALID_WORKFLOW_TRANSITION",
            status_code=409,
        )
    return target_status
