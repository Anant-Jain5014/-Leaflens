import os
from datetime import timedelta

basedir = os.path.abspath(os.path.dirname(os.path.dirname(__file__)))


class Config:
    """Base config. Values are overridden by environment variables in production."""

    SECRET_KEY = os.environ.get("SECRET_KEY", "dev-secret-change-me")

    # Chapter 8 — Database Layer (PostgreSQL)
    SQLALCHEMY_DATABASE_URI = os.environ.get(
        "DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/leaflens"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {"pool_pre_ping": True}

    # Chapter 11 — Security: JWT
    JWT_SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "dev-jwt-secret-change-me")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(minutes=30)
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(days=30)
    JWT_TOKEN_LOCATION = ["headers"]

    # Google OAuth (Chapter 11 — Google OAuth)
    GOOGLE_CLIENT_ID = os.environ.get("GOOGLE_CLIENT_ID", "")

    # Pl@ntNet — real plant-specific identification (optional upgrade over the local
    # ImageNet-pretrained model). If unset, /api/plants/predict falls back to the
    # local MobileNetV2 model automatically.
    PLANTNET_API_KEY = os.environ.get("PLANTNET_API_KEY", "")

    # Uploads / AI (Chapter 10)
    MAX_CONTENT_LENGTH = 8 * 1024 * 1024  # 8MB, matches frontend limit
    ALLOWED_IMAGE_EXTENSIONS = {"png", "jpg", "jpeg", "webp"}
    UPLOAD_FOLDER = os.path.join(basedir, "instance", "uploads")

    # CORS (Chapter 11)
    CORS_ORIGINS = os.environ.get("CORS_ORIGINS", "http://localhost:5173").split(",")

    # Rate limiting (Chapter 11)
    RATELIMIT_STORAGE_URI = os.environ.get("RATELIMIT_STORAGE_URI", "memory://")


class TestConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(minutes=5)
