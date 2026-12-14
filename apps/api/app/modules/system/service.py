from app.core.config import Settings
from app.modules.system.schemas import SystemInfoResponse


def get_system_info(settings: Settings) -> SystemInfoResponse:
    """Return safe, non-sensitive system metadata."""
    return SystemInfoResponse(
        app_name=settings.APP_NAME,
        version=settings.APP_VERSION,
        environment=settings.APP_ENV,
        default_locale=settings.DEFAULT_LOCALE,
        supported_locales=settings.SUPPORTED_LOCALES,
        api_prefix=settings.API_V1_PREFIX,
    )
