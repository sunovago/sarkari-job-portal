import pathlib
import re
import uuid

ALLOWED_DOCUMENT_MIME_TYPES: frozenset[str] = frozenset(
    {
        "application/pdf",
    }
)

ALLOWED_IMAGE_MIME_TYPES: frozenset[str] = frozenset(
    {
        "image/jpeg",
        "image/png",
        "image/webp",
    }
)

ALLOWED_MIME_TYPES: frozenset[str] = ALLOWED_DOCUMENT_MIME_TYPES | ALLOWED_IMAGE_MIME_TYPES

_SAFE_FILENAME_RE = re.compile(r"[^a-zA-Z0-9._-]+")


def sanitize_filename(filename: str) -> str:
    """Strip directory traversal and unsafe characters from a filename."""
    base_name = pathlib.PurePosixPath(filename.replace("\\", "/")).name
    cleaned = _SAFE_FILENAME_RE.sub("-", base_name).strip(".-")
    return cleaned or f"document-{uuid.uuid4().hex[:8]}"


def validate_upload_constraints(
    *,
    filename: str,
    content_type: str,
    size_bytes: int,
    max_size_bytes: int,
) -> str:
    """Validate MIME type, size limit, and return a sanitized filename."""
    if content_type not in ALLOWED_MIME_TYPES:
        raise ValueError(f"Unsupported content type: {content_type}")
    if size_bytes <= 0:
        raise ValueError("File size must be greater than zero.")
    if size_bytes > max_size_bytes:
        raise ValueError(
            f"File size {size_bytes} bytes exceeds maximum limit of {max_size_bytes} bytes."
        )
    return sanitize_filename(filename)


def validate_magic_bytes(*, data: bytes, content_type: str) -> None:
    """Verify file header magic bytes match the declared MIME type."""
    if content_type == "application/pdf":
        if not data.startswith(b"%PDF-"):
            raise ValueError("File content does not match PDF signature.")
        return
    if content_type == "image/png":
        if not data.startswith(b"\x89PNG\r\n\x1a\n"):
            raise ValueError("File content does not match PNG signature.")
        return
    if content_type == "image/jpeg":
        if not data.startswith(b"\xff\xd8\xff"):
            raise ValueError("File content does not match JPEG signature.")
        return
    if content_type == "image/webp":
        if not (len(data) >= 12 and data.startswith(b"RIFF") and data[8:12] == b"WEBP"):
            raise ValueError("File content does not match WebP signature.")
        return
    raise ValueError(f"Unsupported content type: {content_type}")
