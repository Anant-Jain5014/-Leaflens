from app.extensions import db


class Plant(db.Model):
    __tablename__ = "plants"

    id = db.Column(db.Integer, primary_key=True)
    common_name = db.Column(db.String(150), nullable=False)
    scientific_name = db.Column(db.String(150), nullable=False)
    family = db.Column(db.String(120), nullable=False)
    specimen_no = db.Column(db.String(10), unique=True, nullable=True)
    description = db.Column(db.Text, nullable=True)

    # ImageNet class keywords used to map an AI prediction to this record (demo mapping;
    # a production system would instead classify directly against trained plant classes).
    imagenet_labels = db.Column(db.String(255), nullable=True)

    # Care guide (Chapter 8.4)
    care_light = db.Column(db.String(150), nullable=True)
    care_water = db.Column(db.String(150), nullable=True)
    care_soil = db.Column(db.String(150), nullable=True)
    care_difficulty = db.Column(db.String(50), nullable=True)

    # Medicinal uses / safety precautions (Chapter 8.4)
    medicine_parts_used = db.Column(db.Text, nullable=True)  # comma-separated
    medicine_traditional_uses = db.Column(db.Text, nullable=True)  # newline-separated
    medicine_preparation = db.Column(db.Text, nullable=True)
    medicine_precautions = db.Column(db.Text, nullable=True)  # newline-separated
    medicine_references = db.Column(db.Text, nullable=True)  # newline-separated

    habitat = db.Column(db.String(255), nullable=True)
    flowering_season = db.Column(db.String(120), nullable=True)
    distribution = db.Column(db.String(255), nullable=True)

    images = db.relationship("PlantImage", backref="plant", lazy="dynamic", cascade="all, delete-orphan")
    diseases = db.relationship("Disease", secondary="plant_diseases", backref="plants")

    def primary_image_url(self):
        img = self.images.first()
        return img.url if img else None

    def to_dict(self, include_medicine=True):
        data = {
            "id": self.id,
            "commonName": self.common_name,
            "scientificName": self.scientific_name,
            "family": self.family,
            "specimenNo": self.specimen_no,
            "description": self.description,
            "image": self.primary_image_url(),
            "care": {
                "light": self.care_light,
                "water": self.care_water,
                "soil": self.care_soil,
                "difficulty": self.care_difficulty,
            },
            "habitat": self.habitat,
            "floweringSeason": self.flowering_season,
            "distribution": self.distribution,
            "diseasesKnown": [d.slug for d in self.diseases],
        }
        if include_medicine:
            data["medicine"] = {
                "partsUsed": _split(self.medicine_parts_used, ","),
                "traditionalUses": _split(self.medicine_traditional_uses, "\n"),
                "preparation": self.medicine_preparation,
                "precautions": _split(self.medicine_precautions, "\n"),
                "references": _split(self.medicine_references, "\n"),
            }
        return data


class PlantImage(db.Model):
    __tablename__ = "plant_images"

    id = db.Column(db.Integer, primary_key=True)
    plant_id = db.Column(db.Integer, db.ForeignKey("plants.id"), nullable=False)
    url = db.Column(db.String(500), nullable=False)
    caption = db.Column(db.String(255), nullable=True)


def _split(value, sep):
    if not value:
        return []
    return [v.strip() for v in value.split(sep) if v.strip()]
