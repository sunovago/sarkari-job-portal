from abc import ABC, abstractmethod
from dataclasses import dataclass
from datetime import UTC, datetime


@dataclass(frozen=True, slots=True)
class StoredObjectMetadata:
    """Metadata describing an object stored in object storage."""

    object_key: str
    original_filename: str
    content_type: str
    size_bytes: int
    bucket: str
    is_private: bool = True
    created_at: datetime = datetime.now(UTC)


class StorageProvider(ABC):
    """Abstract interface for object storage providers."""

    @abstractmethod
    def is_configured(self) -> bool:
        """Return True if required provider credentials and bucket are present."""

    @abstractmethod
    def generate_presigned_download_url(
        self,
        object_key: str,
        expires_in_seconds: int = 300,
    ) -> str:
        """Generate a time-limited signed URL for downloading a private object."""

    @abstractmethod
    def build_object_key(self, category: str, filename: str) -> str:
        """Construct a sanitized, collision-resistant object key."""
