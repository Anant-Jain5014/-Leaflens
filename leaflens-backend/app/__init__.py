import os
from flask import Flask
from werkzeug.exceptions import HTTPException
from dotenv import load_dotenv

load_dotenv()

from app.config import Config
from app.extensions import db, migrate, jwt, cors, limiter
from app.utils.responses import error


def create_app(config_class=Config):
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_object(config_class)

    os.makedirs(app.config.get("UPLOAD_FOLDER", "instance/uploads"), exist_ok=True)

    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    cors.init_app(app, resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}})
    limiter.init_app(app)

    from app.routes.auth import bp as auth_bp, is_token_revoked
    from app.routes.plants import bp as plants_bp
    from app.routes.users import bp as users_bp
    from app.routes.admin import bp as admin_bp
    from app.routes.feedback import bp as feedback_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(plants_bp)
    app.register_blueprint(users_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(feedback_bp)

    jwt.token_in_blocklist_loader(is_token_revoked)

    # Chapter 9.8 — Error Codes: standardized JSON errors for common HTTP failures
    @app.errorhandler(400)
    def bad_request(e):
        return error("Bad request.", status=400, code="BAD_REQUEST")

    @app.errorhandler(401)
    def unauthorized(e):
        return error("Authentication required.", status=401, code="UNAUTHORIZED")

    @app.errorhandler(403)
    def forbidden(e):
        return error("You don't have permission to do that.", status=403, code="FORBIDDEN")

    @app.errorhandler(404)
    def not_found(e):
        return error("Resource not found.", status=404, code="NOT_FOUND")

    @app.errorhandler(413)
    def too_large(e):
        return error("Upload is too large.", status=413, code="FILE_TOO_LARGE")

    @app.errorhandler(429)
    def rate_limited(e):
        return error("Too many requests. Please slow down.", status=429, code="RATE_LIMITED")

    @app.errorhandler(500)
    def server_error(e):
        app.logger.exception("Unhandled server error")
        return error("Something went wrong on our end.", status=500, code="SERVER_ERROR")

    @app.errorhandler(HTTPException)
    def handle_http_exception(e):
        return error(e.description or e.name, status=e.code, code=e.name.upper().replace(" ", "_"))

    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    return app


@jwt.expired_token_loader
def expired_token_callback(jwt_header, jwt_payload):
    return error("Your session has expired. Please sign in again.", status=401, code="TOKEN_EXPIRED")


@jwt.invalid_token_loader
def invalid_token_callback(reason):
    return error("Invalid authentication token.", status=401, code="INVALID_TOKEN")


@jwt.unauthorized_loader
def missing_token_callback(reason):
    return error("Authentication token is required.", status=401, code="TOKEN_MISSING")


@jwt.revoked_token_loader
def revoked_token_callback(jwt_header, jwt_payload):
    return error("This session has been logged out.", status=401, code="TOKEN_REVOKED")
