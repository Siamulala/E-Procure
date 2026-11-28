from sqlalchemy import select
from sqlalchemy.orm import Session

from alwen.database import DEFAULT_COMPANY_SLUG, SessionLocal
from alwen.models import Category, Company, PaymentMethod, Project, Store, Unit
from alwen.tenant import get_current_company_id, set_current_company


DEFAULT_CATEGORIES = (
    "2km Drop Cable",
    "Indoor/Gigalan Cable",
    "ADSS Cables (8 core)",
    "ADSS Cables (12 core)",
    "ADSS Cables (24 core)",
    "ADSS Cables (48 core)",
    "Accessories",
    "Equipment",
    "Tools",
    "PPEs",
    "Fleet Tools",
    "Safety",
)

DEFAULT_UNITS = {
    "pcs": "Pieces",
    "roll": "Roll",
    "reel": "Reel",
    "pair": "Pair",
    "pkt": "Packet",
    "m": "Metre",
}

DEFAULT_PAYMENT_METHODS = (
    "PD Cheque",
    "Current Cheque",
    "Petty Cash",
    "Bank Transfer",
)

DEFAULT_PROJECTS = {
    "KER": "Kericho",
    "LIT": "Litein",
    "KAP": "Kapkatet",
    "CRH": "Crescent Hotel",
    "IMP": "Import Project",
    "CON": "Construction/Maintenance",
    "CLI": "Client Installation",
    "HQ": "HQ/Office",
}


def ensure_default_company(session: Session) -> Company:
    """Return the default company, creating it on first use."""

    company = session.scalar(select(Company).where(Company.slug == DEFAULT_COMPANY_SLUG))
    if company is None:
        company = Company(slug=DEFAULT_COMPANY_SLUG, name="Alwen Networks Ltd", status="active", settings={})
        session.add(company)
        session.flush()
    return company


def seed_reference_data(session: Session, company_id: int | None = None) -> None:
    if company_id is None:
        company = ensure_default_company(session)
        company_id = company.id
    set_current_company(company_id)

    for name in DEFAULT_CATEGORIES:
        if session.scalar(select(Category.id).where(Category.company_id == company_id, Category.name == name)) is None:
            session.add(Category(company_id=company_id, name=name))

    for code, display_name in DEFAULT_UNITS.items():
        if session.scalar(select(Unit.id).where(Unit.company_id == company_id, Unit.code == code)) is None:
            session.add(Unit(company_id=company_id, code=code, display_name=display_name))

    for name in DEFAULT_PAYMENT_METHODS:
        if session.scalar(select(PaymentMethod.id).where(PaymentMethod.company_id == company_id, PaymentMethod.name == name)) is None:
            session.add(PaymentMethod(company_id=company_id, name=name))

    for code, name in DEFAULT_PROJECTS.items():
        if session.scalar(select(Project.id).where(Project.company_id == company_id, Project.code == code)) is None:
            session.add(Project(company_id=company_id, code=code, name=name))

    if session.scalar(select(Store.id).where(Store.company_id == company_id, Store.name == "Main Store")) is None:
        session.add(Store(company_id=company_id, name="Main Store"))

    session.commit()


if __name__ == "__main__":
    with SessionLocal() as db:
        seed_reference_data(db)
    print("Reference data seeded.")