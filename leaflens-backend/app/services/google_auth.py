"""Chapter 11 — Google OAuth verification.

Verifies a Google ID token sent by the frontend after a client-side Google Sign-In. Requires
GOOGLE_CLIENT_ID to be configured; without it, verification is skipped in a way that fails
closed (raises), rather than silently trusting an unverified token.
"""

from google.oauth2 import id_token as google_id_token
from google.auth.transport import requests as google_requests

_request = google_requests.Request()


def verify_google_token(token, client_id):
    if not client_id:
        raise ValueError("Google Sign-In is not configured on this server (GOOGLE_CLIENT_ID missing).")
    payload = google_id_token.verify_oauth2_token(token, _request, client_id)
    return {
        "google_id": payload["sub"],
        "email": payload["email"],
        "name": payload.get("name", payload["email"].split("@")[0]),
    }
