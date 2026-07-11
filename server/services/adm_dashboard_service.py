# server/services/adm_dashboard_service.py
from app import db
from models import Resource, Download, SchoolClass, Subject, ClassSubject, User, Role, TokenBlocklist, Tag, ResourceTag
from schemas.adm_dashboard_analyticsSchema import (
    material_analytics_schema, 
    curriculum_gap_schema, 
    dashboard_overview_schema,
    security_audit_response_schema,
    tag_cloud_schema
)
from flask import make_response, request
from sqlalchemy import select, func, desc
from sqlalchemy.exc import SQLAlchemyError
import logging

logger = logging.getLogger(__name__)

def get_dashboard_overview_service():
    try:
        teachers_count = db.session.scalar(
            select(func.count(User.id))
            .join(Role)
            .where(Role.name == 'teacher', User.is_active == True)
        ) or 0

        students_count = db.session.scalar(
            select(func.count(User.id))
            .join(Role)
            .where(Role.name == 'student', User.is_active == True)
        ) or 0

        blocked_tokens = db.session.scalar(
            select(func.count(TokenBlocklist.id))
        ) or 0

        # Structural serialization payload managed entirely via Marshmallow
        payload = {
            "teachers": teachers_count,
            "students": students_count,
            "system_health": {
                "blocked_tokens": blocked_tokens,
                "status": "OK" if blocked_tokens < 10 else "WARNING"
            }
        }

        return make_response(dashboard_overview_schema.dump(payload), 200)

    except SQLAlchemyError as e:
        logger.error(f"Overview compilation failure: {str(e)}")
        return {"error": "Failed to load dashboard overview"}, 500


def get_top_trending_materials_service():
    try:
        stmt = (
            select(
                Resource.id.label('resource_id'),
                Resource.title.label('title'),
                func.count(Download.id).label('download_count'),
                Subject.subject_name.label('subject_name'),
                SchoolClass.class_name.label('class_name')
            )
            .join(Download, Resource.id == Download.resource_id)
            .join(Subject, Resource.subject_id == Subject.id)
            .join(SchoolClass, Resource.class_id == SchoolClass.id)
            .group_by(Resource.id, Subject.subject_name, SchoolClass.class_name)
            .order_by(desc('download_count'))
            .limit(5)
        )
        results = db.session.execute(stmt).all()
        return make_response(material_analytics_schema.dump(results), 200)
    except SQLAlchemyError as e:
        logger.error(f"Database error in get_top_trending_materials_service: {str(e)}")
        return {"error": "An unexpected error occurred while compiling analytics."}, 500


def get_curriculum_gaps_service():
    try:
        notes_subquery = (
            select(Resource.class_id, Resource.subject_id)
            .where(Resource.resource_type == 'NOTE')
            .subquery()
        )

        stmt = (
            select(
                SchoolClass.id.label('class_id'),
                SchoolClass.class_name.label('class_name'),
                Subject.id.label('subject_id'),
                Subject.subject_name.label('subject_name'),
                func.literal("MISSING_NOTES").label('gap_type')  # Replaced raw string inside func.coalesce with clean SQL literal
            )
            .join(ClassSubject, SchoolClass.id == ClassSubject.class_id)
            .join(Subject, ClassSubject.subject_id == Subject.id)
            .outerjoin(
                notes_subquery,
                (SchoolClass.id == notes_subquery.c.class_id) & (Subject.id == notes_subquery.c.subject_id)
            )
            .where(notes_subquery.c.class_id == None)
        )

        unlinked_stmt = (
            select(
                func.null().label('class_id'),
                func.null().label('class_name'),
                Subject.id.label('subject_id'),
                Subject.subject_name.label('subject_name'),
                func.literal("UNLINKED_SUBJECT").label('gap_type')
            )
            .outerjoin(ClassSubject, Subject.id == ClassSubject.subject_id)
            .where(ClassSubject.subject_id == None)
        )
        
        missing_notes_results = db.session.execute(stmt).all()
        unlinked_results = db.session.execute(unlinked_stmt).all()

        combined_results = list(missing_notes_results) + list(unlinked_results)
        return make_response(curriculum_gap_schema.dump(combined_results), 200)

    except SQLAlchemyError as e:
        logger.error(f"Database error in get_curriculum_gaps_service: {str(e)}")
        return {"error": "An unexpected error occurred while analyzing curriculum gaps."}, 500


def get_security_audit_service():
    try:
        inactive_users = db.session.scalars(
            select(User)
            .where(User.is_active == False)
            .order_by(desc(User.id))
        ).all()

        blocked_tokens = db.session.execute(
            select(
                TokenBlocklist.user_id,
                TokenBlocklist.jti,
                TokenBlocklist.created_at
            )
            .order_by(desc(TokenBlocklist.created_at))
            .limit(10)
        ).all()

        # Complex, mixed response structures are seamlessly serialized through the top-level response schema
        audit_payload = {
            "inactive_users": inactive_users,
            "token_events": blocked_tokens
        }

        return make_response(security_audit_response_schema.dump(audit_payload), 200)

    except SQLAlchemyError as e:
        logger.error(f"Security audit transactional isolation error: {str(e)}")
        return {"error": "Security audit failed"}, 500


def get_tag_cloud_service():
    try:
        stmt = (
            select(
                Tag.id.label('tag_id'),
                Tag.name.label('tag_name'),
                func.count(ResourceTag.resource_id).label('usage_count')
            )
            .join(ResourceTag, Tag.id == ResourceTag.tag_id)
            .group_by(Tag.id, Tag.name)  # Grouping explicitly by name too for strict production SQL compliance
            .order_by(desc('usage_count'))
        )

        results = db.session.execute(stmt).all()
        return make_response(tag_cloud_schema.dump(results), 200)

    except SQLAlchemyError as e:
        logger.error(f"Tag cloud generation error: {str(e)}")
        return {"error": "Failed to load tag cloud"}, 500