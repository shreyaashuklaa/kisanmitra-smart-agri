from datetime import datetime, timedelta
from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required
from app.blueprints.mandi import SEEDED_MANDI_PRICES
from app.extensions import db
from app.models import CropTask, LedgerEntry, MandiAlert, RecommendationLog
from app.utils.validators import clean_str, parse_positive_float

phase1_bp = Blueprint("phase1", __name__, url_prefix="/api")


@phase1_bp.get("/calendar")
@jwt_required()
def get_calendar():
    user_id = int(get_jwt_identity())
    tasks = CropTask.query.filter_by(user_id=user_id).order_by(CropTask.due_date.asc()).all()
    today = datetime.now().strftime("%Y-%m-%d")
    upcoming = [t.to_dict() for t in tasks if not t.is_done and t.due_date >= today][:3]
    return jsonify({"tasks": [t.to_dict() for t in tasks], "upcoming_reminders": upcoming}), 200


@phase1_bp.post("/calendar/generate")
@jwt_required()
def generate_calendar():
    user_id = int(get_jwt_identity())
    data = request.get_json(silent=True) or {}
    crop = clean_str(data.get("crop_name") or "Wheat", 80)
    start_str = clean_str(data.get("start_date") or datetime.now().strftime("%Y-%m-%d"), 20)
    try:
        start_dt = datetime.strptime(start_str, "%Y-%m-%d")
    except ValueError:
        start_dt = datetime.now()

    schedule = [
        (0, "sowing", f"Sow {crop} seeds with basal DAP"),
        (21, "irrigation", f"First irrigation (CRI stage) for {crop}"),
        (25, "fertilizer", f"Apply first Urea top-dressing for {crop}"),
        (45, "spraying", f"Scout {crop} leaves & preventive spray if needed"),
        (65, "irrigation", f"Flowering/grain-filling irrigation for {crop}"),
        (115, "harvest", f"Harvest {crop} when grain moisture is 12–14%"),
    ]

    created = []
    for offset, t_type, title in schedule:
        due = (start_dt + timedelta(days=offset)).strftime("%Y-%m-%d")
        task = CropTask(
            user_id=user_id,
            crop_name=crop,
            task_type=t_type,
            title=title,
            due_date=due,
        )
        db.session.add(task)
        created.append(task)
    db.session.commit()
    return jsonify({"tasks": [t.to_dict() for t in created]}), 201


@phase1_bp.patch("/calendar/<int:task_id>")
@jwt_required()
def toggle_task(task_id):
    user_id = int(get_jwt_identity())
    task = CropTask.query.filter_by(id=task_id, user_id=user_id).first_or_404()
    task.is_done = not task.is_done
    db.session.commit()
    return jsonify({"task": task.to_dict()}), 200


@phase1_bp.post("/calculator")
@jwt_required()
def fertilizer_calculator():
    data = request.get_json(silent=True) or {}
    crop = clean_str(data.get("crop_name") or "Wheat", 80)
    try:
        acres = parse_positive_float(data.get("acres") or 1, "Acres")
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    soil_n = float(data.get("soil_n") or 240)  # kg/ha
    n_factor = 0.85 if soil_n > 280 else (1.15 if soil_n < 180 else 1.0)

    urea_kg = round(90 * acres * n_factor, 1)
    dap_kg = round(50 * acres, 1)
    mop_kg = round(20 * acres, 1)
    spray_ml = round(400 * acres, 0)
    water_litres = round(200 * acres, 0)

    return (
        jsonify(
            {
                "crop": crop,
                "acres": acres,
                "urea_kg": urea_kg,
                "dap_kg": dap_kg,
                "mop_kg": mop_kg,
                "pesticide_ml": spray_ml,
                "water_litres": water_litres,
                "note": f"Mix {int(spray_ml)} ml pesticide in {int(water_litres)} L clean water (2 ml/L).",
            }
        ),
        200,
    )


@phase1_bp.get("/ledger")
@jwt_required()
def get_ledger():
    user_id = int(get_jwt_identity())
    entries = LedgerEntry.query.filter_by(user_id=user_id).order_by(LedgerEntry.entry_date.desc()).all()
    total_expense = sum(e.amount_inr for e in entries if e.entry_type == "expense")
    total_income = sum(e.amount_inr for e in entries if e.entry_type == "income")
    net_profit = round(total_income - total_expense, 2)

    latest_plan = (
        RecommendationLog.query.filter_by(user_id=user_id)
        .order_by(RecommendationLog.created_at.desc())
        .first()
    )
    planned_profit = latest_plan.expected_profit if latest_plan else None

    return (
        jsonify(
            {
                "entries": [e.to_dict() for e in entries],
                "summary": {
                    "total_expense": round(total_expense, 2),
                    "total_income": round(total_income, 2),
                    "net_profit": net_profit,
                    "planned_profit": planned_profit,
                },
            }
        ),
        200,
    )


@phase1_bp.post("/ledger")
@jwt_required()
def add_ledger_entry():
    user_id = int(get_jwt_identity())
    data = request.get_json(silent=True) or {}
    entry_type = clean_str(data.get("entry_type") or "expense", 20).lower()
    if entry_type not in {"expense", "income"}:
        return jsonify({"error": "Invalid entry type."}), 400
    try:
        amount = parse_positive_float(data.get("amount_inr"), "Amount (INR)")
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    entry = LedgerEntry(
        user_id=user_id,
        entry_type=entry_type,
        category=clean_str(data.get("category") or "Other", 60),
        crop_name=clean_str(data.get("crop_name"), 80),
        amount_inr=amount,
        note=clean_str(data.get("note"), 255),
        entry_date=clean_str(data.get("entry_date") or datetime.now().strftime("%Y-%m-%d"), 20),
    )
    db.session.add(entry)
    db.session.commit()
    return jsonify({"entry": entry.to_dict()}), 201


@phase1_bp.delete("/ledger/<int:entry_id>")
@jwt_required()
def delete_ledger_entry(entry_id):
    user_id = int(get_jwt_identity())
    entry = LedgerEntry.query.filter_by(id=entry_id, user_id=user_id).first_or_404()
    db.session.delete(entry)
    db.session.commit()
    return jsonify({"message": "Deleted."}), 200


@phase1_bp.get("/mandi/alerts")
@jwt_required()
def get_mandi_alerts():
    user_id = int(get_jwt_identity())
    alerts = MandiAlert.query.filter_by(user_id=user_id).all()
    price_map = {p["crop"].lower(): p["modal_price"] for p in SEEDED_MANDI_PRICES}
    for a in alerts:
        current = price_map.get(a.crop_name.lower(), 0)
        a.is_triggered = current >= a.target_price
    db.session.commit()
    return jsonify({"alerts": [a.to_dict() for a in alerts]}), 200


@phase1_bp.post("/mandi/alerts")
@jwt_required()
def create_mandi_alert():
    user_id = int(get_jwt_identity())
    data = request.get_json(silent=True) or {}
    crop = clean_str(data.get("crop_name") or "Wheat", 80)
    try:
        target = parse_positive_float(data.get("target_price"), "Target price")
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    alert = MandiAlert(user_id=user_id, crop_name=crop, target_price=target)
    db.session.add(alert)
    db.session.commit()
    return jsonify({"alert": alert.to_dict()}), 201


@phase1_bp.get("/mandi/trends")
def mandi_trends():
    crop = clean_str(request.args.get("crop") or "Wheat", 60)
    base = 2900
    for p in SEEDED_MANDI_PRICES:
        if crop.lower() in p["crop"].lower():
            base = p["modal_price"]
            break

    today = datetime.now()
    series = []
    for i in range(29, -1, -1):
        d = (today - timedelta(days=i)).strftime("%d %b")
        delta = ((i * 17) % 140) - 70
        series.append({"date": d, "price": base + delta})

    comparison = [p for p in SEEDED_MANDI_PRICES]
    return jsonify({"crop": crop, "series": series, "comparison": comparison}), 200
