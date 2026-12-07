from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required
from sqlalchemy import or_
from app.extensions import db
from app.models import Listing, Order, User
from app.utils.auth import role_required
from app.utils.uploads import save_uploaded_image
from app.utils.validators import clean_str, parse_positive_float

marketplace_bp = Blueprint("marketplace", __name__, url_prefix="/api/marketplace")


@marketplace_bp.get("/listings")
def get_listings():
    q = clean_str(request.args.get("q"), 100)
    category = clean_str(request.args.get("category"), 60)
    state = clean_str(request.args.get("state"), 80)

    query = Listing.query.filter_by(is_active=True)
    if category and category.lower() != "all":
        query = query.filter(Listing.category.ilike(category))
    if state and state.lower() != "all":
        query = query.filter(Listing.state.ilike(f"%{state}%"))
    if q:
        pattern = f"%{q}%"
        query = query.filter(
            or_(
                Listing.title.ilike(pattern),
                Listing.crop_name.ilike(pattern),
                Listing.district.ilike(pattern),
                Listing.mandi_name.ilike(pattern),
            )
        )

    listings = query.order_by(Listing.created_at.desc()).all()
    return jsonify({"listings": [item.to_dict() for item in listings]}), 200


@marketplace_bp.post("/listings")
@role_required("farmer", "admin")
def create_listing():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    title = clean_str(request.form.get("title"), 160)
    crop_name = clean_str(request.form.get("crop_name"), 80)
    category = clean_str(request.form.get("category") or "Grains", 60)
    state = clean_str(request.form.get("state") or (user.state if user else ""), 80)
    district = clean_str(request.form.get("district") or (user.district if user else ""), 80)
    mandi_name = clean_str(request.form.get("mandi_name"), 120)
    description = clean_str(request.form.get("description"), 600)

    if not title or not crop_name or not state or not district:
        return jsonify({"error": "Title, crop name, state, and district are required."}), 400

    try:
        quantity_kg = parse_positive_float(request.form.get("quantity_kg"), "Quantity (kg)")
        price_per_kg = parse_positive_float(request.form.get("price_per_kg"), "Price per kg")
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    image_path = None
    if "image" in request.files and request.files["image"].filename:
        try:
            image_path, _ = save_uploaded_image(request.files["image"], subfolder="listings")
        except ValueError as exc:
            return jsonify({"error": str(exc)}), 400

    listing = Listing(
        farmer_id=user_id,
        title=title,
        crop_name=crop_name,
        category=category,
        quantity_kg=quantity_kg,
        price_per_kg=price_per_kg,
        state=state,
        district=district,
        mandi_name=mandi_name,
        image_path=image_path,
        description=description,
    )
    db.session.add(listing)
    db.session.commit()
    return jsonify({"listing": listing.to_dict()}), 201


@marketplace_bp.put("/listings/<int:listing_id>")
@role_required("farmer", "admin")
def update_listing(listing_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    listing = Listing.query.get_or_404(listing_id)

    if listing.farmer_id != user_id and user.role != "admin":
        return jsonify({"error": "You can only edit your own listings."}), 403

    data = request.get_json(silent=True) or {}
    if "title" in data:
        listing.title = clean_str(data["title"], 160) or listing.title
    if "quantity_kg" in data:
        try:
            listing.quantity_kg = parse_positive_float(data["quantity_kg"], "Quantity (kg)")
        except ValueError as exc:
            return jsonify({"error": str(exc)}), 400
    if "price_per_kg" in data:
        try:
            listing.price_per_kg = parse_positive_float(data["price_per_kg"], "Price per kg")
        except ValueError as exc:
            return jsonify({"error": str(exc)}), 400
    if "is_active" in data:
        listing.is_active = bool(data["is_active"])

    db.session.commit()
    return jsonify({"listing": listing.to_dict()}), 200


@marketplace_bp.delete("/listings/<int:listing_id>")
@role_required("farmer", "admin")
def delete_listing(listing_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    listing = Listing.query.get_or_404(listing_id)

    if listing.farmer_id != user_id and user.role != "admin":
        return jsonify({"error": "You can only remove your own listings."}), 403

    listing.is_active = False
    db.session.commit()
    return jsonify({"message": "Listing removed."}), 200


@marketplace_bp.post("/orders")
@jwt_required()
def create_order():
    user_id = int(get_jwt_identity())
    data = request.get_json(silent=True) or {}
    listing_id = data.get("listing_id")
    message = clean_str(data.get("message"), 400)

    listing = Listing.query.get(listing_id)
    if not listing or not listing.is_active:
        return jsonify({"error": "Listing not found or no longer active."}), 404
    if listing.farmer_id == user_id:
        return jsonify({"error": "You cannot place an order on your own listing."}), 400

    try:
        quantity_kg = parse_positive_float(data.get("quantity_kg"), "Quantity (kg)")
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    if quantity_kg > listing.quantity_kg:
        return jsonify({"error": f"Only {listing.quantity_kg} kg available."}), 400

    total_price = round(quantity_kg * listing.price_per_kg, 2)
    order = Order(
        listing_id=listing.id,
        buyer_id=user_id,
        quantity_kg=quantity_kg,
        total_price=total_price,
        message=message,
        status="pending",
    )
    db.session.add(order)
    db.session.commit()
    return jsonify({"order": order.to_dict()}), 201


@marketplace_bp.get("/orders")
@jwt_required()
def get_orders():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if user.role == "farmer":
        orders = (
            Order.query.join(Listing)
            .filter(Listing.farmer_id == user_id)
            .order_by(Order.created_at.desc())
            .all()
        )
    else:
        orders = (
            Order.query.filter_by(buyer_id=user_id)
            .order_by(Order.created_at.desc())
            .all()
        )
    return jsonify({"orders": [o.to_dict() for o in orders]}), 200


@marketplace_bp.patch("/orders/<int:order_id>")
@role_required("farmer", "admin")
def update_order_status(order_id):
    user_id = int(get_jwt_identity())
    order = Order.query.get_or_404(order_id)
    if order.listing.farmer_id != user_id:
        return jsonify({"error": "Only the listing farmer can update this order."}), 403

    data = request.get_json(silent=True) or {}
    status = clean_str(data.get("status"), 20).lower()
    if status not in {"accepted", "rejected", "completed"}:
        return jsonify({"error": "Invalid order status."}), 400

    order.status = status
    if status == "accepted" and order.listing.quantity_kg >= order.quantity_kg:
        order.listing.quantity_kg = round(order.listing.quantity_kg - order.quantity_kg, 2)
    db.session.commit()
    return jsonify({"order": order.to_dict()}), 200
