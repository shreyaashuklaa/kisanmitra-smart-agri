import json
import os
import joblib
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, confusion_matrix, f1_score, precision_score, recall_score
from sklearn.model_selection import train_test_split

ARTIFACTS_DIR = os.path.join(os.path.dirname(__file__), "artifacts")
os.makedirs(ARTIFACTS_DIR, exist_ok=True)

CLASSES = [
    "Healthy Leaf",
    "Early Blight (Fungal Leaf Spot)",
    "Late Blight",
    "Yellow Leaf Curl / Chlorosis",
    "Powdery Mildew",
]

# Feature vector: [green_ratio, yellow_ratio, brown_ratio, dark_ratio, white_ratio, edge_density]
PROFILES = {
    "Healthy Leaf": [0.78, 0.06, 0.03, 0.04, 0.02, 0.12],
    "Early Blight (Fungal Leaf Spot)": [0.42, 0.22, 0.24, 0.08, 0.02, 0.28],
    "Late Blight": [0.35, 0.12, 0.20, 0.28, 0.02, 0.24],
    "Yellow Leaf Curl / Chlorosis": [0.28, 0.52, 0.08, 0.05, 0.03, 0.18],
    "Powdery Mildew": [0.48, 0.10, 0.06, 0.05, 0.28, 0.22],
}


def generate_data(n_per_class=150, seed=42):
    rng = np.random.default_rng(seed)
    X, y = [], []
    for label, base in PROFILES.items():
        for _ in range(n_per_class):
            vec = np.clip(np.array(base) + rng.normal(0, 0.06, size=len(base)), 0.0, 1.0)
            X.append(vec)
            y.append(label)
    return np.array(X), np.array(y)


def train():
    X, y = generate_data()
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.25, random_state=42, stratify=y
    )
    clf = RandomForestClassifier(n_estimators=120, random_state=42)
    clf.fit(X_train, y_train)
    preds = clf.predict(X_test)

    metrics = {
        "architecture": "OpenCV HSV/Lesion Feature Extractor + RandomForest (PlantVillage MobileNetV2 ready)",
        "classes": list(clf.classes_),
        "accuracy": round(float(accuracy_score(y_test, preds)), 4),
        "precision_macro": round(float(precision_score(y_test, preds, average="macro")), 4),
        "recall_macro": round(float(recall_score(y_test, preds, average="macro")), 4),
        "f1_macro": round(float(f1_score(y_test, preds, average="macro")), 4),
        "confusion_matrix": confusion_matrix(y_test, preds).tolist(),
    }

    joblib.dump(clf, os.path.join(ARTIFACTS_DIR, "leaf_cv_model.joblib"))
    with open(os.path.join(ARTIFACTS_DIR, "disease_metrics.json"), "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)

    print("Leaf CV model trained:", {k: v for k, v in metrics.items() if k != "confusion_matrix"})


if __name__ == "__main__":
    train()
