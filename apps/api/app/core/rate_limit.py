import logging

from fastapi import Request, status

from app.core.config import get_settings
from app.core.exceptions import AppException
from app.core.redis import get_redis_client

logger = logging.getLogger(__name__)


class RateLimitExceededException(AppException):
    """Raised when a client exceeds the configured request rate limit."""

    def __init__(self) -> None:
        super().__init__(
            message="Rate limit exceeded. Please try again shortly.",
            code="RATE_LIMIT_EXCEEDED",
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
        )


async def enforce_rate_limit(request: Request) -> None:
    """Redis-backed fixed-window rate limiter; fails open if Redis is unavailable."""
    settings = get_settings()
    if settings.APP_ENV == "test":
        return

    client_ip = request.client.host if request.client else "unknown"
    key = f"ratelimit:{client_ip}"
    try:
        redis = get_redis_client()
        count = await redis.incr(key)
        if count == 1:
            await redis.expire(key, 60)
        if count > settings.RATE_LIMIT_PER_MINUTE:
            raise RateLimitExceededException()
    except RateLimitExceededException:
        raise
    except Exception as exc:
        logger.debug("Rate limiter skipped (Redis unavailable): %s", exc)
