# server/schemas/resource/Schema.py
# every schema has this import
from app import ma
from models import Resource


from models import Download

# these import meant for this file alone
from schemas.subjectSchema import SubjectSchema
from schemas.userminiSchema import UserMiniSchema
from schemas.classmodelSchema import ClassModelSchema
from schemas.downloadSchema import DownloadSchema
from schemas.resource_tagSchema import ResourceTagSchema
from schemas.resource_viewSchema import ResourceViewSchema

class ResourceSchema(ma.SQLAlchemySchema):
    class Meta:
        model = Resource
        load_instance =True
    

    id = ma.auto_field(dump_only=True)
    title = ma.auto_field()
    description = ma.auto_field()
    file_name = ma.auto_field()
    #  REMOVE file_path (security risk)
    # file_path = ma.auto_field()
    file_size = ma.auto_field()
    file_type = ma.auto_field()
    resource_type = ma.auto_field()
    status = ma.auto_field()

    # ✅ keep foreign keys (important) should i make the foreignKey required and load_only it shouldnt dump the id
    subject_id = ma.Integer(required=True, load_only=True)
    class_id = ma.Integer(required=True, load_only=True)
    uploaded_by = ma.Integer(required=True, load_only=True)
    created_at = ma.auto_field(dump_only=True)
    updated_at = ma.auto_field(dump_only=True)
    
    # ✅ CLEAN relationships (nested, limited)
    subject = ma.Nested(SubjectSchema, dump_only=True, only=("name",))
    school_class = ma.Nested("ClassModelSchema", dump_only=True, only=("id", "name"))
    uploader = ma.Nested(UserMiniSchema, dump_only=True)

    # ✅ collections → limit fields
    downloads = ma.Nested("DownloadSchema", many=True, dump_only=True, only=("id",))
    resource_tags = ma.Nested('ResourceTagSchema', many=True, dump_only=True, only=("id", "tag"))
    resource_views = ma.Nested('ResourceViewSchema', many=True, dump_only=True, only=("id",))

    downloads_count = ma.Method("get_downloads_count")
    def get_downloads_count(self, obj):
        return len(obj.downloads)
    


    #  remind me letter to put it in services soon
    # from sqlalchemy import func

    # Resource.query.with_entities(
    #     Resource,
    #     func.count(Download.id).label("downloads_count")
    # ).join(Download).group_by(Resource.id)


    url = ma.Hyperlinks(
        {
            "self": ma.URLFor(
                'resource_by_id',
                values = dict(id='<id>')
            ),
            "collection" : ma.URLFor('resources'),
        }
    )

resource_schema = ResourceSchema()
resources_schema = ResourceSchema(many=True)


# peter notes.... why the imported schemas some have ""quotes in them some dont
# eg downloads = ma.Nested("DownloadSchema") = we are avoiding circular imports

#  # resourceSchema.py
# from downloadSchema import DownloadSchema

# # downloadSchema.py
# from resourceSchema import ResourceSchema
# BOOM → circular import crash

# HOW MARSHMALLOW FIXES IT

# When you do:

# ma.Nested("DownloadSchema")

# 👉 Marshmallow says:

# “I’ll resolve this later when everything is loaded”

# ✔ avoids circular import
# ✔ lazy resolution

# PRO TIP (ADVANCED BUT USEFUL)

# You can combine BOTH:

# downloads = ma.Nested("DownloadSchema", many=True, only=("id",))

# 👉 lazy + controlled + safe