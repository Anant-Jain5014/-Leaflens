from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.extensions import db
from app.models import User, Plant, Favorite, History
from app.utils.responses import success, error

bp = Blueprint("users", __name__, url_prefix="/api/users")


def _current_user():
    return db.session.get(User, int(get_jwt_identity()))


# ---- Favorites -------------------------------------------------------------

@bp.get("/favorites")
@jwt_required()
def list_favorites():
    user = _current_user()
    favorites = user.favorites.order_by(Favorite.created_at.desc()).all()
    return success({"favorites": [f.to_dict() for f in favorites]})


@bp.post("/favorites")
@jwt_required()
def add_favorite():
    user = _current_user()
    body = request.get_json(silent=True) or {}
    plant_id = body.get("plantId")
    plant = db.session.get(Plant, plant_id) if plant_id else None
    if not plant:
        return error("Plant not found.", status=404, code="NOT_FOUND")

    existing = Favorite.query.filter_by(user_id=user.id, plant_id=plant.id).first()
    if existing:
        return success({"favorite": existing.to_dict()}, message="Already in favorites.")

    fav = Favorite(user_id=user.id, plant_id=plant.id)
    db.session.add(fav)
    db.session.commit()
    return success({"favorite": fav.to_dict()}, status=201)


@bp.delete("/favorites/<int:plant_id>")
@jwt_required()
def remove_favorite(plant_id):
    user = _current_user()
    fav = Favorite.query.filter_by(user_id=user.id, plant_id=plant_id).first()
    if not fav:
        return error("Favorite not found.", status=404, code="NOT_FOUND")
    db.session.delete(fav)
    db.session.commit()
    return success(message="Removed from favorites.")


# ---- History ----------------------------------------------------------------

@bp.get("/history")
@jwt_required()
def list_history():
    user = _current_user()
    entries = user.history_entries.order_by(History.created_at.desc()).limit(200).all()
    return success({"history": [h.to_dict() for h in entries]})


@bp.delete("/history/<int:entry_id>")
@jwt_required()
def delete_history_entry(entry_id):
    user = _current_user()
    entry = History.query.filter_by(id=entry_id, user_id=user.id).first()
    if not entry:
        return error("History entry not found.", status=404, code="NOT_FOUND")
    db.session.delete(entry)
    db.session.commit()
    return success(message="Deleted.")


@bp.delete("/history")
@jwt_required()
def clear_history():
    user = _current_user()
    user.history_entries.delete()
    db.session.commit()
    return success(message="History cleared.")


# ---- Profile / Settings ------------------------------------------------------

@bp.get("/profile")
@jwt_required()
def get_profile():
    return success({"user": _current_user().to_dict()})


@bp.put("/profile")
@jwt_required()
def update_profile():
    user = _current_user()
    body = request.get_json(silent=True) or {}
    if "name" in body and body["name"].strip():
        user.name = body["name"].strip()
    db.session.commit()
    return success({"user": user.to_dict()}, message="Profile updated.")


@bp.put("/settings")
@jwt_required()
def update_settings():
    user = _current_user()
    body = request.get_json(silent=True) or {}
    if "language" in body:
        user.language = body["language"]
    db.session.commit()
    return success({"user": user.to_dict()}, message="Settings updated.")
