from datetime import datetime, timezone
from werkzeug.security import generate_password_hash, check_password_hash
from app.extensions import db


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=True)  # nullable: Google-only accounts
    google_id = db.Column(db.String(255), unique=True, nullable=True, index=True)
    role = db.Column(db.String(20), nullable=False, default="user")  # user | admin
    status = db.Column(db.String(20), nullable=False, default="active")  # active | suspended
    language = db.Column(db.String(10), nullable=False, default="en")
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    favorites = db.relationship("Favorite", backref="user", lazy="dynamic", cascade="all, delete-orphan")
    history_entries = db.relationship("History", backref="user", lazy="dynamic", cascade="all, delete-orphan")
    feedback_entries = db.relationship("Feedback", backref="user", lazy="dynamic", cascade="all, delete-orphan")

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        if not self.password_hash:
            return False
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "role": self.role,
            "status": self.status,
            "language": self.language,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
        }
