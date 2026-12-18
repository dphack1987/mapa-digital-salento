"""Capas de seguridad compartidas por la API.

- Autenticacion de panel admin por cabecera X-Admin-Key (o acceso local si no hay clave).
- Rate limiting en memoria para endpoints de escritura.
- Limite de tamano de cuerpo JSON.
- Cabeceras de seguridad HTTP.
"""

import os
import secrets
from collections import defaultdict, deque
from time import monotonic

from fastapi import HTTPException, Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

ADMIN_API_KEY_ENV = "ADMIN_API_KEY"
LOCAL_CLIENTS = {"127.0.0.1", "::1", "localhost"}
MAX_BODY_BYTES = 100_000


def admin_api_key() -> str:
    return os.environ.get(ADMIN_API_KEY_ENV, "")

# (prefijo de ruta, maximo de peticiones, ventana en segundos)
WRITE_RULES = [
    ("/api/v1/analytics/event", 120, 60),
    ("/api/v1/chat/message", 30, 60),
    ("/api/v1/allies/register", 10, 300),
    ("/api/v1/reviews/sync", 10, 300),
    ("/api/v1/reviews", 30, 60),
    ("/api/v1/allies", 30, 60),
    ("/api/v1/pautantes", 60, 60),
]

MAX_TRACKED_CLIENTS = 10_000


def client_ip(request: Request) -> str:
    return request.client.host if request.client else "unknown"


def is_https(request: Request) -> bool:
    return request.url.scheme == "https" or request.headers.get("x-forwarded-proto") == "https"


async def require_admin(request: Request) -> None:
    expected = admin_api_key()
    if not expected:
        if client_ip(request) in LOCAL_CLIENTS:
            return
        raise HTTPException(status_code=503, detail="Panel administrativo deshabilitado")
    provided = request.headers.get("x-admin-key", "")
    if not provided or not secrets.compare_digest(provided, expected):
        raise HTTPException(status_code=401, detail="No autorizado")


def _rule_for(path: str) -> tuple[str, int, int] | None:
    for prefix, limit, window in WRITE_RULES:
        if path == prefix or path.startswith(prefix + "/"):
            return prefix, limit, window
    return None


class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app):
        super().__init__(app)
        self._hits: dict[tuple[str, str], deque] = defaultdict(deque)

    async def dispatch(self, request: Request, call_next):
        if request.method in ("POST", "PUT", "PATCH", "DELETE"):
            rule = _rule_for(request.url.path)
            if rule:
                prefix, limit, window = rule
                content_length = request.headers.get("content-length")
                if content_length and content_length.isdigit() and int(content_length) > MAX_BODY_BYTES:
                    return JSONResponse({"detail": "Solicitud demasiado grande"}, status_code=413)
                now = monotonic()
                key = (client_ip(request), prefix)
                hits = self._hits[key]
                while hits and now - hits[0] > window:
                    hits.popleft()
                if len(hits) >= limit:
                    return JSONResponse(
                        {"detail": "Demasiadas solicitudes. Intenta de nuevo en un momento."},
                        status_code=429,
                        headers={"Retry-After": str(window)},
                    )
                hits.append(now)
                if len(self._hits) > MAX_TRACKED_CLIENTS:
                    for stale_key in [k for k, v in self._hits.items() if not v or now - v[-1] > 300]:
                        self._hits.pop(stale_key, None)
        return await call_next(request)


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        response.headers.setdefault("Permissions-Policy", "geolocation=(self), camera=(), microphone=()")
        response.headers.setdefault("Cache-Control", "no-store")
        if is_https(request):
            response.headers.setdefault("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
        return response
