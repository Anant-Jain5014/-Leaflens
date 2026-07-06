from flask import Blueprint, request
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity

from app.extensions import db, limiter
from app.models import Feedback
from app.utils.responses import success, error
from app.utils.validators import is_valid_email

bp = Blueprint("feedback", __name__, url_prefix="/api/feedback")


@bp.post("")
@limiter.limit("10 per hour")
def submit_feedback():
    body = request.get_json(silent=True) or {}
    name = (body.get("name") or "").strip()
    email = (body.get("email") or "").strip()
    message = (body.get("message") or "").strip()
    rating = body.get("rating")

    errors = {}
    if not message:
        errors["message"] = "Message is required."
    if email and not is_valid_email(email):
        errors["email"] = "Email looks invalid."
    if rating is not None and not (1 <= int(rating) <= 5):
        errors["rating"] = "Rating must be between 1 and 5."
    if errors:
        return error("Validation failed.", status=400, errors=errors, code="VALIDATION_ERROR")

    user_id = None
    try:
        verify_jwt_in_request(optional=True)
        identity = get_jwt_identity()
        user_id = int(identity) if identity else None
    except Exception:  # noqa: BLE001
        pass

    entry = Feedback(user_id=user_id, name=name or None, email=email or None, message=message, rating=rating)
    db.session.add(entry)
    db.session.commit()
    return success({"feedback": entry.to_dict()}, message="Thanks for your feedback!", status=201)
