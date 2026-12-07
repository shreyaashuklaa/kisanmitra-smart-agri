import json
import os
import joblib
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, f1_score
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline

ARTIFACTS_DIR = os.path.join(os.path.dirname(__file__), "artifacts")
os.makedirs(ARTIFACTS_DIR, exist_ok=True)

CROP_PROFILES = [
    ("Wheat", "Alluvial", "Medium", "Rabi", 12000, 18, 38000),
    ("Wheat", "Black", "Medium", "Rabi", 12500, 17, 36000),
    ("Soybean", "Black", "Medium", "Kharif", 11000, 9, 28000),
    ("Cotton", "Black", "Medium", "Kharif", 18000, 10, 42000),
    ("Paddy", "Alluvial", "High", "Kharif", 16000, 22, 44000),
    ("Chickpea", "Black", "Low", "Rabi", 9000, 8, 30000),
    ("Pearl Millet (Bajra)", "Sandy", "Low", "Kharif", 7000, 10, 20000),
    ("Mustard", "Sandy", "Low", "Rabi", 8500, 8, 29000),
    ("Maize", "Red", "Medium", "Kharif", 11500, 16, 31000),
    ("Groundnut", "Red", "Low", "Kharif", 13000, 11, 37000),
]


def build_dataset(n_per_profile=80, seed=42):
    rng = np.random.default_rng(seed)
    X_rows, y_labels = [], []
    for crop, soil, water, season, cost_acre, _, _ in CROP_PROFILES:
        for _ in range(n_per_profile):
            acres = float(rng.uniform(1.0, 10.0))
            budget = float(acres * cost_acre * rng.uniform(0.9, 1.5))
            X_rows.append([acres, budget, soil, water, season])
            y_labels.append(crop)
    return X_rows, y_labels


def train():
    X, y = build_dataset()
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    pre = ColumnTransformer(
        transformers=[
            ("cat", OneHotEncoder(handle_unknown="ignore"), [2, 3, 4]),
            ("num", "passthrough", [0, 1]),
        ]
    )
    pipe = Pipeline(
        steps=[
            ("prep", pre),
            ("clf", RandomForestClassifier(n_estimators=100, random_state=42)),
        ]
    )
    pipe.fit(X_train, y_train)
    preds = pipe.predict(X_test)

    metrics = {
        "accuracy": round(float(accuracy_score(y_test, preds)), 4),
        "f1_macro": round(float(f1_score(y_test, preds, average="macro")), 4),
    }

    joblib.dump(pipe, os.path.join(ARTIFACTS_DIR, "recommender_model.joblib"))
    with open(os.path.join(ARTIFACTS_DIR, "recommender_metrics.json"), "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)

    print("Recommender model trained:", metrics)


if __name__ == "__main__":
    train()
