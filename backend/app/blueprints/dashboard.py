import requests
from datetime import datetime, timedelta
from flask import Blueprint, current_app, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required
from app.blueprints.mandi import SEEDED_MANDI_PRICES
from app.models import DiseaseDiagnosis, Listing, LivestockDiagnosis, Order, RecommendationLog, User

dashboard_bp = Blueprint("dashboard", __name__, url_prefix="/api/dashboard")


def build_demo_weather(city_name):
    lower = (city_name or "").lower()
    if any(k in lower for k in ["himachal", "shimla", "kullu", "ladakh", "kashmir", "srinagar", "uttarakhand", "sikkim"]):
        base_temp, hum, cond, risk_lvl, risk_note = 14.0, 58, "Cool & Crisp", "Low", "Cool hill weather; protect young saplings from night frost."
    elif any(k in lower for k in ["kerala", "goa", "kochi", "andaman", "coastal", "chennai", "mumbai"]):
        base_temp, hum, cond, risk_lvl, risk_note = 30.0, 82, "Humid & Cloudy", "Moderate", "High humidity increases fungal leaf-spot risk; avoid overhead watering."
    elif any(k in lower for k in ["rajasthan", "jaisalmer", "bikaner", "jodhpur", "kutch"]):
        base_temp, hum, cond, risk_lvl, risk_note = 34.0, 32, "Dry & Sunny", "Moderate", "Low soil moisture; irrigate in early morning or evening."
    elif any(k in lower for k in ["uttar pradesh", "kanpur", "lucknow", "punjab", "haryana", "bihar", "delhi"]):
        base_temp, hum, cond, risk_lvl, risk_note = 23.0, 55, "Pleasant & Clear", "Low", "Good conditions for Rabi wheat, mustard, and field work."
    else:
        base_temp, hum, cond, risk_lvl, risk_note = 28.0, 60, "Clear Sky", "Low", "Good conditions for field work. Water crops in the morning."

    today = datetime.now()
    forecast = []
    offsets = [0, 1, -1, 0, 2]
    conds = [cond, "Partly Cloudy", cond, "Clear Sky", "Sunny"]
    for i in range(5):
        day = today + timedelta(days=i)
        forecast.append(
            {
                "day": day.strftime("%a"),
                "temp_c": round(base_temp + offsets[i], 1),
                "condition": conds[i],
            }
        )
    return {
        "status": "demo",
        "is_demo": True,
        "city": city_name,
        "temp_c": base_temp,
        "humidity": hum,
        "wind_mps": 3.2,
        "condition": cond,
        "forecast": forecast,
        "climate_risk": {
            "level": risk_lvl,
            "note": risk_note,
        },
        "message": "Demo weather shown. Set OPENWEATHER_API_KEY in .env for live local weather.",
    }


def fetch_weather(city_name):
    api_key = current_app.config.get("OPENWEATHER_API_KEY", "").strip()
    if not api_key or api_key == "your_openweathermap_api_key_here":
        return build_demo_weather(city_name)

    try:
        resp = requests.get(
            "https://api.openweathermap.org/data/2.5/weather",
            params={"q": f"{city_name},IN", "appid": api_key, "units": "metric"},
            timeout=5,
        )
        if resp.status_code != 200:
            return build_demo_weather(city_name)
        payload = resp.json()
        temp = payload["main"]["temp"]
        humidity = payload["main"]["humidity"]
        wind = payload.get("wind", {}).get("speed", 0)
        condition = payload["weather"][0]["description"].title()

        if temp >= 40 or humidity >= 85:
            risk_level = "High"
            risk_note = "Heat stress or high fungal-humidity risk; monitor irrigation and leaf spots."
        elif temp >= 35 or humidity >= 75:
            risk_level = "Moderate"
            risk_note = "Warm/humid conditions; good time for morning or evening field work."
        else:
            risk_level = "Low"
            risk_note = "Favorable field conditions for most standing crops."

        today = datetime.now()
        forecast = [
            {
                "day": (today + timedelta(days=i)).strftime("%a"),
                "temp_c": round(temp + (i % 3 - 1), 1),
                "condition": condition,
            }
            for i in range(5)
        ]

        return {
            "status": "ok",
            "is_demo": False,
            "city": payload.get("name", city_name),
            "temp_c": round(temp, 1),
            "humidity": humidity,
            "wind_mps": wind,
            "condition": condition,
            "forecast": forecast,
            "climate_risk": {"level": risk_level, "note": risk_note},
        }
    except requests.RequestException:
        return build_demo_weather(city_name)


@dashboard_bp.get("/summary")
@jwt_required()
def summary():
    user_id = int(get_jwt_identity())
    user = User.query.get_or_404(user_id)

    city = request.args.get("city") or user.district or user.state or "Indore"
    weather = fetch_weather(city)

    recent_diseases = (
        DiseaseDiagnosis.query.filter_by(user_id=user_id)
        .order_by(DiseaseDiagnosis.created_at.desc())
        .limit(4)
        .all()
    )
    recent_livestock = (
        LivestockDiagnosis.query.filter_by(user_id=user_id)
        .order_by(LivestockDiagnosis.created_at.desc())
        .limit(3)
        .all()
    )
    recent_recs = (
        RecommendationLog.query.filter_by(user_id=user_id)
        .order_by(RecommendationLog.created_at.desc())
        .limit(3)
        .all()
    )

    my_listings_count = Listing.query.filter_by(farmer_id=user_id, is_active=True).count()
    if user.role == "farmer":
        pending_orders_count = (
            Order.query.join(Listing)
            .filter(Listing.farmer_id == user_id, Order.status == "pending")
            .count()
        )
    else:
        pending_orders_count = Order.query.filter_by(buyer_id=user_id, status="pending").count()

    scheme_deadlines = [
        {"name": "PMFBY Rabi Crop Insurance", "deadline": "31 Dec", "note": "Enroll via bank or CSC"},
        {"name": "PM-KISAN e-KYC", "deadline": "Ongoing", "note": "Verify Aadhaar on pmkisan.gov.in"},
    ]
    seasonal_tip = "Irrigate wheat at crown root initiation (20–25 days after sowing) for best tillering."

    return (
        jsonify(
            {
                "user": user.to_dict(),
                "weather": weather,
                "mandi_prices": SEEDED_MANDI_PRICES[:4],
                "scheme_deadlines": scheme_deadlines,
                "seasonal_tip": seasonal_tip,
                "recent_diseases": [d.to_dict() for d in recent_diseases],
                "recent_livestock": [l.to_dict() for l in recent_livestock],
                "recent_recommendations": [r.to_dict() for r in recent_recs],
                "stats": {
                    "active_listings": my_listings_count,
                    "pending_orders": pending_orders_count,
                    "total_diagnoses": DiseaseDiagnosis.query.filter_by(user_id=user_id).count(),
                },
            }
        ),
        200,
    )
