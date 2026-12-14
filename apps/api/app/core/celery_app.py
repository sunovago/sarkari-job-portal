import logging
from typing import Any

from celery import Celery
from celery.signals import task_failure

from app.core.config import get_settings

logger = logging.getLogger(__name__)

settings = get_settings()

celery_app = Celery(
    "sarkari_portal",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
)

celery_app.conf.update(
    task_default_queue="default",
    task_queues={
        "default": {"exchange": "default", "routing_key": "default"},
        "notifications": {"exchange": "notifications", "routing_key": "notifications"},
        "maintenance": {"exchange": "maintenance", "routing_key": "maintenance"},
    },
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_acks_late=True,
    task_reject_on_worker_lost=True,
    task_soft_time_limit=300,
    task_time_limit=360,
    task_default_retry_delay=60,
    task_max_retries=3,
    worker_prefetch_multiplier=1,
    broker_connection_retry_on_startup=True,
)


@task_failure.connect
def log_task_failure(
    sender: Any = None,
    task_id: str | None = None,
    exception: BaseException | None = None,
    **kwargs: Any,
) -> None:
    """Log Celery task failures with task name and exception details."""
    task_name = getattr(sender, "name", "unknown")
    logger.error(
        "Celery task %s (%s) failed: %s",
        task_name,
        task_id,
        exception,
    )
