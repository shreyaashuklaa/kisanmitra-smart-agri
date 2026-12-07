import json
import os
from flask import Blueprint, current_app, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required
from app.extensions import db
from app.ml.livestock_model import predict_livestock_condition
from app.models import LivestockDiagnosis
from app.utils.uploads import save_uploaded_image
from app.utils.validators import clean_str

livestock_bp = Blueprint("livestock", __name__, url_prefix="/api/livestock")


@livestock_bp.post("/diagnose")
@jwt_required()
def diagnose():
    user_id = int(get_jwt_identity())

    if request.content_type and "multipart/form-data" in request.content_type:
        animal_type = clean_str(request.form.get("animal_type") or "Cattle", 60)
        raw_symptoms = request.form.get("symptoms", "[]")
        try:
            symptoms = json.loads(raw_symptoms)
        except json.JSONDecodeError:
            symptoms = [s.strip() for s in raw_symptoms.split(",") if s.strip()]
    else:
        data = request.get_json(silent=True) or {}
        animal_type = clean_str(data.get("animal_type") or "Cattle", 60)
        symptoms = data.get("symptoms") or []

    if not symptoms:
        return jsonify({"error": "Please select at least one symptom."}), 400

    image_path = None
    if "image" in request.files and request.files["image"].filename:
        try:
            image_path, _ = save_uploaded_image(request.files["image"], subfolder="livestock")
        except ValueError as exc:
            return jsonify({"error": str(exc)}), 400

    result = predict_livestock_condition(symptoms, current_app.config["ML_ARTIFACTS_DIR"])

    diag = LivestockDiagnosis(
        user_id=user_id,
        animal_type=animal_type,
        symptoms_json=json.dumps(symptoms),
        image_path=image_path,
        predicted_condition=result["predicted_condition"],
        confidence=result["confidence"],
        advice=result["advice"],
    )
    db.session.add(diag)
    db.session.commit()

    return jsonify({"diagnosis": diag.to_dict(), "model_note": result["model_note"]}), 201


@livestock_bp.get("/history")
@jwt_required()
def history():
    user_id = int(get_jwt_identity())
    rows = (
        LivestockDiagnosis.query.filter_by(user_id=user_id)
        .order_by(LivestockDiagnosis.created_at.desc())
        .limit(20)
        .all()
    )
    return jsonify({"history": [r.to_dict() for r in rows]}), 200


@livestock_bp.get("/metrics")
def metrics():
    path = os.path.join(current_app.config["ML_ARTIFACTS_DIR"], "livestock_metrics.json")
    if not os.path.exists(path):
        return jsonify({"status": "model_missing"}), 200
    with open(path, "r", encoding="utf-8") as f:
        return jsonify({"status": "ok", "metrics": json.load(f)}), 200
