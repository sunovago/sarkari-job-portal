import logging

from app.db.session import check_database_health

logger = logging.getLogger(__name__)


async def verify_db_connection() -> bool:
    """Check database readiness during application startup."""
    healthy, error = await check_database_health()
    if healthy:
        logger.info("Database connectivity verified.")
    else:
        logger.warning("Database connectivity check failed: %s", error)
    return healthy
