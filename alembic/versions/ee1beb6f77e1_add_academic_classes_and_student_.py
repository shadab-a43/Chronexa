
"""add academic classes and student enrollments

Revision ID: ee1beb6f77e1
Revises: 9c3c47b9627b
Create Date: 2026-12-31 19:35:25.422373

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "ee1beb6f77e1"
down_revision: Union[str, Sequence[str], None] = "9c3c47b9627b"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""

    # Create academic classes table.
    op.create_table(
        "academic_classes",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("course_name", sa.String(length=150), nullable=False),
        sa.Column("semester", sa.Integer(), nullable=False),
        sa.Column("section", sa.String(length=20), nullable=False),
        sa.Column("academic_year", sa.String(length=9), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("(CURRENT_TIMESTAMP)"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("(CURRENT_TIMESTAMP)"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "semester >= 1 AND semester <= 12",
            name="ck_academic_class_semester_range",
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "course_name",
            "semester",
            "section",
            "academic_year",
            name="uq_academic_class_identity",
        ),
    )

    with op.batch_alter_table(
        "academic_classes",
        schema=None,
    ) as batch_op:
        batch_op.create_index(
            batch_op.f("ix_academic_classes_id"),
            ["id"],
            unique=False,
        )

    # Create student enrollments table.
    op.create_table(
        "student_enrollments",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("academic_class_id", sa.Integer(), nullable=False),
        sa.Column(
            "enrolled_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("(CURRENT_TIMESTAMP)"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(
            ["academic_class_id"],
            ["academic_classes.id"],
            ondelete="RESTRICT",
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "user_id",
            name="uq_student_enrollment_user",
        ),
    )

    with op.batch_alter_table(
        "student_enrollments",
        schema=None,
    ) as batch_op:
        batch_op.create_index(
            batch_op.f("ix_student_enrollments_id"),
            ["id"],
            unique=False,
        )

    # Add academic class relationship to existing lectures.
    # Nullable=True preserves all existing lecture records.
    with op.batch_alter_table(
        "lectures",
        schema=None,
    ) as batch_op:
        batch_op.add_column(
            sa.Column(
                "academic_class_id",
                sa.Integer(),
                nullable=True,
            )
        )

        batch_op.create_foreign_key(
            "fk_lectures_academic_class_id_academic_classes",
            "academic_classes",
            ["academic_class_id"],
            ["id"],
            ondelete="RESTRICT",
        )


def downgrade() -> None:
    """Downgrade schema."""

    # Remove academic class relationship from lectures.
    with op.batch_alter_table(
        "lectures",
        schema=None,
    ) as batch_op:
        batch_op.drop_constraint(
            "fk_lectures_academic_class_id_academic_classes",
            type_="foreignkey",
        )

        batch_op.drop_column("academic_class_id")

    # Remove student enrollments table.
    with op.batch_alter_table(
        "student_enrollments",
        schema=None,
    ) as batch_op:
        batch_op.drop_index(
            batch_op.f("ix_student_enrollments_id")
        )

    op.drop_table("student_enrollments")

    # Remove academic classes table.
    with op.batch_alter_table(
        "academic_classes",
        schema=None,
    ) as batch_op:
        batch_op.drop_index(
            batch_op.f("ix_academic_classes_id")
        )

    op.drop_table("academic_classes")
