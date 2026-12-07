from flask import Blueprint, jsonify, request
from app.utils.validators import clean_str

mandi_bp = Blueprint("mandi", __name__, url_prefix="/api/mandi")

SEEDED_MANDI_PRICES = [
    {
        "crop": "Wheat",
        "variety": "Sharbati",
        "mandi": "Sehore Mandi",
        "state": "Madhya Pradesh",
        "min_price": 2750,
        "max_price": 3150,
        "modal_price": 2980,
        "unit": "quintal",
        "trend": "up",
        "sell_hint": "good",
    },
    {
        "crop": "Soybean",
        "variety": "JS-9560",
        "mandi": "Indore Mandi",
        "state": "Madhya Pradesh",
        "min_price": 4300,
        "max_price": 4650,
        "modal_price": 4520,
        "unit": "quintal",
        "trend": "up",
        "sell_hint": "good",
    },
    {
        "crop": "Paddy",
        "variety": "1121 Basmati",
        "mandi": "Karnal Mandi",
        "state": "Haryana",
        "min_price": 3500,
        "max_price": 3900,
        "modal_price": 3750,
        "unit": "quintal",
        "trend": "stable",
        "sell_hint": "hold",
    },
    {
        "crop": "Chickpea",
        "variety": "Desi Chana",
        "mandi": "Bhopal Mandi",
        "state": "Madhya Pradesh",
        "min_price": 5600,
        "max_price": 6200,
        "modal_price": 5950,
        "unit": "quintal",
        "trend": "up",
        "sell_hint": "good",
    },
    {
        "crop": "Cotton",
        "variety": "H-4",
        "mandi": "Nagpur Mandi",
        "state": "Maharashtra",
        "min_price": 6700,
        "max_price": 7250,
        "modal_price": 7020,
        "unit": "quintal",
        "trend": "down",
        "sell_hint": "hold",
    },
    {
        "crop": "Tomato",
        "variety": "Hybrid",
        "mandi": "Pune Market Yard",
        "state": "Maharashtra",
        "min_price": 1400,
        "max_price": 1950,
        "modal_price": 1700,
        "unit": "quintal",
        "trend": "up",
        "sell_hint": "good",
    },
]


@mandi_bp.get("/prices")
def get_mandi_prices():
    crop = clean_str(request.args.get("crop"), 60).lower()
    rows = SEEDED_MANDI_PRICES
    if crop:
        rows = [r for r in rows if crop in r["crop"].lower()]
    return jsonify({"prices": rows, "source": "seeded_agmarknet_reference"}), 200
