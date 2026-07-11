# server/routes/resource_routes.py
from flask import request
from flask_restful import Resource
from app import api
from services.resource_service import (
    resource_getall_service,
    resource_post,
    resource_getbyid_services,
    resource_pathbyid_service,
    resource_deletebyid_service,    
)


class ResourceList(Resource):
    def get(self):
        return resource_getall_service()
    
    def post(self):
        return resource_post()
    
class ResourceDetail(Resource):
    def get(self,id):
        return resource_getbyid_services(id)
    
    def patch(self,id):
        return resource_pathbyid_service(id)
    def delete(self,id):
        return resource_deletebyid_service(id)
    
# api maps classes to api end points
api.add_resource(ResourceList, '/resources',endpoint='resources')
api.add_resource(ResourceDetail, '/resources/<int:id>',endpoint='resource_by_id')



# also peter u can do this bt its not a restful api
# @app.route('/resources/<int:id>', methods=['GET'])
# def get_resource(id):
#     return resource_getbyid_services(id)