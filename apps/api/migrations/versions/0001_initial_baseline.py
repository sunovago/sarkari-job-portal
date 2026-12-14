"""Initial baseline migration for Phase 1 foundation.

Revision ID: 0001_initial_baseline
Revises:
Create Date: 2026-12-05

"""

from collections.abc import Sequence

revision: str = "0001_initial_baseline"
down_revision: str | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Phase 1 baseline: no domain tables created yet."""
    pass


def downgrade() -> None:
    """Revert Phase 1 baseline."""
    pass
