from flask import Blueprint, jsonify, request
from flask_jwt_extended import create_access_token, get_jwt_identity, jwt_required
from app.extensions import bcrypt, db
from app.models import User
from app.utils.validators import clean_str, validate_email

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

VALID_ROLES = {"farmer", "buyer", "admin"}


@auth_bp.post("/register")
def register():
    data = request.get_json(silent=True) or {}
    name = clean_str(data.get("name"), 120)
    email = clean_str(data.get("email"), 150).lower()
    password = data.get("password") or ""
    role = clean_str(data.get("role") or "farmer", 20).lower()
    phone = clean_str(data.get("phone"), 20)
    state = clean_str(data.get("state"), 80)
    district = clean_str(data.get("district"), 80)
    village = clean_str(data.get("village"), 80)
    preferred_lang = clean_str(data.get("preferred_lang") or "en", 10).lower()

    if not name or len(name) < 2:
        return jsonify({"error": "Please enter your full name."}), 400
    if not validate_email(email):
        return jsonify({"error": "Please enter a valid email address."}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters."}), 400
    if role not in VALID_ROLES:
        return jsonify({"error": "Invalid role selected."}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({"error": "An account with this email already exists."}), 409

    pw_hash = bcrypt.generate_password_hash(password).decode("utf-8")
    user = User(
        name=name,
        email=email,
        phone=phone,
        password_hash=pw_hash,
        role=role,
        state=state,
        district=district,
        village=village,
        preferred_lang=preferred_lang if preferred_lang in {"en", "hi", "mr", "ta", "te"} else "en",
    )
    db.session.add(user)
    db.session.commit()

    token = create_access_token(identity=str(user.id))
    return jsonify({"access_token": token, "user": user.to_dict()}), 201


@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    email = clean_str(data.get("email"), 150).lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify({"error": "Email and password are required."}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not bcrypt.check_password_hash(user.password_hash, password):
        return jsonify({"error": "Invalid email or password."}), 401

    token = create_access_token(identity=str(user.id))
    return jsonify({"access_token": token, "user": user.to_dict()}), 200


@auth_bp.get("/me")
@jwt_required()
def me():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "User not found."}), 404
    return jsonify({"user": user.to_dict()}), 200


@auth_bp.put("/profile")
@jwt_required()
def update_profile():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "User not found."}), 404

    data = request.get_json(silent=True) or {}
    if "name" in data and clean_str(data["name"], 120):
        user.name = clean_str(data["name"], 120)
    if "district" in data:
        user.district = clean_str(data["district"], 80)
    if "village" in data:
        user.village = clean_str(data["village"], 80)
    if "state" in data:
        user.state = clean_str(data["state"], 80)
    if "crops" in data:
        user.crops = clean_str(data["crops"], 255)
    if "preferred_lang" in data:
        lang = clean_str(data["preferred_lang"], 10).lower()
        if lang in {"en", "hi", "mr", "ta", "te"}:
            user.preferred_lang = lang

    db.session.commit()
    return jsonify({"user": user.to_dict()}), 200
