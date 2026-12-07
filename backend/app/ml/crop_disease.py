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


def annotate_leaf_lesions(image_path, label):
    """Draw bounding boxes around detected yellow/brown/dark lesion regions and save annotated image."""
    img = cv2.imread(image_path)
    if img is None:
        return None
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    yellow = cv2.inRange(hsv, (18, 40, 60), (32, 255, 255))
    brown = cv2.inRange(hsv, (5, 40, 30), (18, 255, 200))
    dark = cv2.inRange(hsv, (0, 0, 0), (180, 255, 45))
    lesion_mask = cv2.bitwise_or(yellow, cv2.bitwise_or(brown, dark))

    kernel = np.ones((5, 5), np.uint8)
    lesion_mask = cv2.morphologyEx(lesion_mask, cv2.MORPH_CLOSE, kernel)
    contours, _ = cv2.findContours(lesion_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    h, w = img.shape[:2]
    min_area = (h * w) * 0.004
    boxes = sorted(
        [cv2.boundingRect(c) for c in contours if cv2.contourArea(c) > min_area],
        key=lambda b: b[2] * b[3],
        reverse=True,
    )[:4]

    for x, y, bw, bh in boxes:
        cv2.rectangle(img, (x, y), (x + bw, y + bh), (22, 185, 250), 3)
        cv2.rectangle(img, (x, max(0, y - 24)), (min(w, x + 220), y), (22, 185, 250), -1)
        cv2.putText(
            img,
            label[:24],
            (x + 6, max(16, y - 6)),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.5,
            (20, 20, 20),
            2,
        )

    base, ext = os.path.splitext(image_path)
    out_path = f"{base}_annotated.jpg"
    cv2.imwrite(out_path, img)
    return out_path


def extract_cv_features(image_path):
    """Extract OpenCV HSV color ratios and Canny edge density from a 224x224 leaf image."""
    img = cv2.imread(image_path)
    if img is None:
        raise ValueError("Unable to decode uploaded image.")
    img = cv2.GaussianBlur(img, (3, 3), 0)
    img = cv2.resize(img, (224, 224), interpolation=cv2.INTER_AREA)
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    total = 224 * 224

    green_mask = cv2.inRange(hsv, (32, 35, 35), (88, 255, 255))
    yellow_mask = cv2.inRange(hsv, (18, 40, 60), (32, 255, 255))
    brown_mask = cv2.inRange(hsv, (5, 40, 30), (18, 255, 200))
    dark_mask = cv2.inRange(hsv, (0, 0, 0), (180, 255, 45))
    white_mask = cv2.inRange(hsv, (0, 0, 195), (180, 45, 255))

    edges = cv2.Canny(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY), 80, 180)
    return np.array(
        [
            [
                float(np.count_nonzero(green_mask)) / total,
                float(np.count_nonzero(yellow_mask)) / total,
                float(np.count_nonzero(brown_mask)) / total,
                float(np.count_nonzero(dark_mask)) / total,
                float(np.count_nonzero(white_mask)) / total,
                float(np.count_nonzero(edges)) / total,
            ]
        ]
    )


def predict_crop_disease(image_path, artifacts_dir):
    keras_path = os.path.join(artifacts_dir, "crop_disease_mobilenetv2.keras")
    cv_path = os.path.join(artifacts_dir, "leaf_cv_model.joblib")
    metrics = get_disease_metrics(artifacts_dir)

    tensor = preprocess_image(image_path)

    if os.path.exists(keras_path) and metrics:
        import tensorflow as tf

        model = tf.keras.models.load_model(keras_path)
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

    if os.path.exists(cv_path):
        import joblib

        clf = joblib.load(cv_path)
        feats = extract_cv_features(image_path)
        probs = clf.predict_proba(feats)[0]
        idx = int(np.argmax(probs))
        label = str(clf.classes_[idx])
        confidence = round(float(probs[idx]) * 100, 2)
        treatment, prevention = lookup_advice(label.lower().replace(" ", "_"))
        annotate_leaf_lesions(image_path, label)
        return {
            "status": "ok",
            "predicted_disease": label,
            "confidence": confidence,
            "treatment": treatment,
            "prevention": prevention,
        }

    return {
        "status": "model_missing",
        "error": (
            "No leaf disease model found. Run train_leaf_cv.py or train_crop_disease.py."
        ),
    }
