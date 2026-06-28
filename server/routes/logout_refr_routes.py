# server/routes/logout_refr.py

from flask_jwt_extended import jwt_required, get_jwt, get_jwt_identity, create_access_token
from flask_restful import Resource
from models.token_blocklist import TokenBlocklist
from extensions import db
from app import api
from datetime import datetime, timezone

class Logout(Resource):
    @jwt_required(verify_type=False) # Allows both access and refresh tokens to hit this endpoint
    def post(self):
        jwt_payload = get_jwt()
        jti = jwt_payload["jti"]
        token_type = jwt_payload["type"]
        
        # Convert JWT exp timestamp to a timezone-aware datetime object
        expires_at = datetime.fromtimestamp(jwt_payload["exp"], tz=timezone.utc)

        # Check if already blacklisted to avoid unique constraint crashes
        exists = TokenBlocklist.query.filter_by(jti=jti).first()
        if not exists:
            blocked_token = TokenBlocklist(
                jti=jti,
                token_type=token_type,
                expires_at=expires_at
            )
            db.session.add(blocked_token)
            db.session.commit()

        return {"message": f"{token_type.capitalize()} token revoked successfully"}, 200


class Refresh(Resource):
    @jwt_required(refresh=True)
    def post(self):
        user_id = get_jwt_identity()
        new_access_token = create_access_token(identity=user_id)

        return {"access_token": new_access_token}, 200
    
api.add_resource(Logout, '/logout')

api.add_resource(Refresh, '/refresh')
