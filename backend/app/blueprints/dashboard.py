import requests
from flask import Blueprint, current_app, jsonify
from flask_jwt_extended import get_jwt_identity, jwt_required
from app.models import DiseaseDiagnosis, Listing, LivestockDiagnosis, Order, RecommendationLog, User

dashboard_bp = Blueprint("dashboard", __name__, url_prefix="/api/dashboard")


def fetch_weather(city_name):
    api_key = current_app.config.get("OPENWEATHER_API_KEY", "").strip()
    if not api_key or api_key == "your_openweathermap_api_key_here":
        return {
            "status": "unconfigured",
            "message": "Set OPENWEATHER_API_KEY in .env to enable live local weather.",
        }

    try:
        resp = requests.get(
            "https://api.openweathermap.org/data/2.5/weather",
            params={"q": f"{city_name},IN", "appid": api_key, "units": "metric"},
            timeout=5,
        )
        if resp.status_code != 200:
            return {
                "status": "unavailable",
                "message": f"Weather service returned {resp.status_code} for {city_name}.",
            }
        payload = resp.json()
        temp = payload["main"]["temp"]
        humidity = payload["main"]["humidity"]
        wind = payload.get("wind", {}).get("speed", 0)
        condition = payload["weather"][0]["description"].title()

        # Simple, transparent climate-risk indicator
        if temp >= 40 or humidity >= 85:
            risk_level = "High"
            risk_note = "Heat stress or high fungal-humidity risk; monitor irrigation and leaf spots."
        elif temp >= 35 or humidity >= 75:
            risk_level = "Moderate"
            risk_note = "Warm/humid conditions; good time for morning or evening field work."
        else:
            risk_level = "Low"
            risk_note = "Favorable field conditions for most standing crops."

        return {
            "status": "ok",
            "city": payload.get("name", city_name),
            "temp_c": round(temp, 1),
            "humidity": humidity,
            "wind_mps": wind,
            "condition": condition,
            "climate_risk": {"level": risk_level, "note": risk_note},
        }
    except requests.RequestException:
        return {
            "status": "unavailable",
            "message": "Could not reach OpenWeatherMap right now.",
        }


@dashboard_bp.get("/summary")
@jwt_required()
def summary():
    user_id = int(get_jwt_identity())
    user = User.query.get_or_404(user_id)

    city = user.district or user.state or "Indore"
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

    return (
        jsonify(
            {
                "user": user.to_dict(),
                "weather": weather,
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
