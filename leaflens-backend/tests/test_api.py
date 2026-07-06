import io
import pytest
from unittest.mock import patch

from app import create_app
from app.config import TestConfig
from app.extensions import db
from app.models import User, Plant, Disease


@pytest.fixture
def app():
    app = create_app(TestConfig)
    with app.app_context():
        db.create_all()

        disease = Disease(slug="leaf-rust", name="Leaf Rust", symptoms="Orange spots")
        plant = Plant(
            common_name="Garden Rose",
            scientific_name="Rosa x hybrida",
            family="Rosaceae",
            imagenet_labels="rose",
        )
        plant.diseases = [disease]
        db.session.add_all([disease, plant])
        db.session.commit()

        yield app
        db.session.remove()
        db.drop_all()


@pytest.fixture
def client(app):
    return app.test_client()


def register(client, email="user@example.com", password="password123", name="Test User"):
    return client.post("/api/auth/register", json={"name": name, "email": email, "password": password})


def login(client, email="user@example.com", password="password123"):
    return client.post("/api/auth/login", json={"email": email, "password": password})


def auth_header(token):
    return {"Authorization": f"Bearer {token}"}


# ---------------------------------------------------------------------------
# Auth (Chapter 9.2 / Chapter 12)
# ---------------------------------------------------------------------------

class TestAuth:
    def test_register_success(self, client):
        resp = register(client)
        assert resp.status_code == 201
        body = resp.get_json()
        assert body["success"] is True
        assert "accessToken" in body["data"]
        assert body["data"]["user"]["email"] == "user@example.com"

    def test_register_duplicate_email_fails(self, client):
        register(client)
        resp = register(client)
        assert resp.status_code == 400
        assert resp.get_json()["code"] == "EMAIL_TAKEN"

    def test_register_weak_password_fails(self, client):
        resp = client.post(
            "/api/auth/register", json={"name": "A", "email": "a@b.com", "password": "123"}
        )
        assert resp.status_code == 400
        assert "password" in resp.get_json()["errors"]

    def test_login_success(self, client):
        register(client)
        resp = login(client)
        assert resp.status_code == 200
        assert resp.get_json()["data"]["accessToken"]

    def test_login_wrong_password(self, client):
        register(client)
        resp = login(client, password="wrongpassword")
        assert resp.status_code == 401
        assert resp.get_json()["code"] == "INVALID_CREDENTIALS"

    def test_protected_route_requires_token(self, client):
        resp = client.get("/api/users/profile")
        assert resp.status_code == 401

    def test_logout_revokes_token(self, client):
        register(client)
        token = login(client).get_json()["data"]["accessToken"]
        assert client.get("/api/users/profile", headers=auth_header(token)).status_code == 200

        logout_resp = client.post("/api/auth/logout", headers=auth_header(token))
        assert logout_resp.status_code == 200

        after_logout = client.get("/api/users/profile", headers=auth_header(token))
        assert after_logout.status_code == 401
        assert after_logout.get_json()["code"] == "TOKEN_REVOKED"


# ---------------------------------------------------------------------------
# Plants (Chapter 9.3)
# ---------------------------------------------------------------------------

class TestPlants:
    def test_search_by_name(self, client):
        resp = client.get("/api/plants/search?q=rose")
        body = resp.get_json()
        assert resp.status_code == 200
        assert body["data"]["count"] == 1
        assert body["data"]["results"][0]["commonName"] == "Garden Rose"

    def test_search_no_match(self, client):
        resp = client.get("/api/plants/search?q=nonexistent-species")
        assert resp.get_json()["data"]["count"] == 0

    def test_get_plant_detail(self, client, app):
        with app.app_context():
            plant_id = Plant.query.first().id
        resp = client.get(f"/api/plants/{plant_id}")
        assert resp.status_code == 200
        assert resp.get_json()["data"]["plant"]["scientificName"] == "Rosa x hybrida"

    def test_get_plant_not_found(self, client):
        resp = client.get("/api/plants/9999")
        assert resp.status_code == 404
        assert resp.get_json()["code"] == "NOT_FOUND"

    def test_predict_rejects_missing_file(self, client):
        resp = client.post("/api/plants/predict", data={})
        assert resp.status_code == 400
        assert resp.get_json()["code"] == "VALIDATION_ERROR"

    def test_predict_rejects_bad_extension(self, client):
        data = {"image": (io.BytesIO(b"not-an-image"), "malware.exe")}
        resp = client.post("/api/plants/predict", data=data, content_type="multipart/form-data")
        assert resp.status_code == 400
        assert resp.get_json()["code"] == "INVALID_FILE_TYPE"

    @patch("app.routes.plants.ai_predictor.predict")
    def test_predict_success_with_mocked_model(self, mock_predict, client):
        """The real MobileNetV2 weights require live internet access to download, so the
        model call itself is mocked here — everything around it (validation, matching,
        history logging, response shape) is exercised for real."""
        from PIL import Image

        mock_predict.return_value = (
            [{"label": "rose", "confidence": 0.92}, {"label": "vase", "confidence": 0.03}],
            {"acceptable": True, "issues": []},
        )
        buf = io.BytesIO()
        Image.new("RGB", (64, 64), color=(100, 150, 90)).save(buf, format="JPEG")
        buf.seek(0)
        data = {"image": (buf, "leaf.jpg")}
        resp = client.post("/api/plants/predict", data=data, content_type="multipart/form-data")
        assert resp.status_code == 200
        body = resp.get_json()["data"]
        assert body["topPrediction"]["plant"]["commonName"] == "Garden Rose"
        assert body["topPrediction"]["confidence"] == 0.92
        assert len(body["diseases"]) == 1
        assert body["source"] == "local-model"

    @patch("app.routes.plants.plantnet.identify")
    def test_predict_uses_plantnet_when_configured(self, mock_identify, client, app):
        """When PLANTNET_API_KEY is set, Pl@ntNet is tried first and its scientific-name
        result is matched against the local catalogue instead of the ImageNet keyword path."""
        from PIL import Image

        app.config["PLANTNET_API_KEY"] = "test-key"
        mock_identify.return_value = [
            {"scientific_name": "Rosa x hybrida", "family": "Rosaceae", "common_names": ["Garden Rose"], "confidence": 0.87},
        ]
        buf = io.BytesIO()
        Image.new("RGB", (64, 64), color=(120, 40, 60)).save(buf, format="JPEG")
        buf.seek(0)
        resp = client.post(
            "/api/plants/predict",
            data={"image": (buf, "flower.jpg")},
            content_type="multipart/form-data",
        )
        assert resp.status_code == 200
        body = resp.get_json()["data"]
        assert body["source"] == "plantnet"
        assert body["topPrediction"]["plant"]["commonName"] == "Garden Rose"
        assert body["topPrediction"]["confidence"] == 0.87
        app.config["PLANTNET_API_KEY"] = ""

    @patch("app.routes.plants.ai_predictor.predict")
    @patch("app.routes.plants.plantnet.identify")
    def test_predict_falls_back_when_plantnet_fails(self, mock_identify, mock_predict, client, app):
        """If Pl@ntNet errors (bad key, quota, network), the request still succeeds via
        the local model rather than failing the whole request."""
        from PIL import Image
        from app.services.plantnet import PlantNetError

        app.config["PLANTNET_API_KEY"] = "test-key"
        mock_identify.side_effect = PlantNetError("quota exceeded")
        mock_predict.return_value = (
            [{"label": "rose", "confidence": 0.7}],
            {"acceptable": True, "issues": []},
        )
        buf = io.BytesIO()
        Image.new("RGB", (64, 64), color=(80, 100, 60)).save(buf, format="JPEG")
        buf.seek(0)
        resp = client.post(
            "/api/plants/predict",
            data={"image": (buf, "flower.jpg")},
            content_type="multipart/form-data",
        )
        assert resp.status_code == 200
        assert resp.get_json()["data"]["source"] == "local-model"
        app.config["PLANTNET_API_KEY"] = ""


# ---------------------------------------------------------------------------
# Users — favorites & history (Chapter 9.4)
# ---------------------------------------------------------------------------

class TestUsers:
    def _token(self, client):
        register(client)
        return login(client).get_json()["data"]["accessToken"]

    def test_add_and_list_favorite(self, client, app):
        token = self._token(client)
        with app.app_context():
            plant_id = Plant.query.first().id

        add_resp = client.post(
            "/api/users/favorites", json={"plantId": plant_id}, headers=auth_header(token)
        )
        assert add_resp.status_code == 201

        list_resp = client.get("/api/users/favorites", headers=auth_header(token))
        assert len(list_resp.get_json()["data"]["favorites"]) == 1

    def test_remove_favorite(self, client, app):
        token = self._token(client)
        with app.app_context():
            plant_id = Plant.query.first().id
        client.post("/api/users/favorites", json={"plantId": plant_id}, headers=auth_header(token))

        del_resp = client.delete(f"/api/users/favorites/{plant_id}", headers=auth_header(token))
        assert del_resp.status_code == 200
        assert client.get("/api/users/favorites", headers=auth_header(token)).get_json()["data"]["favorites"] == []

    def test_favorite_unknown_plant_404(self, client):
        token = self._token(client)
        resp = client.post("/api/users/favorites", json={"plantId": 9999}, headers=auth_header(token))
        assert resp.status_code == 404


# ---------------------------------------------------------------------------
# Admin — role-based access (Chapter 9.5 / Chapter 11)
# ---------------------------------------------------------------------------

class TestAdmin:
    def test_non_admin_forbidden(self, client):
        register(client)
        token = login(client).get_json()["data"]["accessToken"]
        resp = client.get("/api/admin/analytics", headers=auth_header(token))
        assert resp.status_code == 403

    def test_admin_can_view_analytics(self, client, app):
        with app.app_context():
            admin = User(name="Admin", email="admin@leaflens.app", role="admin")
            admin.set_password("admin12345")
            db.session.add(admin)
            db.session.commit()

        token = login(client, email="admin@leaflens.app", password="admin12345").get_json()["data"]["accessToken"]
        resp = client.get("/api/admin/analytics", headers=auth_header(token))
        assert resp.status_code == 200
        assert "totalUsers" in resp.get_json()["data"]

    def test_admin_can_suspend_user(self, client, app):
        register(client, email="tosuspend@example.com")
        with app.app_context():
            admin = User(name="Admin", email="admin@leaflens.app", role="admin")
            admin.set_password("admin12345")
            db.session.add(admin)
            db.session.commit()
            target_id = User.query.filter_by(email="tosuspend@example.com").first().id

        admin_token = login(client, email="admin@leaflens.app", password="admin12345").get_json()["data"]["accessToken"]
        resp = client.put(
            f"/api/admin/users/{target_id}/status",
            json={"status": "suspended"},
            headers=auth_header(admin_token),
        )
        assert resp.status_code == 200

        blocked_login = login(client, email="tosuspend@example.com")
        assert blocked_login.status_code == 403
        assert blocked_login.get_json()["code"] == "ACCOUNT_SUSPENDED"
