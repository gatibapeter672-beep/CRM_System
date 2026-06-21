# models/class_model.py

from extensions import db
from sqlalchemy_serializer import SerializerMixin


class SchoolClass(db.Model, SerializerMixin):
    __tablename__ = "classes"

    id = db.Column(db.Integer, primary_key=True)

    class_name = db.Column(
        db.String(100),
        nullable=False,
        unique=True
    )

    description = db.Column(db.Text)

    resources = db.relationship(
        "Resource",
        back_populates="school_class"
    )

    class_subjects = db.relationship(
        "ClassSubject",
        back_populates="school_class",
        cascade="all, delete-orphan"
    )