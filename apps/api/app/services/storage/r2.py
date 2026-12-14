import uuid
from datetime import UTC, datetime
from typing import Any

import boto3
from botocore.config import Config as BotoConfig

from app.core.config import Settings
from app.services.storage.base import StorageProvider
from app.services.storage.validation import sanitize_filename


class CloudflareR2StorageProvider(StorageProvider):
    """Cloudflare R2 (S3-compatible) storage provider foundation."""

    def __init__(self, settings: Settings) -> None:
        self._account_id = settings.R2_ACCOUNT_ID
        self._access_key_id = settings.R2_ACCESS_KEY_ID
        self._secret_access_key = settings.R2_SECRET_ACCESS_KEY
        self._bucket_name = settings.R2_BUCKET_NAME
        self._client: Any = None

    def is_configured(self) -> bool:
        return bool(
            self._account_id
            and self._access_key_id
            and self._secret_access_key
            and self._bucket_name
        )

    def _get_client(self) -> Any:
        if not self.is_configured():
            raise RuntimeError(
                "Cloudflare R2 storage is not configured. "
                "Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, and R2_BUCKET_NAME."
            )
        if self._client is None:
            endpoint_url = f"https://{self._account_id}.r2.cloudflarestorage.com"
            self._client = boto3.client(
                "s3",
                endpoint_url=endpoint_url,
                aws_access_key_id=self._access_key_id,
                aws_secret_access_key=self._secret_access_key,
                region_name="auto",
                config=BotoConfig(signature_version="s3v4"),
            )
        return self._client

    def build_object_key(self, category: str, filename: str) -> str:
        safe_category = sanitize_filename(category).lower()
        safe_name = sanitize_filename(filename)
        date_prefix = datetime.now(UTC).strftime("%Y/%m")
        unique_prefix = uuid.uuid4().hex[:12]
        return f"{safe_category}/{date_prefix}/{unique_prefix}-{safe_name}"

    def generate_presigned_download_url(
        self,
        object_key: str,
        expires_in_seconds: int = 300,
    ) -> str:
        client = self._get_client()
        return str(
            client.generate_presigned_url(
                ClientMethod="get_object",
                Params={
                    "Bucket": self._bucket_name,
                    "Key": object_key,
                },
                ExpiresIn=expires_in_seconds,
            )
        )
