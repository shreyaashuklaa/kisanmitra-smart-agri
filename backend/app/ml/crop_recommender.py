import os
import joblib

CROP_ECONOMICS = {
    "Wheat": {"cost_per_acre": 12000, "yield_qtl_acre": 18, "profit_per_acre": 26000},
    "Soybean": {"cost_per_acre": 11000, "yield_qtl_acre": 9, "profit_per_acre": 17000},
    "Cotton": {"cost_per_acre": 18000, "yield_qtl_acre": 10, "profit_per_acre": 24000},
    "Paddy": {"cost_per_acre": 16000, "yield_qtl_acre": 22, "profit_per_acre": 28000},
    "Chickpea": {"cost_per_acre": 9000, "yield_qtl_acre": 8, "profit_per_acre": 21000},
    "Pearl Millet (Bajra)": {"cost_per_acre": 7000, "yield_qtl_acre": 10, "profit_per_acre": 13000},
    "Mustard": {"cost_per_acre": 8500, "yield_qtl_acre": 8, "profit_per_acre": 20500},
    "Maize": {"cost_per_acre": 11500, "yield_qtl_acre": 16, "profit_per_acre": 19500},
    "Groundnut": {"cost_per_acre": 13000, "yield_qtl_acre": 11, "profit_per_acre": 24000},
}

_cached_pipe = None


def recommend_crops(land_size_acres, budget_inr, soil_type, water_availability, season, artifacts_dir):
    global _cached_pipe
    model_path = os.path.join(artifacts_dir, "recommender_model.joblib")
    if not os.path.exists(model_path):
        raise FileNotFoundError("Recommender model missing. Run train_recommender.py first.")

    if _cached_pipe is None:
        _cached_pipe = joblib.load(model_path)

    X = [[land_size_acres, budget_inr, soil_type, water_availability, season]]
    probs = _cached_pipe.predict_proba(X)[0]
    classes = _cached_pipe.classes_

    ranked = sorted(zip(classes, probs), key=lambda x: x[1], reverse=True)

    # Hybrid rule-based budget filter: prioritize crops within 1.2x of user's budget
    affordable = []
    for crop, prob in ranked:
        econ = CROP_ECONOMICS.get(crop, {"cost_per_acre": 10000, "yield_qtl_acre": 10, "profit_per_acre": 18000})
        est_cost = econ["cost_per_acre"] * land_size_acres
        if est_cost <= budget_inr * 1.2:
            affordable.append((crop, prob, econ))
        if len(affordable) == 3:
            break

    if not affordable:
        affordable = [
            (crop, prob, CROP_ECONOMICS.get(crop, {"cost_per_acre": 10000, "yield_qtl_acre": 10, "profit_per_acre": 18000}))
            for crop, prob in ranked[:3]
        ]

    top_crop, _, top_econ = affordable[0]
    est_cost = round(top_econ["cost_per_acre"] * land_size_acres, 2)
    est_yield_qtl = round(top_econ["yield_qtl_acre"] * land_size_acres, 1)
    est_profit = round(top_econ["profit_per_acre"] * land_size_acres, 2)

    return {
        "recommended_crops": [
            {"crop": c, "suitability_pct": round(float(p) * 100, 1)} for c, p, _ in affordable
        ],
        "top_crop": top_crop,
        "estimated_cost": est_cost,
        "expected_yield": f"{est_yield_qtl} quintals ({land_size_acres} acres)",
        "expected_profit": est_profit,
    }
