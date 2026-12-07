import json
import os
import joblib
import numpy as np

ADVICE_MAP = {
    "Foot and Mouth Disease (FMD)": (
        "Isolate affected animal immediately, wash mouth/hoof lesions with 1% potassium permanganate, "
        "provide soft mash feed, and contact your block veterinary officer for FMD vaccination/care."
    ),
    "Mastitis": (
        "Milk affected quarter last, apply warm/cold compress as advised by a vet, keep bedding dry, "
        "and get a California Mastitis Test (CMT) + antibiotic sensitivity check."
    ),
    "Lumpy Skin Disease (LSD)": (
        "Quarantine animal from herd, control flies/mosquitoes, clean skin nodules with antiseptic, "
        "and consult a veterinarian for supportive anti-inflammatory treatment."
    ),
    "Haemorrhagic Septicaemia (HS)": (
        "Urgent veterinary attention required. Keep animal in shade with clean water and arrange "
        "immediate antibiotic therapy through your nearest veterinary hospital."
    ),
    "Bloat (Tympany)": (
        "Keep animal standing and walking gently; withhold green leguminous fodder temporarily. "
        "Veterinary trocarization or anti-foaming drench may be needed if abdomen is tight."
    ),
    "Parasitic Gastroenteritis": (
        "Collect fecal sample for vet deworming schedule, provide clean drinking water, "
        "and avoid grazing on waterlogged pasture early morning."
    ),
}

_cached_model = None


def predict_livestock_condition(selected_symptoms, artifacts_dir):
    global _cached_model
    model_path = os.path.join(artifacts_dir, "livestock_model.joblib")
    metrics_path = os.path.join(artifacts_dir, "livestock_metrics.json")

    if not os.path.exists(model_path) or not os.path.exists(metrics_path):
        raise FileNotFoundError("Livestock model artifacts missing. Run train_livestock.py first.")

    with open(metrics_path, "r", encoding="utf-8") as f:
        metrics = json.load(f)

    if _cached_model is None:
        _cached_model = joblib.load(model_path)

    symptom_order = metrics["symptoms"]
    vec = np.array([[1.0 if s in selected_symptoms else 0.0 for s in symptom_order]])
    probs = _cached_model.predict_proba(vec)[0]
    classes = _cached_model.classes_
    idx = int(np.argmax(probs))
    condition = str(classes[idx])
    confidence = round(float(probs[idx]) * 100, 2)

    return {
        "predicted_condition": condition,
        "confidence": confidence,
        "advice": ADVICE_MAP.get(condition, "Consult your nearest government veterinary hospital."),
        "model_note": metrics["model_type"],
    }
