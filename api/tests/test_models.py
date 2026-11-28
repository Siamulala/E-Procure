from sqlalchemy import create_engine, func, inspect, select
from sqlalchemy.orm import Session

from alwen.models import Base, Category, Company, Item, PurchaseOrderLine, User
from alwen.seed import DEFAULT_CATEGORIES, seed_reference_data
from alwen.tenant import set_current_company


def test_schema_creates_core_tables_and_decimal_money_columns():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)

    tables = set(inspect(engine).get_table_names())
    assert {
        "items",
        "purchase_requests",
        "supplier_quotes",
        "purchase_orders",
        "stock_movements",
        "supplier_invoices",
        "supplier_invoice_lines",
        "import_rows",
        "audit_logs",
    }.issubset(tables)
    subtotal = next(column for column in PurchaseOrderLine.__table__.columns if column.name == "subtotal")
    assert subtotal.type.precision == 14
    assert subtotal.type.scale == 2


def test_reference_seed_is_idempotent():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)

    with Session(engine) as session:
        seed_reference_data(session)
        seed_reference_data(session)
        assert len(session.scalars(select(Category)).all()) == len(DEFAULT_CATEGORIES)


def test_tenant_default_applies_from_context():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)

    with Session(engine) as session:
        company = Company(slug="acme", name="Acme", settings={})
        session.add(company)
        session.flush()
        set_current_company(company.id)
        category = Category(name="Tools")
        session.add(category)
        session.commit()
        assert category.company_id == company.id


def test_multi_company_isolation_allows_reused_unique_values():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)

    with Session(engine) as session:
        acme = Company(slug="acme", name="Acme", settings={})
        globex = Company(slug="globex", name="Globex", settings={})
        session.add_all([acme, globex])
        session.flush()

        set_current_company(acme.id)
        session.add(User(company_id=acme.id, email="shared@example.com", full_name="A", password_hash="x", role="Admin"))
        session.add(Item(company_id=acme.id, sku="DUP", name="Widget"))

        set_current_company(globex.id)
        session.add(User(company_id=globex.id, email="shared@example.com", full_name="B", password_hash="x", role="Admin"))
        session.add(Item(company_id=globex.id, sku="DUP", name="Gadget"))
        session.commit()

        assert session.scalar(select(func.count()).select_from(User)) == 2
        assert session.scalar(select(func.count()).select_from(Item)) == 2
        assert session.scalar(select(func.count()).select_from(Company)) == 2
