from datetime import datetime, timedelta, timezone

from flask import Blueprint, request
from flask_jwt_extended import get_jwt_identity

from app.extensions import db
from app.models import User, Plant, PlantImage, Disease, History, Feedback, AdminLog
from app.utils.decorators import admin_required
from app.utils.responses import success, error

bp = Blueprint("admin", __name__, url_prefix="/api/admin")


def _log_action(action, target=None):
    db.session.add(AdminLog(admin_id=int(get_jwt_identity()), action=action, target=target))


# ---- Users --------------------------------------------------------------

@bp.get("/users")
@admin_required()
def list_users():
    users = User.query.order_by(User.created_at.desc()).all()
    return success({"users": [u.to_dict() for u in users]})


@bp.put("/users/<int:user_id>/status")
@admin_required()
def set_user_status(user_id):
    body = request.get_json(silent=True) or {}
    status = body.get("status")
    if status not in {"active", "suspended"}:
        return error("Status must be 'active' or 'suspended'.", status=400, code="VALIDATION_ERROR")

    user = db.session.get(User, user_id)
    if not user:
        return error("User not found.", status=404, code="NOT_FOUND")

    user.status = status
    _log_action(f"set_status:{status}", target=f"user:{user_id}")
    db.session.commit()
    return success({"user": user.to_dict()})


@bp.delete("/users/<int:user_id>")
@admin_required()
def delete_user(user_id):
    user = db.session.get(User, user_id)
    if not user:
        return error("User not found.", status=404, code="NOT_FOUND")
    _log_action("delete_user", target=f"user:{user_id}")
    db.session.delete(user)
    db.session.commit()
    return success(message="User deleted.")


# ---- Plants ---------------------------------------------------------------

@bp.post("/plants")
@admin_required()
def create_plant():
    body = request.get_json(silent=True) or {}
    required = ["commonName", "scientificName", "family"]
    missing = [f for f in required if not body.get(f)]
    if missing:
        return error("Missing required fields.", status=400, errors=missing, code="VALIDATION_ERROR")

    plant = Plant(
        common_name=body["commonName"],
        scientific_name=body["scientificName"],
        family=body["family"],
        description=body.get("description"),
        imagenet_labels=body.get("imagenetLabels"),
    )
    db.session.add(plant)
    _log_action("create_plant", target=body["commonName"])
    db.session.commit()
    return success({"plant": plant.to_dict()}, status=201)


@bp.put("/plants/<int:plant_id>")
@admin_required()
def update_plant(plant_id):
    plant = db.session.get(Plant, plant_id)
    if not plant:
        return error("Plant not found.", status=404, code="NOT_FOUND")
    body = request.get_json(silent=True) or {}
    for field in ["common_name", "scientific_name", "family", "description"]:
        camel = field.split("_")[0] + "".join(w.title() for w in field.split("_")[1:])
        if camel in body:
            setattr(plant, field, body[camel])
    _log_action("update_plant", target=str(plant_id))
    db.session.commit()
    return success({"plant": plant.to_dict()})


@bp.delete("/plants/<int:plant_id>")
@admin_required()
def delete_plant(plant_id):
    plant = db.session.get(Plant, plant_id)
    if not plant:
        return error("Plant not found.", status=404, code="NOT_FOUND")
    _log_action("delete_plant", target=str(plant_id))
    db.session.delete(plant)
    db.session.commit()
    return success(message="Plant deleted.")


@bp.post("/plants/<int:plant_id>/images")
@admin_required()
def add_plant_image(plant_id):
    plant = db.session.get(Plant, plant_id)
    if not plant:
        return error("Plant not found.", status=404, code="NOT_FOUND")
    body = request.get_json(silent=True) or {}
    url = body.get("url")
    if not url:
        return error("Image URL is required.", status=400, code="VALIDATION_ERROR")
    image = PlantImage(plant_id=plant.id, url=url, caption=body.get("caption"))
    db.session.add(image)
    _log_action("add_plant_image", target=str(plant_id))
    db.session.commit()
    return success({"image": {"id": image.id, "url": image.url}}, status=201)


# ---- Analytics / Reports ----------------------------------------------------

@bp.get("/analytics")
@admin_required()
def analytics():
    total_users = User.query.count()
    total_plants = Plant.query.count()
    since = datetime.now(timezone.utc) - timedelta(days=1)
    predictions_today = History.query.filter(History.created_at >= since).count()

    top_specimens = (
        db.session.query(Plant.common_name, db.func.count(History.id).label("views"))
        .join(History, History.plant_id == Plant.id)
        .group_by(Plant.common_name)
        .order_by(db.desc("views"))
        .limit(5)
        .all()
    )

    return success(
        {
            "totalUsers": total_users,
            "speciesCatalogued": total_plants,
            "predictionsToday": predictions_today,
            "topSpecimens": [{"name": name, "views": views} for name, views in top_specimens],
        }
    )


@bp.get("/reports")
@admin_required()
def reports():
    """Chapter 9.5 — Reports: a simple export-friendly summary."""
    total_history = History.query.count()
    avg_confidence = db.session.query(db.func.avg(History.confidence)).scalar() or 0
    return success(
        {
            "totalPredictions": total_history,
            "averageConfidence": round(float(avg_confidence), 3),
        }
    )


@bp.get("/feedback")
@admin_required()
def list_feedback():
    entries = Feedback.query.order_by(Feedback.created_at.desc()).all()
    return success({"feedback": [f.to_dict() for f in entries]})
