from functools import wraps
from flask_jwt_extended import verify_jwt_in_request, get_jwt
from app.utils.responses import error


def admin_required():
    """Chapter 11 — Role Based Access, Admin Only Pages/Protected APIs."""

    def wrapper(fn):
        @wraps(fn)
        def decorated(*args, **kwargs):
            verify_jwt_in_request()
            claims = get_jwt()
            if claims.get("role") != "admin":
                return error("Admin privileges required.", status=403, code="FORBIDDEN")
            return fn(*args, **kwargs)

        return decorated

    return wrapper
