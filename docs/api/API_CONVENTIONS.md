# API Conventions

## 1. Versioning & Base Path
All API endpoints are versioned under `/api/v1/`.

## 2. Phase 1 Endpoints
| Method | Path | Purpose | Status Codes |
| --- | --- | --- | --- |
| `GET` | `/api/v1/health` | Basic application health | `200` |
| `GET` | `/api/v1/health/live` | Process liveness probe | `200` |
| `GET` | `/api/v1/health/ready` | Dependency readiness (PostgreSQL + Redis) | `200`, `503` |
| `GET` | `/api/v1/system/info` | Non-sensitive application metadata | `200` |

OpenAPI docs (development): `/api/v1/docs` and `/api/v1/openapi.json`.

## 3. Request Tracing
Every response includes `X-Request-ID`. Clients may supply `X-Request-ID`; otherwise, a UUIDv4 is generated.

## 4. Standard Error Envelope
All controlled, HTTP, validation, and unhandled errors return:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "request_id": "uuid-here",
    "details": []
  }
}
```
Stack traces, database URLs, and secrets are never included in API error responses.
