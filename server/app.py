from flask import Flask, make_response, send_from_directory,jsonify,request, render_template
from flask_sqlalchemy import SQLAlchemy
from flask_restful import Api, Resource
from flask_migrate import Migrate
from flask_socketio import SocketIO





from config import Config
from marshmallow import ValidationError
from datetime import timedelta
from flask_jwt_extended import jwt_required
from extensions import db, ma, jwt, bcrypt, cors
import models 
from tasks import prune_expired_tokens
from flask_apscheduler import APScheduler



app = Flask(__name__,
    static_url_path='',
    static_folder='../client/dist',
    template_folder='../client/dist'
            )
app.config.from_object(Config)
socketio = SocketIO(app, cors_allowed_origins="*")



db.init_app(app)
ma.init_app(app)
jwt.init_app(app)
bcrypt.init_app(app)
cors.init_app(app, resources={r"/api/*": {"origins": "http://localhost:5173"}}, supports_credentials=True)
api = Api(app)
migrate = Migrate(app, db)


scheduler = APScheduler()

# Optional configurations
app.config['SCHEDULER_API_ENABLED'] = False

scheduler.init_app(app)
scheduler.start()

# Schedule the task to run automatically every 24 hours
@scheduler.task('interval', id='prune_tokens_job', hours=24)
def scheduled_prune():
    # APScheduler runs tasks outside the request context, 
    # so we wrap it in an app context to let SQLAlchemy talk to the DB safely.
    with app.app_context():
        prune_expired_tokens()





# so the api.add_resource() lines actually execute!
import routes.auth_routes
import routes.logout_refr_routes
import routes.roles_routes