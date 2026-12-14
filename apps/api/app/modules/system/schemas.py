from pydantic import BaseModel


class SystemInfoResponse(BaseModel):
    """Non-sensitive application metadata for clients and monitoring."""

    app_name: str
    version: str
    environment: str
    default_locale: str
    supported_locales: list[str]
    api_prefix: str
