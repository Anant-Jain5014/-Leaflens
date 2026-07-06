from app.extensions import db

plant_diseases = db.Table(
    "plant_diseases",
    db.Column("plant_id", db.Integer, db.ForeignKey("plants.id"), primary_key=True),
    db.Column("disease_id", db.Integer, db.ForeignKey("diseases.id"), primary_key=True),
)


class Disease(db.Model):
    __tablename__ = "diseases"

    id = db.Column(db.Integer, primary_key=True)
    slug = db.Column(db.String(80), unique=True, nullable=False)
    name = db.Column(db.String(150), nullable=False)
    symptoms = db.Column(db.Text, nullable=True)  # newline-separated
    causes = db.Column(db.Text, nullable=True)  # newline-separated
    prevention = db.Column(db.Text, nullable=True)  # newline-separated
    recommended_actions = db.Column(db.Text, nullable=True)  # newline-separated (educational only)

    def to_dict(self):
        from app.models.plant import _split

        return {
            "slug": self.slug,
            "name": self.name,
            "symptoms": _split(self.symptoms, "\n"),
            "causes": _split(self.causes, "\n"),
            "prevention": _split(self.prevention, "\n"),
            "recommendedActions": _split(self.recommended_actions, "\n"),
        }
