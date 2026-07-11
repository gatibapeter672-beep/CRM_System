# server/schemas/adm_dashboard_analyticsSchema.py
# server/schemas/adm_dashboard_analyticsSchema.py
from app import ma

class MaterialAnalyticsSchema(ma.Schema):
    class Meta:
        ordered = True

    resource_id = ma.Integer(dump_only=True)
    title = ma.String(dump_only=True)
    download_count = ma.Integer(dump_only=True)
    subject_name = ma.String(dump_only=True)
    class_name = ma.String(dump_only=True)

class CurriculumGapSchema(ma.Schema):
    class Meta:
        ordered = True

    class_id = ma.Integer(dump_only=True)
    class_name = ma.String(dump_only=True)
    subject_id = ma.Integer(dump_only=True)
    subject_name = ma.String(dump_only=True)
    gap_type = ma.String(dump_only=True)  # e.g., "MISSING_NOTES", "UNLINKED_SUBJECT"

class SecurityAuditSchema(ma.Schema):
    class Meta:
        ordered = True

    user_id = ma.Integer(dump_only=True)
    username = ma.String(dump_only=True)
    email = ma.String(dump_only=True)
    is_active = ma.Boolean(dump_only=True)
    last_login = ma.DateTime(format="%Y-%m-%d %H:%M:%S", dump_only=True)

# --- NEW SENIOR SCHEMAS FOR CLEAN DATA EXTRACTION ---

class SystemHealthSchema(ma.Schema):
    class Meta:
        ordered = True
        
    blocked_tokens = ma.Integer(dump_only=True)
    status = ma.String(dump_only=True)

class DashboardOverviewSchema(ma.Schema):
    class Meta:
        ordered = True

    teachers = ma.Integer(dump_only=True)
    students = ma.Integer(dump_only=True)
    system_health = ma.Nested(SystemHealthSchema, dump_only=True)

class TokenEventSchema(ma.Schema):
    class Meta:
        ordered = True

    user_id = ma.Integer(dump_only=True)
    jti = ma.String(dump_only=True)
    timestamp = ma.DateTime(attribute="created_at", format="%Y-%m-%d %H:%M:%S", dump_only=True)

class SecurityAuditResponseSchema(ma.Schema):
    class Meta:
        ordered = True

    inactive_users = ma.Nested(SecurityAuditSchema, many=True, dump_only=True)
    token_events = ma.Nested(TokenEventSchema, many=True, dump_only=True)

class TagCloudSchema(ma.Schema):
    class Meta:
        ordered = True

    tag_id = ma.Integer(dump_only=True)
    tag_name = ma.String(dump_only=True)
    usage_count = ma.Integer(dump_only=True)


# Initialize explicit instances for production reuse
material_analytics_schema = MaterialAnalyticsSchema(many=True)
curriculum_gap_schema = CurriculumGapSchema(many=True)
dashboard_overview_schema = DashboardOverviewSchema()
security_audit_response_schema = SecurityAuditResponseSchema()
tag_cloud_schema = TagCloudSchema(many=True)
security_audit_schema = SecurityAuditSchema(many=True)