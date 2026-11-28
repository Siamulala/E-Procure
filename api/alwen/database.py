import os
from collections.abc import Generator
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session, sessionmaker

from alwen.tenant import default_company_id, set_current_company


load_dotenv(Path(__file__).resolve().parents[1] / ".env")
DEFAULT_SQLITE_PATH = Path(__file__).resolve().parents[1] / "alwen.db"
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{DEFAULT_SQLITE_PATH.as_posix()}")
DEFAULT_COMPANY_SLUG = os.getenv("ALWEN_DEFAULT_COMPANY_SLUG", "alwen-networks")
engine_options = {"pool_pre_ping": True}
if DATABASE_URL.startswith("sqlite"):
    engine_options["connect_args"] = {"check_same_thread": False}

engine = create_engine(DATABASE_URL, **engine_options)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


def resolve_default_company_id(session: Session) -> int:
    """Look up the configured default company, falling back to the static id."""

    from alwen.models import Company

    company_id = session.scalar(select(Company.id).where(Company.slug == DEFAULT_COMPANY_SLUG))
    return company_id if company_id is not None else default_company_id()


def get_db() -> Generator[Session, None, None]:
    with SessionLocal() as session:
        set_current_company(resolve_default_company_id(session))
        try:
            yield session
        finally:
            set_current_company(None)