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