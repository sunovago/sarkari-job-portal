from datetime import UTC, datetime
from typing import Literal

from pydantic import BaseModel


class HealthComponent(BaseModel):
    """Health status of an individual infrastructure dependency."""

    status: Literal["healthy", "unhealthy", "degraded"]
    latency_ms: float | None = None
    detail: str | None = None


class HealthResponse(BaseModel):
    """Standard health check response payload."""

    status: Literal["ok", "degraded", "error"]
    service: str
    version: str
    timestamp: datetime
    checks: dict[str, HealthComponent] | None = None

    @classmethod
    def now(
        cls,
        *,
        status: Literal["ok", "degraded", "error"],
        service: str,
        version: str,
        checks: dict[str, HealthComponent] | None = None,
    ) -> "HealthResponse":
        return cls(
            status=status,
            service=service,
            version=version,
            timestamp=datetime.now(UTC),
            checks=checks,
        )
