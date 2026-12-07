from functools import wraps
from flask import jsonify
from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request
from app.models import User


def role_required(*allowed_roles):
    """Ensure the authenticated user has one of the allowed roles."""

    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            verify_jwt_in_request()
            user_id = int(get_jwt_identity())
            user = User.query.get(user_id)
            if not user:
                return jsonify({"error": "User account not found."}), 401
            if allowed_roles and user.role not in allowed_roles:
                return jsonify({"error": "You do not have permission for this action."}), 403
            return fn(*args, **kwargs)

        return wrapper

    return decorator
