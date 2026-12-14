import time

from app.core.config import Settings
from app.core.redis import check_redis_health
from app.db.session import check_database_health
from app.modules.health.schemas import HealthComponent, HealthResponse


async def get_liveness_status(settings: Settings) -> HealthResponse:
    """Return process liveness without querying external dependencies."""
    return HealthResponse.now(
        status="ok",
        service=settings.APP_NAME,
        version=settings.APP_VERSION,
    )


async def get_readiness_status(settings: Settings) -> tuple[bool, HealthResponse]:
    """Probe PostgreSQL and Redis readiness and return (is_ready, response)."""
    db_start = time.perf_counter()
    db_ok, db_err = await check_database_health()
    db_latency = round((time.perf_counter() - db_start) * 1000, 2)

    redis_start = time.perf_counter()
    redis_ok, redis_err = await check_redis_health()
    redis_latency = round((time.perf_counter() - redis_start) * 1000, 2)

    checks = {
        "database": HealthComponent(
            status="healthy" if db_ok else "unhealthy",
            latency_ms=db_latency,
            detail=None if db_ok else "Database connection failed",
        ),
        "redis": HealthComponent(
            status="healthy" if redis_ok else "unhealthy",
            latency_ms=redis_latency,
            detail=None if redis_ok else "Redis connection failed",
        ),
    }

    is_ready = db_ok and redis_ok
    if db_err or redis_err:
        # Errors are intentionally sanitized in HTTP output.
        pass

    return is_ready, HealthResponse.now(
        status="ok" if is_ready else "error",
        service=settings.APP_NAME,
        version=settings.APP_VERSION,
        checks=checks,
    )
