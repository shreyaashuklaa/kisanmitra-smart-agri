from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required
from app.extensions import db
from app.models import DiseaseDiagnosis, ForumPost, Listing, Order, OrderRating, User
from app.utils.uploads import save_uploaded_image
from app.utils.validators import clean_str

phase3_bp = Blueprint("phase3", __name__, url_prefix="/api")


@phase3_bp.get("/forum/posts")
@jwt_required()
def get_forum_posts():
    district = clean_str(request.args.get("district"), 80)
    query = ForumPost.query
    if district and district.lower() != "all":
        query = query.filter(ForumPost.district.ilike(f"%{district}%"))
    posts = query.order_by(ForumPost.created_at.desc()).limit(30).all()
    return jsonify({"posts": [p.to_dict() for p in posts]}), 200


@phase3_bp.post("/forum/posts")
@jwt_required()
def create_forum_post():
    user_id = int(get_jwt_identity())
    user = User.query.get_or_404(user_id)
    title = clean_str(request.form.get("title") or (request.json or {}).get("title"), 180)
    body = clean_str(request.form.get("body") or (request.json or {}).get("body"), 1000)
    district = clean_str(
        request.form.get("district") or (request.json or {}).get("district") or user.district or "Sehore",
        80,
    )
    if not title or not body:
        return jsonify({"error": "Title and message are required."}), 400

    image_path = None
    if "image" in request.files and request.files["image"].filename:
        try:
            image_path, _ = save_uploaded_image(request.files["image"], subfolder="forum")
        except ValueError as exc:
            return jsonify({"error": str(exc)}), 400

    post = ForumPost(
        user_id=user_id,
        district=district,
        title=title,
        body=body,
        image_path=image_path,
        is_expert_verified=(user.role == "admin"),
    )
    db.session.add(post)
    db.session.commit()
    return jsonify({"post": post.to_dict()}), 201


@phase3_bp.post("/marketplace/ratings")
@jwt_required()
def add_rating():
    user_id = int(get_jwt_identity())
    data = request.get_json(silent=True) or {}
    order_id = data.get("order_id")
    rating = int(data.get("rating") or 5)
    review = clean_str(data.get("review"), 300)
    if not (1 <= rating <= 5):
        return jsonify({"error": "Rating must be 1 to 5."}), 400

    r = OrderRating(order_id=order_id, rater_id=user_id, rating=rating, review=review)
    db.session.add(r)
    db.session.commit()
    return jsonify({"rating": r.to_dict()}), 201


@phase3_bp.get("/services/nearby")
@jwt_required()
def nearby_services():
    district = clean_str(request.args.get("district") or "Sehore", 80)
    services = [
        {"name": f"{district} Krishi Vigyan Kendra (KVK)", "type": "KVK", "distance": "3.2 km", "phone": "1800-180-1551"},
        {"name": f"{district} Krishi Upaj Mandi", "type": "Mandi", "distance": "4.5 km", "phone": "0756-222100"},
        {"name": "Government Veterinary Hospital", "type": "Vet", "distance": "2.8 km", "phone": "1962"},
        {"name": "Kisan Seva Beej & Khad Kendra", "type": "Seed & Fertilizer", "distance": "1.9 km", "phone": "98260-11223"},
        {"name": "Gramin Cold Storage & Warehouse", "type": "Cold Storage", "distance": "6.1 km", "phone": "98260-44556"},
    ]
    return jsonify({"district": district, "services": services}), 200


@phase3_bp.get("/admin/overview")
@jwt_required()
def admin_overview():
    return (
        jsonify(
            {
                "counts": {
                    "users": User.query.count(),
                    "listings": Listing.query.filter_by(is_active=True).count(),
                    "orders": Order.query.count(),
                    "diagnoses": DiseaseDiagnosis.query.count(),
                },
                "users": [u.to_dict() for u in User.query.limit(20).all()],
                "listings": [l.to_dict() for l in Listing.query.filter_by(is_active=True).limit(20).all()],
            }
        ),
        200,
    )
