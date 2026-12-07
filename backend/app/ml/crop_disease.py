import json
import os
import cv2
import numpy as np

TREATMENT_GUIDE = {
    "early_blight": (
        "Spray Mancozeb 75% WP (2.5 g/litre) or Chlorothalonil at 10-day intervals.",
        "Remove lower infected leaves, avoid overhead irrigation, and rotate crops.",
    ),
    "late_blight": (
        "Apply Metalaxyl + Mancozeb (2 g/litre) immediately when wet weather favors spread.",
        "Ensure good field drainage and use disease-free certified seed tubers/seedlings.",
    ),
    "healthy": (
        "No fungicide needed. Continue balanced nutrition and regular scouting.",
        "Maintain proper plant spacing and clean field bunds.",
    ),
    "default": (
        "Consult your local Krishi Vigyan Kendra (KVK) for targeted fungicide/bactericide dosage.",
        "Isolate heavily affected plants, sanitize tools, and avoid excess nitrogen.",
    ),
}


def preprocess_image(image_path):
    """OpenCV preprocessing: 224x224 resize, 3x3 Gaussian blur, RGB [0,1] normalization."""
    img = cv2.imread(image_path)
    if img is None:
        raise ValueError("Unable to decode uploaded image.")
    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    img = cv2.GaussianBlur(img, (3, 3), 0)
    img = cv2.resize(img, (224, 224), interpolation=cv2.INTER_AREA)
    return np.expand_dims(img.astype(np.float32) / 255.0, axis=0)


def lookup_advice(label):
    lower = label.lower()
    if "healthy" in lower:
        return TREATMENT_GUIDE["healthy"]
    if "early_blight" in lower:
        return TREATMENT_GUIDE["early_blight"]
    if "late_blight" in lower:
        return TREATMENT_GUIDE["late_blight"]
    return TREATMENT_GUIDE["default"]


def get_disease_metrics(artifacts_dir):
    metrics_path = os.path.join(artifacts_dir, "disease_metrics.json")
    if not os.path.exists(metrics_path):
        return None
    with open(metrics_path, "r", encoding="utf-8") as f:
        return json.load(f)


def predict_crop_disease(image_path, artifacts_dir):
    model_path = os.path.join(artifacts_dir, "crop_disease_mobilenetv2.keras")
    metrics = get_disease_metrics(artifacts_dir)

    # Always run OpenCV preprocessing to validate image integrity
    tensor = preprocess_image(image_path)

    if not os.path.exists(model_path) or not metrics:
        return {
            "status": "model_missing",
            "error": (
                "Crop disease CNN weights (crop_disease_mobilenetv2.keras) are not trained yet. "
                "Run backend/ml_training/train_crop_disease.py with the PlantVillage dataset "
                "or use Crop_Disease_Colab.ipynb and place the artifacts in backend/ml_training/artifacts/."
            ),
        }

    import tensorflow as tf

    model = tf.keras.models.load_model(model_path)
    probs = model.predict(tensor, verbose=0)[0]
    idx = int(np.argmax(probs))
    classes = metrics["classes"]
    predicted_label = classes[idx].replace("___", " — ").replace("_", " ")
    confidence = round(float(probs[idx]) * 100, 2)
    treatment, prevention = lookup_advice(classes[idx])

    return {
        "status": "ok",
        "predicted_disease": predicted_label,
        "confidence": confidence,
        "treatment": treatment,
        "prevention": prevention,
    }
