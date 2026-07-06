from datetime import datetime, timezone

from flask import Blueprint, request, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity, verify_jwt_in_request
from PIL import Image
import io

from app.extensions import db, limiter
from app.models import Plant, Disease, History, User
from app.services import ai_predictor
from app.services import plantnet
from app.utils.responses import success, error
from app.utils.validators import allowed_image_file

bp = Blueprint("plants", __name__, url_prefix="/api/plants")


def _match_plant_for_label(label):
    """Best-effort match of an ImageNet label against the local plant catalogue."""
    lower = label.lower()
    for plant in Plant.query.all():
        keywords = (plant.imagenet_labels or "").lower().split(",")
        if any(kw.strip() and kw.strip() in lower for kw in keywords):
            return plant
    return None


def _match_plant_by_scientific_name(scientific_name):
    """Match a Pl@ntNet result against the local catalogue by scientific name.

    Tries an exact (case-insensitive) match first, then falls back to matching just
    the genus (first word) since Pl@ntNet's species-level result may not be in our
    small demo catalogue even when the genus is.
    """
    lower = scientific_name.lower().strip()
    exact = Plant.query.filter(db.func.lower(Plant.scientific_name) == lower).first()
    if exact:
        return exact

    genus = lower.split(" ")[0]
    return Plant.query.filter(Plant.scientific_name.ilike(f"{genus}%")).first()


def _optional_user_id():
    """Allow guest predictions (Chapter 3/5 — recognition works without login)."""
    try:
        verify_jwt_in_request(optional=True)
        identity = get_jwt_identity()
        return int(identity) if identity else None
    except Exception:  # noqa: BLE001
        return None


def _run_prediction(image_bytes, filename, pil_image):
    """Tries Pl@ntNet first (if configured), falls back to the local model.

    Returns (top, alternatives, matched_plant, source, explanation) where `top` is
    {"label", "confidence"} and `alternatives` is a list of the same shape.
    """
    api_key = current_app.config.get("PLANTNET_API_KEY")
    if api_key:
        try:
            results = plantnet.identify(image_bytes, filename, api_key)
            top_result = results[0]
            matched = _match_plant_by_scientific_name(top_result["scientific_name"])
            label = (
                top_result["common_names"][0]
                if top_result["common_names"]
                else top_result["scientific_name"]
            )
            top = {"label": label, "confidence": top_result["confidence"]}
            alternatives = [
                {
                    "label": r["common_names"][0] if r["common_names"] else r["scientific_name"],
                    "confidence": r["confidence"],
                }
                for r in results[1:4]
            ]
            explanation = {
                "summary": f"Pl@ntNet matched this image to {top_result['scientific_name']} "
                f"({top_result['family']}) using its plant-specific visual identification model.",
                "factorsConsidered": ["Leaf/flower/fruit organ detected automatically", "Species-level visual match"],
                "note": "Identified via the Pl@ntNet API (plantnet.org), not the local demo model.",
            }
            return top, alternatives, matched, "plantnet", explanation
        except plantnet.PlantNetError as exc:
            current_app.logger.warning("Pl@ntNet failed, falling back to local model: %s", exc)

    # Fallback: local ImageNet-pretrained MobileNetV2
    predictions, _ = ai_predictor.predict(image_bytes, top_k=5)
    if not predictions:
        return None, [], None, "local-model", None
    top_pred = predictions[0]
    matched = _match_plant_for_label(top_pred["label"])
    explanation = ai_predictor.explain_prediction(top_pred["label"])
    top = {"label": top_pred["label"], "confidence": top_pred["confidence"]}
    alternatives = predictions[1:]
    return top, alternatives, matched, "local-model", explanation


@bp.post("/predict")
@limiter.limit("30 per hour")
def predict():
    """Chapter 9.3 — Upload Image / Chapter 10 — AI Module."""
    if "image" not in request.files:
        return error("No image file provided.", status=400, code="VALIDATION_ERROR")

    file = request.files["image"]
    if file.filename == "":
        return error("No image selected.", status=400, code="VALIDATION_ERROR")

    if not allowed_image_file(file.filename, current_app.config["ALLOWED_IMAGE_EXTENSIONS"]):
        return error(
            "Unsupported file format. Please upload a JPG, PNG, or WEBP image.",
            status=400,
            code="INVALID_FILE_TYPE",
        )

    image_bytes = file.read()
    if len(image_bytes) > current_app.config["MAX_CONTENT_LENGTH"]:
        return error("Image is too large. Max size is 8MB.", status=400, code="FILE_TOO_LARGE")

    try:
        pil_image = Image.open(io.BytesIO(image_bytes))
        pil_image.load()
    except Exception:  # noqa: BLE001
        return error("This image could not be read. Try a different file.", status=400, code="UNREADABLE_IMAGE")

    quality = ai_predictor.check_image_quality(pil_image)

    try:
        top, alternatives, matched_plant, source, explanation = _run_prediction(
            image_bytes, file.filename, pil_image
        )
    except ValueError as exc:
        return error(str(exc), status=400, code="UNREADABLE_IMAGE")
    except Exception:  # noqa: BLE001
        current_app.logger.exception("AI prediction failed")
        return error(
            "The AI model failed to process this image. Please try again.",
            status=500,
            code="AI_PREDICTION_FAILED",
        )

    if not top:
        return error(
            "No plant could be detected in this image. Try a clearer, closer photo.",
            status=422,
            code="NO_PREDICTION",
        )

    user_id = _optional_user_id()
    if user_id:
        history_entry = History(
            user_id=user_id,
            plant_id=matched_plant.id if matched_plant else None,
            predicted_label=matched_plant.common_name if matched_plant else top["label"],
            confidence=top["confidence"],
            image_url=None,  # Chapter 13 — would be an object-storage URL in production
        )
        db.session.add(history_entry)
        db.session.commit()

    return success(
        {
            "topPrediction": {
                "label": top["label"],
                "confidence": top["confidence"],
                "plant": matched_plant.to_dict() if matched_plant else None,
            },
            "alternatives": alternatives,
            "imageQuality": quality,
            "explainability": explanation,
            "diseases": [d.to_dict() for d in matched_plant.diseases] if matched_plant else [],
            "source": source,
        }
    )


@bp.get("/search")
def search():
    q = (request.args.get("q") or "").strip().lower()
    family = request.args.get("family")

    query = Plant.query
    if q:
        like = f"%{q}%"
        query = query.filter(
            db.or_(
                Plant.common_name.ilike(like),
                Plant.scientific_name.ilike(like),
                Plant.family.ilike(like),
            )
        )
    if family and family != "All":
        query = query.filter(Plant.family == family)

    plants = query.order_by(Plant.common_name).all()
    return success({"results": [p.to_dict(include_medicine=False) for p in plants], "count": len(plants)})


@bp.get("/<int:plant_id>")
def get_plant(plant_id):
    plant = db.session.get(Plant, plant_id)
    if not plant:
        return error("Plant not found.", status=404, code="NOT_FOUND")
    return success({"plant": plant.to_dict()})


@bp.get("/<int:plant_id>/similar")
def similar_plants(plant_id):
    plant = db.session.get(Plant, plant_id)
    if not plant:
        return error("Plant not found.", status=404, code="NOT_FOUND")
    similar = (
        Plant.query.filter(Plant.family == plant.family, Plant.id != plant.id)
        .limit(6)
        .all()
    )
    return success({"results": [p.to_dict(include_medicine=False) for p in similar]})


@bp.get("/<int:plant_id>/disease-detection")
def disease_detection(plant_id):
    """Chapter 10.8 — Disease Detection.

    NOTE: this returns known diseases documented for the species (reference data), not a
    live image-based diagnosis — a real diagnostic model needs a disease-labeled training
    set (Chapter 10.5) which is out of scope for this build.
    """
    plant = db.session.get(Plant, plant_id)
    if not plant:
        return error("Plant not found.", status=404, code="NOT_FOUND")
    return success({"diseases": [d.to_dict() for d in plant.diseases]})


@bp.get("/<int:plant_id>/medicine")
def plant_medicine(plant_id):
    plant = db.session.get(Plant, plant_id)
    if not plant:
        return error("Plant not found.", status=404, code="NOT_FOUND")
    full = plant.to_dict(include_medicine=True)
    return success({"medicine": full["medicine"]})
