import json
import os
import joblib
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score
from sklearn.model_selection import train_test_split

ARTIFACTS_DIR = os.path.join(os.path.dirname(__file__), "artifacts")
os.makedirs(ARTIFACTS_DIR, exist_ok=True)

SYMPTOMS = [
    "high_fever",
    "mouth_blisters",
    "excessive_salivation",
    "lameness_hoof_lesions",
    "udder_swelling",
    "clotted_milk",
    "skin_nodules",
    "nasal_discharge",
    "bloated_abdomen",
    "loss_of_appetite",
    "diarrhea",
    "labored_breathing",
]

CONDITION_PROFILES = {
    "Foot and Mouth Disease (FMD)": [1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 0, 0],
    "Mastitis": [1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0],
    "Lumpy Skin Disease (LSD)": [1, 0, 0, 0, 0, 0, 1, 1, 0, 1, 0, 0],
    "Haemorrhagic Septicaemia (HS)": [1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 1],
    "Bloat (Tympany)": [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1],
    "Parasitic Gastroenteritis": [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0],
}


def generate_dataset(samples_per_class=120, seed=42):
    rng = np.random.default_rng(seed)
    X, y = [], []
    for label, base_vec in CONDITION_PROFILES.items():
        for _ in range(samples_per_class):
            vec = np.array(base_vec, dtype=float)
            # Flip 1 symptom with small probability to simulate real field variation
            if rng.random() < 0.25:
                idx = rng.integers(0, len(SYMPTOMS))
                vec[idx] = 1.0 - vec[idx]
            X.append(vec)
            y.append(label)
    return np.array(X), np.array(y)


def train():
    X, y = generate_dataset()
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.25, random_state=42, stratify=y
    )

    clf = RandomForestClassifier(n_estimators=120, random_state=42)
    clf.fit(X_train, y_train)
    preds = clf.predict(X_test)

    metrics = {
        "model_type": "Symptom-based RandomForestClassifier (no image dataset used)",
        "accuracy": round(float(accuracy_score(y_test, preds)), 4),
        "precision_macro": round(float(precision_score(y_test, preds, average="macro")), 4),
        "recall_macro": round(float(recall_score(y_test, preds, average="macro")), 4),
        "f1_macro": round(float(f1_score(y_test, preds, average="macro")), 4),
        "symptoms": SYMPTOMS,
        "classes": list(CONDITION_PROFILES.keys()),
    }

    joblib.dump(clf, os.path.join(ARTIFACTS_DIR, "livestock_model.joblib"))
    with open(os.path.join(ARTIFACTS_DIR, "livestock_metrics.json"), "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)

    print("Livestock model trained:", metrics)


if __name__ == "__main__":
    train()
