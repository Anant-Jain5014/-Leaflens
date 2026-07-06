from flask import Blueprint, request, current_app
from flask_jwt_extended import (
    create_access_token,
    create_refresh_token,
    jwt_required,
    get_jwt_identity,
    get_jwt,
)
from app.extensions import db, limiter
from app.models import User
from app.services.google_auth import verify_google_token
from app.utils.responses import success, error
from app.utils.validators import is_valid_email, is_valid_password

bp = Blueprint("auth", __name__, url_prefix="/api/auth")

# Simple in-memory denylist for logged-out tokens (Chapter 11 — Session Timeout).
# A production deployment would back this with Redis.
_revoked_jti = set()


def _tokens_for(user):
    claims = {"role": user.role}
    access = create_access_token(identity=str(user.id), additional_claims=claims)
    refresh = create_refresh_token(identity=str(user.id), additional_claims=claims)
    return access, refresh


@bp.post("/register")
@limiter.limit("10 per hour")
def register():
    body = request.get_json(silent=True) or {}
    name = (body.get("name") or "").strip()
    email = (body.get("email") or "").strip().lower()
    password = body.get("password") or ""

    errors = {}
    if not name:
        errors["name"] = "Name is required."
    if not is_valid_email(email):
        errors["email"] = "A valid email is required."
    if not is_valid_password(password):
        errors["password"] = "Password must be at least 8 characters."
    if errors:
        return error("Validation failed.", status=400, errors=errors, code="VALIDATION_ERROR")

    if User.query.filter_by(email=email).first():
        return error("An account with this email already exists.", status=400, code="EMAIL_TAKEN")

    user = User(name=name, email=email, role="user")
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    access, refresh = _tokens_for(user)
    return success(
        {"user": user.to_dict(), "accessToken": access, "refreshToken": refresh},
        message="Account created.",
        status=201,
    )


@bp.post("/login")
@limiter.limit("20 per hour")
def login():
    body = request.get_json(silent=True) or {}
    email = (body.get("email") or "").strip().lower()
    password = body.get("password") or ""

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return error("Invalid email or password.", status=401, code="INVALID_CREDENTIALS")
    if user.status == "suspended":
        return error("This account has been suspended.", status=403, code="ACCOUNT_SUSPENDED")

    access, refresh = _tokens_for(user)
    return success({"user": user.to_dict(), "accessToken": access, "refreshToken": refresh})


@bp.post("/google-login")
@limiter.limit("20 per hour")
def google_login():
    body = request.get_json(silent=True) or {}
    token = body.get("token")
    if not token:
        return error("Missing Google ID token.", status=400, code="VALIDATION_ERROR")

    try:
        info = verify_google_token(token, current_app.config["GOOGLE_CLIENT_ID"])
    except ValueError as exc:
        return error(str(exc), status=401, code="GOOGLE_AUTH_FAILED")

    user = User.query.filter_by(google_id=info["google_id"]).first()
    if not user:
        user = User.query.filter_by(email=info["email"]).first()
    if not user:
        user = User(name=info["name"], email=info["email"], google_id=info["google_id"], role="user")
        db.session.add(user)
    elif not user.google_id:
        user.google_id = info["google_id"]
    db.session.commit()

    if user.status == "suspended":
        return error("This account has been suspended.", status=403, code="ACCOUNT_SUSPENDED")

    access, refresh = _tokens_for(user)
    return success({"user": user.to_dict(), "accessToken": access, "refreshToken": refresh})


@bp.post("/refresh")
@jwt_required(refresh=True)
def refresh():
    identity = get_jwt_identity()
    claims = get_jwt()
    user = db.session.get(User, int(identity))
    if not user:
        return error("User no longer exists.", status=404, code="NOT_FOUND")
    access = create_access_token(identity=identity, additional_claims={"role": claims.get("role", user.role)})
    return success({"accessToken": access})


@bp.post("/logout")
@jwt_required()
def logout():
    jti = get_jwt()["jti"]
    _revoked_jti.add(jti)
    return success(message="Logged out.")


def is_token_revoked(jwt_header, jwt_payload):  # noqa: ARG001 — required signature
    return jwt_payload["jti"] in _revoked_jti
