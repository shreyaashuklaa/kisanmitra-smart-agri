from flask import Blueprint, jsonify, request
from sqlalchemy import or_
from app.models import GovtScheme
from app.utils.validators import clean_str

schemes_bp = Blueprint("schemes", __name__, url_prefix="/api/schemes")


@schemes_bp.get("")
def list_schemes():
    q = clean_str(request.args.get("q"), 100)
    category = clean_str(request.args.get("category"), 60)

    query = GovtScheme.query
    if category and category.lower() != "all":
        query = query.filter(GovtScheme.category.ilike(category))
    if q:
        pattern = f"%{q}%"
        query = query.filter(
            or_(
                GovtScheme.name.ilike(pattern),
                GovtScheme.short_name.ilike(pattern),
                GovtScheme.benefits.ilike(pattern),
                GovtScheme.eligibility.ilike(pattern),
            )
        )

    schemes = query.order_by(GovtScheme.short_name.asc()).all()
    return jsonify({"schemes": [s.to_dict() for s in schemes]}), 200
