import json
import os
import joblib
import numpy as np
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, f1_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DATA_PATH = os.path.join(BASE_DIR, "app", "data", "crop_economics_india.json")
ARTIFACTS_DIR = os.path.join(os.path.dirname(__file__), "artifacts")
os.makedirs(ARTIFACTS_DIR, exist_ok=True)


def build_dataset(crops_data, samples_per_combo=12, seed=42):
    rng = np.random.default_rng(seed)
    X_rows, y_labels = [], []
    for item in crops_data:
        cost_acre = sum(item["cost"].values())
        for zone in item["zones"]:
            for season in item["seasons"]:
                for soil in item["soils"]:
                    for water in item["water"]:
                        for _ in range(samples_per_combo):
                            acres = float(rng.uniform(0.5, 12.0))
                            budget = float(acres * cost_acre * rng.uniform(0.85, 1.6))
                            X_rows.append([acres, budget, zone, soil, water, season])
                            y_labels.append(item["crop"])
    return X_rows, y_labels


def train():
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        crops_data = json.load(f)

    X, y = build_dataset(crops_data)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    pre = ColumnTransformer(
        transformers=[
            ("cat", OneHotEncoder(handle_unknown="ignore"), [2, 3, 4, 5]),
            ("num", "passthrough", [0, 1]),
        ]
    )
    pipe = Pipeline(
        steps=[
            ("prep", pre),
            (
                "clf",
                RandomForestClassifier(
                    n_estimators=140,
                    max_depth=14,
                    min_samples_leaf=3,
                    random_state=42,
                ),
            ),
        ]
    )
    pipe.fit(X_train, y_train)
    preds = pipe.predict(X_test)

    acc = round(float(accuracy_score(y_test, preds)), 4)
    f1 = round(float(f1_score(y_test, preds, average="macro")), 4)

    metrics = {
        "accuracy": acc,
        "f1_macro": f1,
        "train_samples": len(X_train),
        "test_samples": len(X_test),
        "num_crops": len(crops_data),
    }

    joblib.dump(pipe, os.path.join(ARTIFACTS_DIR, "recommender_model.joblib"))
    with open(os.path.join(ARTIFACTS_DIR, "recommender_metrics.json"), "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)

    report_path = os.path.join(os.path.dirname(BASE_DIR), "MODEL_REPORT.md")
    with open(report_path, "w", encoding="utf-8") as f:
        f.write(
            f"# Crop Recommender — Model Report\n\n"
            f"- **Model:** Hybrid Rule-Based Filter + Scikit-learn `RandomForestClassifier`\n"
            f"- **Features:** `land_size_acres`, `budget_inr`, `agro_climatic_zone`, `soil_type`, `water_availability`, `season`\n"
            f"- **Crops Covered:** {len(crops_data)} Indian crops across 15 agro-climatic zones\n"
            f"- **Training Samples:** {len(X_train)} | **Test Samples:** {len(X_test)}\n"
            f"- **Test Accuracy:** {acc * 100:.2f}% | **Macro F1:** {f1 * 100:.2f}%\n\n"
            f"*Note: Because district-level historical yield datasets are not bundled, the RandomForest is trained on ICAR/DES zone-level agronomic profiles and combined with deterministic rule-based filtering for soil, water, season, and budget.*\n"
        )

    print("Recommender trained:", metrics)


if __name__ == "__main__":
    train()
