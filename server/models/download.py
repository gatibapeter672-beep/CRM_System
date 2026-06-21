# models/download.py

from extensions import db
from sqlalchemy_serializer import SerializerMixin
from datetime import datetime, timezone


class Download(db.Model, SerializerMixin):
    __tablename__ = "downloads"

    id = db.Column(db.Integer, primary_key=True)

    user_id = db.Column(
        db.Integer,
        db.ForeignKey('users.id')
    )

    resource_id = db.Column(
        db.Integer,
        db.ForeignKey('resources.id')
    )

    downloaded_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc)
    )

    user = db.relationship(
        "User",
        back_populates="downloads"
    )

    resource = db.relationship(
        "Resource",
        back_populates="downloads"
    )

    serialize_rules = (
    '-user.downloads',
    '-resource.downloads'
    )