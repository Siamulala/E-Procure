"""Per-request tenant (company) context.

A single ``ContextVar`` carries the active ``company_id`` for the current
request or script. ORM inserts on tenant-scoped tables read this value through
``TenantMixin`` so callers do not have to set ``company_id`` by hand. When no
tenant is bound (for example the first request before authentication, or a
standalone script) the configured default company is used so existing
single-company behaviour is preserved.
"""

import os
from contextvars import ContextVar

_current_company_id: ContextVar[int | None] = ContextVar("current_company_id", default=None)


def default_company_id() -> int:
    """The company used when no tenant is bound to the current context."""

    raw = os.getenv("ALWEN_DEFAULT_COMPANY_ID", "1")
    try:
        return int(raw)
    except (TypeError, ValueError):
        return 1


def get_current_company_id() -> int:
    """Return the active company id, falling back to the default company."""

    value = _current_company_id.get()
    return value if value is not None else default_company_id()


def set_current_company(company_id: int | None) -> None:
    """Bind (or clear, with ``None``) the active company for this context."""

    _current_company_id.set(company_id)


def current_company_id_or_none() -> int | None:
    """Return the explicitly bound company id without applying the fallback."""

    return _current_company_id.get()