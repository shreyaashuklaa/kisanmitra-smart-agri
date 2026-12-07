import json
from datetime import datetime
from flask import Blueprint, current_app, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required
from app.extensions import db
from app.ml.crop_recommender import load_states_data, recommend_crops
from app.models import RecommendationLog
from app.utils.validators import clean_str, parse_positive_float

recommend_bp = Blueprint("recommend", __name__, url_prefix="/api/recommend")


def detect_current_season():
    month = datetime.now().month
    if 6 <= month <= 10:
        return "Kharif"
    if month in (11, 12, 1, 2, 3):
        return "Rabi"
    return "Zaid"


@recommend_bp.get("/states")
def get_states():
    return jsonify({"states": load_states_data()}), 200


@recommend_bp.post("")
@jwt_required()
def recommend():
    user_id = int(get_jwt_identity())
    data = request.get_json(silent=True) or {}

    try:
        land_size = parse_positive_float(data.get("land_size_acres"), "Land size (acres)")
        budget = parse_positive_float(data.get("budget_inr"), "Budget (INR)")
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    if land_size > 5000:
        return jsonify({"error": "Land size cannot exceed 5,000 acres."}), 400

    soil_type = clean_str(data.get("soil_type") or "Alluvial", 60)
    water = clean_str(data.get("water_availability") or "Medium", 40)
    state = clean_str(data.get("state") or "Madhya Pradesh", 80)
    season = clean_str(data.get("season") or "Kharif", 40)
    if season.lower() == "auto":
        season = detect_current_season()

    result = recommend_crops(
        land_size,
        budget,
        soil_type,
        water,
        season,
        current_app.config["ML_ARTIFACTS_DIR"],
        state=state,
    )

    log = RecommendationLog(
        user_id=user_id,
        land_size_acres=land_size,
        budget_inr=budget,
        soil_type=soil_type,
        water_availability=water,
        state=state,
        season=season,
        recommended_crops_json=json.dumps(result["recommended_crops"]),
        estimated_cost=result["estimated_cost"],
        expected_yield=result["expected_yield"],
        expected_profit=result["expected_profit"],
    )
    db.session.add(log)
    db.session.commit()

    return jsonify({"recommendation": log.to_dict(), "details": result}), 201


@recommend_bp.get("/history")
@jwt_required()
def history():
    user_id = int(get_jwt_identity())
    rows = (
        RecommendationLog.query.filter_by(user_id=user_id)
        .order_by(RecommendationLog.created_at.desc())
        .limit(15)
        .all()
    )
    return jsonify({"history": [r.to_dict() for r in rows]}), 200
