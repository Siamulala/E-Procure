"""add multi-company tenancy

Revision ID: b7d2c4e9f1a0
Revises: 6a261f31aed6
Create Date: 2026-11-28 10:00:00.000000

Adds a ``companies`` tenant registry, a ``company_id`` column to every
tenant-scoped table (backfilled to a default company), converts single-column
unique constraints to composite ``(company_id, ...)`` constraints, and adds the
``users.is_platform_admin`` flag. Existing single-company data is preserved by
assigning it to the default company.

The migration is written with ``batch_alter_table`` so it runs on both
PostgreSQL (production) and SQLite (local development).
"""
from datetime import datetime, timezone
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "b7d2c4e9f1a0"
down_revision: Union[str, None] = "6a261f31aed6"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

DEFAULT_COMPANY_SLUG = "alwen-networks"

TENANT_TABLES = (
    "suppliers",
    "categories",
    "units",
    "payment_methods",
    "projects",
    "stores",
    "staff",
    "users",
    "api_sessions",
    "items",
    "purchase_requests",
    "purchase_request_lines",
    "supplier_quotes",
    "quotation_lines",
    "approvals",
    "purchase_orders",
    "purchase_order_lines",
    "goods_receipts",
    "goods_receipt_lines",
    "stock_movements",
    "stock_balances",
    "supplier_invoices",
    "supplier_invoice_lines",
    "bill_payments",
    "project_monthly_budgets",
    "approval_delegations",
    "approval_steps",
    "system_alerts",
    "supplier_documents",
    "goods_rejections",
    "contracts",
    "contract_lines",
    "notification_preferences",
    "notifications",
    "tax_settings",
    "qbo_entity_mappings",
    "ppe_issues",
    "ppe_issue_lines",
    "import_batches",
    "import_rows",
    "audit_logs",
    "qbo_sync_logs",
    "qbo_connections",
    "qbo_oauth_states",
    "qbo_account_mappings",
)

# Columns declared with both ``unique=True`` and ``index=True`` are enforced by a
# unique index (not a table constraint), so they are dropped with drop_index.
# (table, legacy column, legacy unique index name, new composite columns)
INDEX_SWAPS = (
    ("users", "email", "ix_users_email", ["company_id", "email"]),
    ("purchase_requests", "request_number", "ix_purchase_requests_request_number", ["company_id", "request_number"]),
    ("purchase_orders", "order_number", "ix_purchase_orders_order_number", ["company_id", "order_number"]),
    ("contracts", "contract_number", "ix_contracts_contract_number", ["company_id", "contract_number"]),
)

# Columns declared with ``unique=True`` only are enforced by a table constraint.
# (table, legacy column, new composite columns)
CONSTRAINT_SWAPS = (
    ("categories", "name", ["company_id", "name"]),
    ("units", "code", ["company_id", "code"]),
    ("payment_methods", "name", ["company_id", "name"]),
    ("projects", "code", ["company_id", "code"]),
    ("stores", "name", ["company_id", "name"]),
    ("items", "sku", ["company_id", "sku"]),
    ("stock_balances", "item_id", ["company_id", "item_id", "store_id"]),
    ("project_monthly_budgets", "project_id", ["company_id", "project_id", "year", "month"]),
    ("notification_preferences", "user_id", ["company_id", "user_id"]),
    ("qbo_entity_mappings", "entity_type", ["company_id", "entity_type", "local_id"]),
    ("qbo_account_mappings", "account_type", ["company_id", "account_type", "qbo_account_id"]),
)


def _default_company_subquery() -> str:
    return "(SELECT id FROM companies WHERE slug = '{0}')".format(DEFAULT_COMPANY_SLUG)


def _create_companies() -> None:
    op.create_table(
        "companies",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("slug", sa.String(length=80), nullable=False),
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("status", sa.String(length=32), nullable=False),
        sa.Column("settings", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_companies")),
    )
    companies = sa.table(
        "companies",
        sa.column("slug", sa.String),
        sa.column("name", sa.String),
        sa.column("status", sa.String),
        sa.column("settings", sa.JSON),
        sa.column("created_at", sa.DateTime),
        sa.column("updated_at", sa.DateTime),
    )
    now = datetime.now(timezone.utc)
    op.bulk_insert(
        companies,
        [
            {
                "slug": DEFAULT_COMPANY_SLUG,
                "name": "Alwen Networks Ltd",
                "status": "active",
                "settings": {},
                "created_at": now,
                "updated_at": now,
            }
        ],
    )
    op.create_index(op.f("ix_companies_slug"), "companies", ["slug"], unique=True)


def upgrade() -> None:
    _create_companies()

    # 1. Add company_id (nullable) and backfill every existing row.
    for table in TENANT_TABLES:
        op.add_column(table, sa.Column("company_id", sa.Integer(), nullable=True))
    for table in TENANT_TABLES:
        op.execute("UPDATE {0} SET company_id = {1}".format(table, _default_company_subquery()))

    # 2. Make company_id NOT NULL and add the FK to companies.
    for table in TENANT_TABLES:
        with op.batch_alter_table(table) as batch:
            batch.alter_column("company_id", existing_type=sa.Integer(), nullable=False)
            batch.create_foreign_key(
                op.f("fk_{0}_company_id_companies".format(table)),
                "companies",
                ["company_id"],
                ["id"],
            )

    # 3. Swap single-column uniques for composite (company_id, ...) uniques.
    for table, legacy_column, index_name, new_columns in INDEX_SWAPS:
        with op.batch_alter_table(table) as batch:
            batch.drop_index(index_name)
            batch.create_unique_constraint(op.f("uq_{0}_company_id".format(table)), new_columns)
            batch.create_index(index_name, [legacy_column], unique=False)
    for table, legacy_column, new_columns in CONSTRAINT_SWAPS:
        with op.batch_alter_table(table) as batch:
            batch.drop_constraint(op.f("uq_{0}_{1}".format(table, legacy_column)), type_="unique")
            batch.create_unique_constraint(op.f("uq_{0}_company_id".format(table)), new_columns)

    # 4. Platform-admin flag.
    op.add_column(
        "users",
        sa.Column("is_platform_admin", sa.Boolean(), nullable=False, server_default=sa.text("0")),
    )

    # 5. Indexes for tenant scoping.
    for table in TENANT_TABLES:
        op.create_index(op.f("ix_{0}_company_id".format(table)), table, ["company_id"], unique=False)


def downgrade() -> None:
    for table in TENANT_TABLES:
        op.drop_index(op.f("ix_{0}_company_id".format(table)), table_name=table)

    with op.batch_alter_table("users") as batch:
        batch.drop_column("is_platform_admin")

    for table, legacy_column, index_name, new_columns in INDEX_SWAPS:
        with op.batch_alter_table(table) as batch:
            batch.drop_constraint(op.f("uq_{0}_company_id".format(table)), type_="unique")
            batch.drop_index(index_name)
            batch.create_index(index_name, [legacy_column], unique=True)
    for table, legacy_column, new_columns in CONSTRAINT_SWAPS:
        with op.batch_alter_table(table) as batch:
            batch.drop_constraint(op.f("uq_{0}_company_id".format(table)), type_="unique")
            batch.create_unique_constraint(op.f("uq_{0}_{1}".format(table, legacy_column)), [legacy_column])

    for table in reversed(TENANT_TABLES):
        with op.batch_alter_table(table) as batch:
            batch.drop_constraint(op.f("fk_{0}_company_id_companies".format(table)), type_="foreignkey")
            batch.drop_column("company_id")

    op.drop_index(op.f("ix_companies_slug"), table_name="companies")
    op.drop_table("companies")