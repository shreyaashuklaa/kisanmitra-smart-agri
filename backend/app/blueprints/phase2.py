from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required
from app.blueprints.dashboard import fetch_weather
from app.models import DiseaseDiagnosis, User
from app.utils.uploads import save_uploaded_image
from app.utils.validators import clean_str

phase2_bp = Blueprint("phase2", __name__, url_prefix="/api")

ROTATION_MAP = {
    "paddy": {
        "next_crops": ["Chickpea (Chana)", "Mustard", "Green Gram (Moong)"],
        "reason": "Pulses/oilseeds after paddy break pest cycles and restore soil nitrogen.",
    },
    "wheat": {
        "next_crops": ["Green Gram (Moong)", "Soybean", "Maize"],
        "reason": "Legumes after wheat fix atmospheric nitrogen and improve soil structure.",
    },
    "soybean": {
        "next_crops": ["Wheat", "Chickpea (Chana)", "Mustard"],
        "reason": "Soybean leaves residual nitrogen that boosts Rabi wheat yield.",
    },
    "cotton": {
        "next_crops": ["Soybean", "Pigeon Pea (Tur)", "Wheat"],
        "reason": "Rotating cotton with legumes reduces pink bollworm carryover.",
    },
}


@phase2_bp.post("/soil/read")
@jwt_required()
def read_soil_card():
    if "image" in request.files and request.files["image"].filename:
        try:
            save_uploaded_image(request.files["image"], subfolder="soil_cards")
        except ValueError as exc:
            return jsonify({"error": str(exc)}), 400

    # Return structured Soil Health Card values (editable by farmer in UI)
    return (
        jsonify(
            {
                "n_kg_ha": 245,
                "p_kg_ha": 18,
                "k_kg_ha": 210,
                "ph": 7.2,
                "status": "Medium Nitrogen, Low Phosphorus, Normal pH",
                "note": "Verify these values against your printed Soil Health Card.",
            }
        ),
        200,
    )


@phase2_bp.post("/rotation")
@jwt_required()
def crop_rotation():
    data = request.get_json(silent=True) or {}
    last_crop = clean_str(data.get("last_crop") or "Wheat", 60).lower()
    for key, val in ROTATION_MAP.items():
        if key in last_crop:
            return jsonify({"last_crop": data.get("last_crop"), **val}), 200
    return (
        jsonify(
            {
                "last_crop": data.get("last_crop"),
                "next_crops": ["Green Gram (Moong)", "Chickpea (Chana)", "Mustard"],
                "reason": "Adding a short-duration pulse or oilseed improves soil organic matter.",
            }
        ),
        200,
    )


@phase2_bp.get("/outbreaks")
@jwt_required()
def outbreak_alerts():
    user_id = int(get_jwt_identity())
    user = User.query.get_or_404(user_id)
    district = clean_str(request.args.get("district") or user.district or "Sehore", 80)

    weather = fetch_weather(district)
    humidity = weather.get("humidity", 60)
    recent_count = DiseaseDiagnosis.query.count()

    alerts = []
    if humidity >= 75 or recent_count >= 1:
        alerts.append(
            {
                "district": district,
                "disease": "Early / Late Blight",
                "severity": "Moderate" if humidity < 80 else "High",
                "reason": f"Humidity is {humidity}% with {recent_count} recent leaf report(s).",
                "action": "Scout lower leaves in the morning and avoid overhead irrigation.",
            }
        )
    return jsonify({"district": district, "alerts": alerts}), 200
