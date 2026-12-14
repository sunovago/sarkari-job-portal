import logging
import time
import uuid

from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint

from app.core.config import Settings

logger = logging.getLogger(__name__)


class RequestIDAndSecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Assigns X-Request-ID, logs request timing, and adds baseline security headers."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        request_id = request.headers.get("X-Request-ID") or str(uuid.uuid4())
        request.state.request_id = request_id
        start = time.perf_counter()

        response = await call_next(request)
        duration_ms = round((time.perf_counter() - start) * 1000, 2)

        response.headers["X-Request-ID"] = request_id
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"

        path = request.url.path
        if path.startswith("/api/v1/admin"):
            response.headers["Cache-Control"] = "no-store"
        elif (
            request.method == "GET"
            and response.status_code == 200
            and not path.startswith("/api/v1/ads/serve")
            and path.startswith("/api/v1/")
            and "Cache-Control" not in response.headers
        ):
            response.headers["Cache-Control"] = "public, max-age=30, stale-while-revalidate=60"

        logger.info(
            "%s %s -> %s (%.2fms)",
            request.method,
            request.url.path,
            response.status_code,
            duration_ms,
            extra={"request_id": request_id},
        )
        return response


def configure_middleware(app: FastAPI, settings: Settings) -> None:
    """Register CORS, Request ID, and security headers middleware."""
    # Register inner middleware first so CORSMiddleware stays outermost (even on error responses).
    app.add_middleware(RequestIDAndSecurityHeadersMiddleware)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type", "X-Request-ID", "X-CSRF-Token"],
    )
