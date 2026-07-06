from datetime import datetime, timezone
from app.extensions import db


class Favorite(db.Model):
    __tablename__ = "favorites"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    plant_id = db.Column(db.Integer, db.ForeignKey("plants.id"), nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    plant = db.relationship("Plant")

    __table_args__ = (db.UniqueConstraint("user_id", "plant_id", name="uq_user_plant_favorite"),)

    def to_dict(self):
        return {
            "id": self.id,
            "plant": self.plant.to_dict(include_medicine=False) if self.plant else None,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
        }


class History(db.Model):
    __tablename__ = "history"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    plant_id = db.Column(db.Integer, db.ForeignKey("plants.id"), nullable=True)
    predicted_label = db.Column(db.String(150), nullable=False)
    confidence = db.Column(db.Float, nullable=False)
    image_url = db.Column(db.String(500), nullable=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    plant = db.relationship("Plant")

    def to_dict(self):
        return {
            "id": self.id,
            "plantId": self.plant_id,
            "label": self.plant.common_name if self.plant else self.predicted_label,
            "confidence": self.confidence,
            "image": self.image_url,
            "timestamp": self.created_at.isoformat() if self.created_at else None,
        }


class Feedback(db.Model):
    __tablename__ = "feedback"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)
    name = db.Column(db.String(120), nullable=True)
    email = db.Column(db.String(255), nullable=True)
    rating = db.Column(db.Integer, nullable=True)
    message = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name or (self.user.name if self.user else "Anonymous"),
            "email": self.email,
            "rating": self.rating,
            "message": self.message,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
        }


class Analytics(db.Model):
    """Chapter 8.2 — simple daily rollups for the Admin dashboard (Chapter 9.5)."""

    __tablename__ = "analytics"

    id = db.Column(db.Integer, primary_key=True)
    date = db.Column(db.Date, nullable=False, unique=True)
    predictions_count = db.Column(db.Integer, default=0)
    new_users_count = db.Column(db.Integer, default=0)


class AdminLog(db.Model):
    """Chapter 8.2 — audit trail for admin actions."""

    __tablename__ = "admin_logs"

    id = db.Column(db.Integer, primary_key=True)
    admin_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    action = db.Column(db.String(255), nullable=False)
    target = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            "id": self.id,
            "adminId": self.admin_id,
            "action": self.action,
            "target": self.target,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
        }
