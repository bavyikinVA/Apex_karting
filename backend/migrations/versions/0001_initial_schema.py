"""initial schema

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-07-05
"""
from alembic import op
import sqlalchemy as sa

revision = "0001_initial_schema"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # The demo app can still create tables automatically on startup.
    # This migration exists to show the production path for controlled schema changes.
    pass


def downgrade() -> None:
    pass
