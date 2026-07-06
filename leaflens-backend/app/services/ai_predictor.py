"""AI module — Chapter 10.

Runs a real pretrained MobileNetV2 (ImageNet, transfer-learning base per 10.4) server-side via
TensorFlow/Keras. The model is lazy-loaded once per process and reused across requests.

NOTE ON DATASET (10.5): the SRS names PlantVillage / LeafSnap / PlantNet / custom images as the
target training datasets for a production model fine-tuned on plant species specifically. This
build uses the general 1000-class ImageNet-pretrained MobileNetV2 as a realistic, runnable stand-in
(the same approach used on the frontend), and maps predictions against the local `Plant` catalogue.
Swapping in a fine-tuned model later only requires changing `_load_model` and the label-mapping
step below — the rest of the pipeline (validation, quality checks, response shape) stays the same.
"""

import io
import numpy as np
from PIL import Image, ImageFilter

_model = None


def _load_model():
    global _model
    if _model is None:
        # Imported lazily so the rest of the app can start even if TensorFlow / weights
        # aren't available yet (e.g. first-run environments without internet access).
        from tensorflow.keras.applications import MobileNetV2

        _model = MobileNetV2(weights="imagenet")
    return _model


def _preprocess(pil_image):
    """Chapter 10.3 — Resize, Normalize, Convert Tensor."""
    from tensorflow.keras.applications.mobilenet_v2 import preprocess_input

    img = pil_image.convert("RGB").resize((224, 224))
    arr = np.array(img).astype("float32")
    arr = np.expand_dims(arr, axis=0)
    return preprocess_input(arr)


def check_image_quality(pil_image):
    """Chapter 10.9 — Image Quality Detection: lighting, blur, resolution, visibility."""
    width, height = pil_image.size
    grayscale = pil_image.convert("L")

    # Resolution
    low_resolution = width < 128 or height < 128

    # Lighting — mean brightness of the grayscale histogram
    brightness = np.array(grayscale).mean()
    poor_lighting = brightness < 35 or brightness > 235

    # Blur — variance of a Laplacian-like edge filter; low variance ~ flat/blurry image
    edges = grayscale.filter(ImageFilter.FIND_EDGES)
    blur_variance = float(np.array(edges).astype("float32").var())
    likely_blurry = blur_variance < 60

    issues = []
    if low_resolution:
        issues.append("Image resolution is quite low; try a higher-resolution photo.")
    if poor_lighting:
        issues.append("Lighting looks too dark or too bright for a reliable prediction.")
    if likely_blurry:
        issues.append("Image appears blurry; hold the camera steady and refocus.")

    return {
        "width": width,
        "height": height,
        "brightness": round(brightness, 1),
        "blurVariance": round(blur_variance, 1),
        "acceptable": not issues,
        "issues": issues,
    }


def predict(image_bytes, top_k=5):
    """Chapter 10.6 — Prediction: Top Prediction, Confidence, Top Five Results.

    Returns a list of {"label": str, "confidence": float} sorted by confidence desc.
    Raises ValueError for unreadable images.
    """
    from tensorflow.keras.applications.mobilenet_v2 import decode_predictions

    try:
        pil_image = Image.open(io.BytesIO(image_bytes))
        pil_image.load()
    except Exception as exc:  # noqa: BLE001 — surface as a clean validation error
        raise ValueError("This image could not be read. Try a different file.") from exc

    quality = check_image_quality(pil_image)

    model = _load_model()
    tensor = _preprocess(pil_image)
    raw_preds = model.predict(tensor, verbose=0)
    decoded = decode_predictions(raw_preds, top=top_k)[0]

    predictions = [
        {"label": label.replace("_", " "), "confidence": float(prob)}
        for (_, label, prob) in decoded
    ]
    return predictions, quality


def explain_prediction(label):
    """Chapter 10.7 — Explainable AI (lightweight, rule-free placeholder).

    A production model would derive this from saliency maps (e.g. Grad-CAM). Since this
    build uses a general ImageNet model rather than a plant-specific one, we surface a
    descriptive, non-fabricated explanation instead of inventing per-image visual claims.
    """
    return {
        "summary": f"The model's strongest visual match was '{label}', based on overall shape, "
        "color, and texture patterns learned from the ImageNet training set.",
        "factorsConsidered": ["Overall shape", "Color distribution", "Texture", "Edge/vein pattern"],
        "note": "Grad-CAM-style pixel-level explanations require a model fine-tuned on plant "
        "imagery and are a planned upgrade once a custom dataset (10.5) is trained.",
    }
