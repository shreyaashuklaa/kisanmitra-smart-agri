import json
import os
import joblib

DATA_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "data"))
STATES_PATH = os.path.join(DATA_DIR, "india_states_districts.json")
CROPS_PATH = os.path.join(DATA_DIR, "crop_economics_india.json")

_cached_pipe = None
_cached_states = None
_cached_crops = None


def load_states_data():
    global _cached_states
    if _cached_states is None:
        with open(STATES_PATH, "r", encoding="utf-8") as f:
            _cached_states = json.load(f)
    return _cached_states


def load_crops_data():
    global _cached_crops
    if _cached_crops is None:
        with open(CROPS_PATH, "r", encoding="utf-8") as f:
            _cached_crops = json.load(f)
    return _cached_crops


def get_zone_for_state(state):
    states = load_states_data()
    if state in states:
        return states[state]["zone"], False
    # Case-insensitive fallback
    for k, v in states.items():
        if k.lower() == (state or "").strip().lower():
            return v["zone"], False
    return "Central Plateau", True


def recommend_crops(
    land_size_acres,
    budget_inr,
    soil_type,
    water_availability,
    season,
    artifacts_dir,
    state="Madhya Pradesh",
):
    global _cached_pipe
    model_path = os.path.join(artifacts_dir, "recommender_model.joblib")
    if not os.path.exists(model_path):
        raise FileNotFoundError("Recommender model missing. Run train_recommender.py first.")

    if _cached_pipe is None:
        _cached_pipe = joblib.load(model_path)

    zone, state_estimated = get_zone_for_state(state)
    crops_data = load_crops_data()

    # ML probabilities
    X = [[land_size_acres, budget_inr, zone, soil_type, water_availability, season]]
    probs = _cached_pipe.predict_proba(X)[0]
    prob_map = {str(cls): float(p) for cls, p in zip(_cached_pipe.classes_, probs)}

    scored = []
    for item in crops_data:
        in_zone = zone in item["zones"]
        in_season = season in item["seasons"]
        in_soil = soil_type in item["soils"]
        in_water = water_availability in item["water"]

        # Rule-based filter: must match zone & season (unless we need fallback)
        if not (in_zone and in_season):
            continue

        cost_per_acre = sum(item["cost"].values())
        total_cost = round(cost_per_acre * land_size_acres, 2)
        fits_budget = total_cost <= budget_inr
        extra_needed = round(max(0.0, total_cost - budget_inr), 2)

        # Hybrid score: 50% agronomic rule match + 35% ML probability + 15% budget fit
        rule_score = 0.4 + (0.3 if in_soil else 0.0) + (0.3 if in_water else 0.0)
        ml_score = min(1.0, prob_map.get(item["crop"], 0.05) * 2.5)
        budget_score = 1.0 if fits_budget else max(0.2, budget_inr / max(total_cost, 1.0))
        raw_score = (0.50 * rule_score + 0.35 * ml_score + 0.15 * budget_score) * 100
        suitability = round(min(94.0, max(35.0, raw_score)), 1)

        yield_min = round(item["yield_qtl_acre"]["min"] * land_size_acres, 1)
        yield_max = round(item["yield_qtl_acre"]["max"] * land_size_acres, 1)
        price_min = item["price_qtl"]["min"]
        price_max = item["price_qtl"]["max"]

        profit_worst = round(yield_min * price_min - total_cost, 2)
        profit_best = round(yield_max * price_max - total_cost, 2)

        reasons = []
        reasons.append(f"Suits {zone} ({season})")
        if in_soil:
            reasons.append(f"good for {soil_type} soil")
        if in_water:
            reasons.append(f"matches {water_availability.lower()} water")
        reasons.append("fits budget" if fits_budget else f"needs ₹{int(extra_needed):,} more")

        scored.append(
            {
                "crop": item["crop"],
                "suitability_pct": suitability,
                "reason": ", ".join(reasons),
                "cost_breakdown": {
                    k: round(v * land_size_acres, 2) for k, v in item["cost"].items()
                },
                "estimated_cost": total_cost,
                "yield_min": yield_min,
                "yield_max": yield_max,
                "price_min": price_min,
                "price_max": price_max,
                "profit_worst": profit_worst,
                "profit_best": profit_best,
                "fits_budget": fits_budget,
                "extra_budget_needed": extra_needed,
                "risk_note": item["risk"],
                "is_estimated": state_estimated,
            }
        )

    # Fallback if strict zone+season yielded < 2 crops
    if len(scored) < 2:
        for item in crops_data:
            if any(s["crop"] == item["crop"] for s in scored):
                continue
            if season in item["seasons"]:
                cost_per_acre = sum(item["cost"].values())
                total_cost = round(cost_per_acre * land_size_acres, 2)
                yield_min = round(item["yield_qtl_acre"]["min"] * land_size_acres, 1)
                yield_max = round(item["yield_qtl_acre"]["max"] * land_size_acres, 1)
                scored.append(
                    {
                        "crop": item["crop"],
                        "suitability_pct": 48.0,
                        "reason": f"National {season} estimate for {state}",
                        "cost_breakdown": {
                            k: round(v * land_size_acres, 2) for k, v in item["cost"].items()
                        },
                        "estimated_cost": total_cost,
                        "yield_min": yield_min,
                        "yield_max": yield_max,
                        "price_min": item["price_qtl"]["min"],
                        "price_max": item["price_qtl"]["max"],
                        "profit_worst": round(yield_min * item["price_qtl"]["min"] - total_cost, 2),
                        "profit_best": round(yield_max * item["price_qtl"]["max"] - total_cost, 2),
                        "fits_budget": total_cost <= budget_inr,
                        "extra_budget_needed": round(max(0.0, total_cost - budget_inr), 2),
                        "risk_note": item["risk"],
                        "is_estimated": True,
                    }
                )
            if len(scored) >= 5:
                break

    scored.sort(key=lambda x: x["suitability_pct"], reverse=True)
    top5 = scored[:5]
    top = top5[0]

    return {
        "state": state,
        "zone": zone,
        "season": season,
        "recommended_crops": top5,
        "top_crop": top["crop"],
        "estimated_cost": top["estimated_cost"],
        "expected_yield": f"{top['yield_min']}–{top['yield_max']} quintals",
        "expected_profit": top["profit_best"],
        "data_updated": "2024-25 CACP/DES",
    }
