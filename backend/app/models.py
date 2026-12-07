from datetime import datetime, timezone
from app.extensions import db


def utcnow():
    return datetime.now(timezone.utc)


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(150), unique=True, nullable=False, index=True)
    phone = db.Column(db.String(20), nullable=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False, default="farmer")  # farmer, buyer, admin
    state = db.Column(db.String(80), nullable=True)
    district = db.Column(db.String(80), nullable=True)
    village = db.Column(db.String(80), nullable=True)
    crops = db.Column(db.String(255), nullable=True, default="Wheat, Soybean")
    preferred_lang = db.Column(db.String(10), nullable=False, default="en")
    created_at = db.Column(db.DateTime, default=utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "phone": self.phone,
            "role": self.role,
            "state": self.state,
            "district": self.district,
            "village": self.village,
            "crops": self.crops or "Wheat, Soybean",
            "preferred_lang": self.preferred_lang,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class DiseaseDiagnosis(db.Model):
    __tablename__ = "disease_diagnoses"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    crop_type = db.Column(db.String(80), nullable=True)
    image_path = db.Column(db.String(255), nullable=False)
    predicted_disease = db.Column(db.String(150), nullable=False)
    confidence = db.Column(db.Float, nullable=False)
    treatment = db.Column(db.Text, nullable=False)
    prevention = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "crop_type": self.crop_type,
            "image_path": self.image_path,
            "predicted_disease": self.predicted_disease,
            "confidence": self.confidence,
            "treatment": self.treatment,
            "prevention": self.prevention,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class LivestockDiagnosis(db.Model):
    __tablename__ = "livestock_diagnoses"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    animal_type = db.Column(db.String(60), nullable=False)
    symptoms_json = db.Column(db.Text, nullable=False)
    image_path = db.Column(db.String(255), nullable=True)
    predicted_condition = db.Column(db.String(150), nullable=False)
    confidence = db.Column(db.Float, nullable=False)
    advice = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "animal_type": self.animal_type,
            "symptoms_json": self.symptoms_json,
            "image_path": self.image_path,
            "predicted_condition": self.predicted_condition,
            "confidence": self.confidence,
            "advice": self.advice,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class RecommendationLog(db.Model):
    __tablename__ = "recommendation_logs"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    land_size_acres = db.Column(db.Float, nullable=False)
    budget_inr = db.Column(db.Float, nullable=False)
    soil_type = db.Column(db.String(60), nullable=False)
    water_availability = db.Column(db.String(40), nullable=False)
    state = db.Column(db.String(80), nullable=False)
    season = db.Column(db.String(40), nullable=False)
    recommended_crops_json = db.Column(db.Text, nullable=False)
    estimated_cost = db.Column(db.Float, nullable=False)
    expected_yield = db.Column(db.String(120), nullable=False)
    expected_profit = db.Column(db.Float, nullable=False)
    created_at = db.Column(db.DateTime, default=utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "land_size_acres": self.land_size_acres,
            "budget_inr": self.budget_inr,
            "soil_type": self.soil_type,
            "water_availability": self.water_availability,
            "state": self.state,
            "season": self.season,
            "recommended_crops_json": self.recommended_crops_json,
            "estimated_cost": self.estimated_cost,
            "expected_yield": self.expected_yield,
            "expected_profit": self.expected_profit,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Listing(db.Model):
    __tablename__ = "listings"

    id = db.Column(db.Integer, primary_key=True)
    farmer_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    title = db.Column(db.String(160), nullable=False)
    crop_name = db.Column(db.String(80), nullable=False)
    category = db.Column(db.String(60), nullable=False)  # Grains, Pulses, Vegetables, Oilseeds, Dairy
    quantity_kg = db.Column(db.Float, nullable=False)
    price_per_kg = db.Column(db.Float, nullable=False)
    state = db.Column(db.String(80), nullable=False)
    district = db.Column(db.String(80), nullable=False)
    mandi_name = db.Column(db.String(120), nullable=True)
    image_path = db.Column(db.String(255), nullable=True)
    description = db.Column(db.Text, nullable=True)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=utcnow)

    farmer = db.relationship("User", backref="listings", lazy=True)

    def to_dict(self):
        return {
            "id": self.id,
            "farmer_id": self.farmer_id,
            "farmer_name": self.farmer.name if self.farmer else "Farmer",
            "farmer_phone": self.farmer.phone if self.farmer else None,
            "title": self.title,
            "crop_name": self.crop_name,
            "category": self.category,
            "quantity_kg": self.quantity_kg,
            "price_per_kg": self.price_per_kg,
            "state": self.state,
            "district": self.district,
            "mandi_name": self.mandi_name,
            "image_path": self.image_path,
            "description": self.description,
            "is_active": self.is_active,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Order(db.Model):
    __tablename__ = "orders"

    id = db.Column(db.Integer, primary_key=True)
    listing_id = db.Column(db.Integer, db.ForeignKey("listings.id"), nullable=False, index=True)
    buyer_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    quantity_kg = db.Column(db.Float, nullable=False)
    total_price = db.Column(db.Float, nullable=False)
    message = db.Column(db.Text, nullable=True)
    status = db.Column(db.String(20), nullable=False, default="pending")
    created_at = db.Column(db.DateTime, default=utcnow)

    listing = db.relationship("Listing", backref="orders", lazy=True)
    buyer = db.relationship("User", backref="orders", lazy=True)

    def to_dict(self):
        return {
            "id": self.id,
            "listing_id": self.listing_id,
            "listing_title": self.listing.title if self.listing else None,
            "crop_name": self.listing.crop_name if self.listing else None,
            "farmer_id": self.listing.farmer_id if self.listing else None,
            "buyer_id": self.buyer_id,
            "buyer_name": self.buyer.name if self.buyer else "Buyer",
            "buyer_phone": self.buyer.phone if self.buyer else None,
            "quantity_kg": self.quantity_kg,
            "total_price": self.total_price,
            "message": self.message,
            "status": self.status,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class GovtScheme(db.Model):
    __tablename__ = "govt_schemes"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    short_name = db.Column(db.String(60), nullable=False)
    ministry = db.Column(db.String(160), nullable=False)
    category = db.Column(db.String(60), nullable=False)
    eligibility = db.Column(db.Text, nullable=False)
    benefits = db.Column(db.Text, nullable=False)
    how_to_apply = db.Column(db.Text, nullable=False)
    official_url = db.Column(db.String(255), nullable=False)
    state_scope = db.Column(db.String(80), nullable=False, default="All India")

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "short_name": self.short_name,
            "ministry": self.ministry,
            "category": self.category,
            "eligibility": self.eligibility,
            "benefits": self.benefits,
            "how_to_apply": self.how_to_apply,
            "official_url": self.official_url,
            "state_scope": self.state_scope,
        }


class ChatMessage(db.Model):
    __tablename__ = "chat_messages"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    role = db.Column(db.String(20), nullable=False)  # user | assistant
    content = db.Column(db.Text, nullable=False)
    lang = db.Column(db.String(10), nullable=False, default="en")
    created_at = db.Column(db.DateTime, default=utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "role": self.role,
            "content": self.content,
            "lang": self.lang,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class CropTask(db.Model):
    __tablename__ = "crop_tasks"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    crop_name = db.Column(db.String(80), nullable=False)
    task_type = db.Column(db.String(40), nullable=False)  # sowing, fertilizer, irrigation, spraying, harvest
    title = db.Column(db.String(160), nullable=False)
    due_date = db.Column(db.String(20), nullable=False)  # YYYY-MM-DD
    is_done = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "crop_name": self.crop_name,
            "task_type": self.task_type,
            "title": self.title,
            "due_date": self.due_date,
            "is_done": self.is_done,
        }


class LedgerEntry(db.Model):
    __tablename__ = "ledger_entries"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    entry_type = db.Column(db.String(20), nullable=False)  # expense | income
    category = db.Column(db.String(60), nullable=False)  # Seed, Fertilizer, Labor, Sale, etc.
    crop_name = db.Column(db.String(80), nullable=True)
    amount_inr = db.Column(db.Float, nullable=False)
    note = db.Column(db.String(255), nullable=True)
    entry_date = db.Column(db.String(20), nullable=False)
    created_at = db.Column(db.DateTime, default=utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "entry_type": self.entry_type,
            "category": self.category,
            "crop_name": self.crop_name,
            "amount_inr": self.amount_inr,
            "note": self.note,
            "entry_date": self.entry_date,
        }


class MandiAlert(db.Model):
    __tablename__ = "mandi_alerts"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    crop_name = db.Column(db.String(80), nullable=False)
    target_price = db.Column(db.Float, nullable=False)
    is_triggered = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "crop_name": self.crop_name,
            "target_price": self.target_price,
            "is_triggered": self.is_triggered,
        }


class ForumPost(db.Model):
    __tablename__ = "forum_posts"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    district = db.Column(db.String(80), nullable=False)
    title = db.Column(db.String(180), nullable=False)
    body = db.Column(db.Text, nullable=False)
    image_path = db.Column(db.String(255), nullable=True)
    is_expert_verified = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=utcnow)

    author = db.relationship("User", backref="forum_posts", lazy=True)

    def to_dict(self):
        return {
            "id": self.id,
            "author_name": self.author.name if self.author else "Farmer",
            "author_role": self.author.role if self.author else "farmer",
            "district": self.district,
            "title": self.title,
            "body": self.body,
            "image_path": self.image_path,
            "is_expert_verified": self.is_expert_verified,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class OrderRating(db.Model):
    __tablename__ = "order_ratings"

    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey("orders.id"), nullable=False, index=True)
    rater_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    rating = db.Column(db.Integer, nullable=False)  # 1-5
    review = db.Column(db.String(300), nullable=True)
    created_at = db.Column(db.DateTime, default=utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "order_id": self.order_id,
            "rating": self.rating,
            "review": self.review,
        }
