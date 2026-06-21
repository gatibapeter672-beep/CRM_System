# models/resource_tag.py

from extensions import db
from sqlalchemy_serializer import SerializerMixin


class ResourceTag(db.Model, SerializerMixin):
    __tablename__ = "resource_tags"

    id = db.Column(db.Integer, primary_key=True)

    resource_id = db.Column(
        db.Integer,
        db.ForeignKey('resources.id')
    )

    tag_id = db.Column(
        db.Integer,
        db.ForeignKey('tags.id')
    )

    resource = db.relationship(
        "Resource",
        back_populates="resource_tags"
    )

    tag = db.relationship(
        "Tag",
        back_populates="resource_tags"
    )

    serialize_rules = (
    '-resource.resource_tags',
    '-tag.resource_tags'
    )