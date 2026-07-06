"""Pl@ntNet API integration — a real plant-specific identification service
(https://plantnet.org), as an upgrade over the generic ImageNet-pretrained MobileNetV2.

Unlike the general-purpose model in ai_predictor.py, Pl@ntNet is trained specifically on
plant species and returns real scientific names directly, which map much more reliably
against our local Plant catalogue than ImageNet's generic object labels did.
"""

import requests

PLANTNET_ENDPOINT = "https://my-api.plantnet.org/v2/identify/all"


class PlantNetError(Exception):
    pass


def identify(image_bytes, filename, api_key, mime_type="image/jpeg"):
    """Calls the Pl@ntNet identify endpoint with a single image.

    Returns a list of {"scientific_name", "family", "common_names", "confidence"}
    sorted by confidence descending. Raises PlantNetError on failure (bad key, quota
    exceeded, no plant detected, network issue, etc.) so the caller can fall back to
    the local model.
    """
    try:
        response = requests.post(
            PLANTNET_ENDPOINT,
            params={"api-key": api_key},
            files={"images": (filename, image_bytes, mime_type)},
            data={"organs": "auto"},
            timeout=15,
        )
    except requests.RequestException as exc:
        raise PlantNetError(f"Could not reach Pl@ntNet: {exc}") from exc

    if response.status_code == 401:
        raise PlantNetError("Pl@ntNet API key is invalid.")
    if response.status_code == 404:
        raise PlantNetError("No plant could be detected in this image by Pl@ntNet.")
    if response.status_code == 429:
        raise PlantNetError("Pl@ntNet daily request quota has been reached.")
    if not response.ok:
        raise PlantNetError(f"Pl@ntNet returned an error (status {response.status_code}).")

    payload = response.json()
    results = payload.get("results", [])
    if not results:
        raise PlantNetError("Pl@ntNet did not return any species matches.")

    return [
        {
            "scientific_name": r["species"]["scientificNameWithoutAuthor"],
            "family": r["species"]["family"]["scientificNameWithoutAuthor"],
            "common_names": r["species"].get("commonNames", []),
            "confidence": r["score"],
        }
        for r in results
    ]
