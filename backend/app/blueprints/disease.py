from flask import Blueprint, current_app, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required
from app.extensions import db
from app.ml.crop_disease import get_disease_metrics, predict_crop_disease
from app.models import DiseaseDiagnosis
from app.utils.uploads import save_uploaded_image
from app.utils.validators import clean_str

disease_bp = Blueprint("disease", __name__, url_prefix="/api/disease")


@disease_bp.post("/predict")
@jwt_required()
def predict():
    user_id = int(get_jwt_identity())
    crop_type = clean_str(request.form.get("crop_type") or "Unknown", 80)

    if "image" not in request.files or not request.files["image"].filename:
        return jsonify({"error": "Please upload a leaf image."}), 400

    try:
        rel_path, full_path = save_uploaded_image(request.files["image"], subfolder="diseases")
        result = predict_crop_disease(full_path, current_app.config["ML_ARTIFACTS_DIR"])
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    if result["status"] == "model_missing":
        return jsonify({"error": result["error"], "status": "model_missing", "image_path": rel_path}), 503

    diag = DiseaseDiagnosis(
        user_id=user_id,
        crop_type=crop_type,
        image_path=rel_path,
        predicted_disease=result["predicted_disease"],
        confidence=result["confidence"],
        treatment=result["treatment"],
        prevention=result["prevention"],
    )
    db.session.add(diag)
    db.session.commit()

    annotated_rel = rel_path.rsplit(".", 1)[0] + "_annotated.jpg"
    return jsonify({"diagnosis": diag.to_dict(), "annotated_image_path": annotated_rel}), 201


@disease_bp.get("/history")
@jwt_required()
def history():
    user_id = int(get_jwt_identity())
    rows = (
        DiseaseDiagnosis.query.filter_by(user_id=user_id)
        .order_by(DiseaseDiagnosis.created_at.desc())
        .limit(20)
        .all()
    )
    return jsonify({"history": [r.to_dict() for r in rows]}), 200


@disease_bp.get("/metrics")
def metrics():
    data = get_disease_metrics(current_app.config["ML_ARTIFACTS_DIR"])
    if not data:
        return (
            jsonify(
                {
                    "status": "model_missing",
                    "message": "No trained PlantVillage metrics found yet. Run train_crop_disease.py or Crop_Disease_Colab.ipynb.",
                }
            ),
            200,
        )
    return jsonify({"status": "ok", "metrics": data}), 200
