import pytest
from app import create_app
from app.config import TestConfig
from app.extensions import db
from app.models import Plant, Disease


@pytest.fixture()
def app():
    app = create_app(TestConfig)
    with app.app_context():
        db.create_all()
        _seed_minimal()
        yield app
        db.session.remove()
        db.drop_all()


@pytest.fixture()
def client(app):
    return app.test_client()


def _seed_minimal():
    disease = Disease(slug="leaf-rust", name="Leaf Rust", symptoms="Orange spots")
    db.session.add(disease)
    db.session.flush()
    plant = Plant(
        common_name="Garden Rose",
        scientific_name="Rosa x hybrida",
        family="Rosaceae",
        specimen_no="003",
        imagenet_labels="rose",
        description="A rose.",
        care_light="Full sun",
    )
    plant.diseases = [disease]
    db.session.add(plant)
    db.session.commit()


def auth_headers(client, email="user@example.com", password="password123"):
    client.post(
        "/api/auth/register",
        json={"name": "Test User", "email": email, "password": password},
    )
    resp = client.post("/api/auth/login", json={"email": email, "password": password})
    token = resp.get_json()["data"]["accessToken"]
    return {"Authorization": f"Bearer {token}"}
