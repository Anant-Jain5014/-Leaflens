"""Seeds the database with the same demo species catalogue used on the frontend
(src/data/plants.js) so both halves of the app show consistent data, plus diseases and a
demo admin account.

Usage:
    flask --app run.py shell -c "from app.seed import run; run()"
or:
    python -m app.seed
"""

from app import create_app
from app.extensions import db
from app.models import Plant, PlantImage, Disease, User

DISEASES = [
    {
        "slug": "powdery-mildew",
        "name": "Powdery Mildew",
        "symptoms": "White powdery spots on leaves and stems\nDistorted new growth",
        "causes": "Fungal infection favored by humid, poorly ventilated conditions",
        "prevention": "Improve air circulation\nAvoid overhead watering\nSpace plants adequately",
        "recommended_actions": "Remove affected leaves\nConsult a local extension office for treatment options",
    },
    {
        "slug": "leaf-rust",
        "name": "Leaf Rust",
        "symptoms": "Orange-brown pustules on leaf undersides\nPremature leaf drop",
        "causes": "Fungal spores spread by wind and water splash",
        "prevention": "Rotate crops\nRemove infected debris\nAvoid wetting foliage",
        "recommended_actions": "Prune affected areas\nImprove airflow around plants",
    },
    {
        "slug": "black-spot",
        "name": "Black Spot",
        "symptoms": "Circular black spots with fringed edges on leaves\nYellowing around spots",
        "causes": "Fungal infection common in warm, wet conditions",
        "prevention": "Water at the base, not the foliage\nClean up fallen leaves",
        "recommended_actions": "Remove and dispose of infected leaves\nImprove air circulation",
    },
    {
        "slug": "root-rot",
        "name": "Root Rot",
        "symptoms": "Wilting despite moist soil\nSoft, blackened roots\nYellowing leaves",
        "causes": "Overwatering\nPoorly draining soil",
        "prevention": "Use well-draining soil and pots with drainage holes\nWater only when soil is dry",
        "recommended_actions": "Repot in fresh, dry soil\nTrim away affected roots",
    },
    {
        "slug": "tulip-fire",
        "name": "Tulip Fire",
        "symptoms": "Scorched-looking grey-brown leaf spots\nDistorted flowers",
        "causes": "Botrytis fungal infection, favored by cool wet weather",
        "prevention": "Avoid planting in the same spot yearly\nRemove infected bulbs",
        "recommended_actions": "Destroy infected plant material\nImprove soil drainage",
    },
    {
        "slug": "citrus-canker",
        "name": "Citrus Canker",
        "symptoms": "Raised corky lesions on leaves, stems, and fruit",
        "causes": "Bacterial infection spread by rain and wind",
        "prevention": "Use disease-free planting stock\nDisinfect pruning tools",
        "recommended_actions": "Report to local agricultural authority\nRemove severely infected plants",
    },
]

PLANTS = [
    {
        "common_name": "Common Daisy",
        "scientific_name": "Bellis perennis",
        "family": "Asteraceae",
        "specimen_no": "014",
        "imagenet_labels": "daisy",
        "image": "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=800&q=80",
        "description": "A low-growing perennial with white ray florets around a yellow disc, common in lawns and meadows across temperate regions.",
        "habitat": "Lawns, meadows, temperate regions",
        "distribution": "Europe, Western Asia",
        "care": {"light": "Full sun to partial shade", "water": "Keep soil evenly moist", "soil": "Well-drained loam", "difficulty": "Easy"},
        "medicine": {
            "parts_used": "Leaves,Flowers",
            "traditional_uses": "Topical use on minor bruises in folk herbalism\nInfused as a mild tea for occasional coughs",
            "preparation": "Dried flowers steeped in hot water for 5-10 minutes.",
            "precautions": "Not a substitute for medical treatment\nMay cause allergic reaction in people sensitive to Asteraceae plants",
            "references": "Traditional European herbal compendiums (educational reference only)",
        },
        "diseases": ["powdery-mildew"],
    },
    {
        "common_name": "Common Sunflower",
        "scientific_name": "Helianthus annuus",
        "family": "Asteraceae",
        "specimen_no": "027",
        "imagenet_labels": "sunflower,daisy",
        "image": "https://images.unsplash.com/photo-1470509037663-253afd7f0f51?w=800&q=80",
        "description": "A tall annual known for its large flower heads that track the sun in early growth stages (heliotropism).",
        "habitat": "Open fields, cultivated farmland",
        "distribution": "North America",
        "care": {"light": "Full sun (6+ hours)", "water": "Deep watering weekly once established", "soil": "Rich, well-drained soil", "difficulty": "Easy"},
        "medicine": {
            "parts_used": "Seeds,Petals",
            "traditional_uses": "Seed oil used traditionally as a carrier oil for skin preparations",
            "preparation": "Cold-pressed seed oil.",
            "precautions": "Seed oil allergies are possible\nEducational reference only",
            "references": "Ethnobotanical surveys of Indigenous North American plant use",
        },
        "diseases": ["leaf-rust"],
    },
    {
        "common_name": "Garden Rose",
        "scientific_name": "Rosa x hybrida",
        "family": "Rosaceae",
        "specimen_no": "003",
        "imagenet_labels": "rose",
        "image": "https://images.unsplash.com/photo-1548586196-aa5803b77379?w=800&q=80",
        "description": "A woody perennial flowering shrub cultivated worldwide for its fragrant, layered blooms.",
        "habitat": "Gardens, cultivated landscapes",
        "distribution": "Widely cultivated hybrid, Asian and European rose species ancestry",
        "care": {"light": "Full sun", "water": "Regular watering, avoid wetting foliage", "soil": "Fertile, slightly acidic, well-drained", "difficulty": "Moderate"},
        "medicine": {
            "parts_used": "Petals,Hips",
            "traditional_uses": "Rose hip infusions used traditionally as a source of vitamin C\nPetal-infused water used in traditional skincare",
            "preparation": "Dried hips simmered gently, avoiding boiling to preserve vitamin C.",
            "precautions": "Educational reference only, not a treatment for any condition",
            "references": "Historical European herbal texts on Rosa species",
        },
        "diseases": ["black-spot", "powdery-mildew"],
    },
    {
        "common_name": "Aloe Vera",
        "scientific_name": "Aloe vera",
        "family": "Asphodelaceae",
        "specimen_no": "041",
        "imagenet_labels": "aloe",
        "image": "https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=800&q=80",
        "description": "A succulent species with thick, serrated leaves storing a clear gel, widely grown as a houseplant.",
        "habitat": "Arid regions, houseplant cultivation",
        "distribution": "Arabian Peninsula",
        "care": {"light": "Bright indirect light", "water": "Allow soil to dry fully between watering", "soil": "Sandy, fast-draining cactus mix", "difficulty": "Easy"},
        "medicine": {
            "parts_used": "Leaf gel",
            "traditional_uses": "Gel applied topically in traditional practice for minor skin irritation\nUsed in traditional skincare preparations",
            "preparation": "Fresh gel scraped from a split leaf, applied directly.",
            "precautions": "Do not ingest the outer leaf latex without professional guidance\nDiscontinue if skin irritation occurs\nEducational reference only",
            "references": "Traditional Arabian and Ayurvedic plant-use records",
        },
        "diseases": ["root-rot"],
    },
    {
        "common_name": "Peppermint",
        "scientific_name": "Mentha x piperita",
        "family": "Lamiaceae",
        "specimen_no": "058",
        "imagenet_labels": "mint",
        "image": "https://images.unsplash.com/photo-1628556270448-4d4e4148e1b1?w=800&q=80",
        "description": "A fast-spreading aromatic herb with square stems and serrated leaves, a natural hybrid of watermint and spearmint.",
        "habitat": "Moist soils, streambanks, gardens",
        "distribution": "Europe",
        "care": {"light": "Partial shade to full sun", "water": "Keep consistently moist", "soil": "Rich, moist soil; grows well in containers to control spreading", "difficulty": "Easy"},
        "medicine": {
            "parts_used": "Leaves",
            "traditional_uses": "Leaf tea used traditionally to ease occasional digestive discomfort\nCrushed leaves used in traditional aromatic preparations",
            "preparation": "Fresh or dried leaves steeped in hot water for 5 minutes.",
            "precautions": "May interact with certain medications\nEducational reference only",
            "references": "European and Middle Eastern traditional herbal use records",
        },
        "diseases": ["leaf-rust"],
    },
    {
        "common_name": "Garden Tulip",
        "scientific_name": "Tulipa gesneriana",
        "family": "Liliaceae",
        "specimen_no": "009",
        "imagenet_labels": "tulip",
        "image": "https://images.unsplash.com/photo-1520763185298-1b434c919102?w=800&q=80",
        "description": "A bulbous spring-flowering perennial cultivated in thousands of ornamental varieties.",
        "habitat": "Gardens, cultivated beds",
        "distribution": "Central Asia, naturalized in the Netherlands",
        "care": {"light": "Full sun", "water": "Moderate, reduce after flowering", "soil": "Well-drained, neutral pH", "difficulty": "Moderate"},
        "medicine": {
            "parts_used": "",
            "traditional_uses": "No significant traditional medicinal use documented",
            "preparation": "N/A",
            "precautions": "Bulbs are toxic if ingested - keep away from pets and children",
            "references": "General botanical toxicity references",
        },
        "diseases": ["tulip-fire"],
    },
    {
        "common_name": "Maize",
        "scientific_name": "Zea mays",
        "family": "Poaceae",
        "specimen_no": "072",
        "imagenet_labels": "corn,ear",
        "image": "https://images.unsplash.com/photo-1601472543601-a3b6d2fb2f22?w=800&q=80",
        "description": "A tall cereal grass cultivated globally for grain, one of the most widely grown crops in the world.",
        "habitat": "Cultivated farmland",
        "distribution": "Mesoamerica",
        "care": {"light": "Full sun", "water": "Regular deep watering, especially during tasseling", "soil": "Fertile, well-drained, nitrogen-rich", "difficulty": "Moderate"},
        "medicine": {
            "parts_used": "Silk (stigmas)",
            "traditional_uses": "Corn silk tea used traditionally as a mild diuretic in folk practice",
            "preparation": "Fresh or dried silk steeped in hot water.",
            "precautions": "Educational reference only\nConsult a professional before use",
            "references": "Mesoamerican and North American traditional plant-use records",
        },
        "diseases": ["leaf-rust"],
    },
    {
        "common_name": "Lemon Tree",
        "scientific_name": "Citrus limon",
        "family": "Rutaceae",
        "specimen_no": "033",
        "imagenet_labels": "lemon",
        "image": "https://images.unsplash.com/photo-1590502593389-b6ee2e0f01f9?w=800&q=80",
        "description": "An evergreen citrus tree valued for its acidic, aromatic fruit and glossy dark green leaves.",
        "habitat": "Orchards, warm-climate gardens",
        "distribution": "Asia (likely northeastern India / northern Myanmar)",
        "care": {"light": "Full sun", "water": "Regular watering, allow top inch of soil to dry", "soil": "Well-drained, slightly acidic", "difficulty": "Moderate"},
        "medicine": {
            "parts_used": "Fruit,Peel",
            "traditional_uses": "Fruit juice used traditionally in folk remedies for occasional sore throat\nPeel used in traditional preparations for its aromatic oils",
            "preparation": "Fresh juice diluted with warm water.",
            "precautions": "Citrus acid may irritate sensitive skin or teeth enamel with overuse",
            "references": "Mediterranean and South Asian traditional plant-use records",
        },
        "diseases": ["citrus-canker"],
    },
]


def run():
    app = create_app()
    with app.app_context():
        db.create_all()

        added_diseases = 0
        for d in DISEASES:
            if not Disease.query.filter_by(slug=d["slug"]).first():
                db.session.add(Disease(**d))
                added_diseases += 1
        db.session.commit()
        if added_diseases:
            print(f"Added {added_diseases} new disease(s).")

        disease_map = {d.slug: d for d in Disease.query.all()}
        added_plants = 0
        for p in PLANTS:
            if Plant.query.filter_by(scientific_name=p["scientific_name"]).first():
                continue  # already seeded — skip so re-running is always safe

            plant = Plant(
                common_name=p["common_name"],
                scientific_name=p["scientific_name"],
                family=p["family"],
                specimen_no=p["specimen_no"],
                imagenet_labels=p["imagenet_labels"],
                description=p["description"],
                habitat=p["habitat"],
                distribution=p["distribution"],
                care_light=p["care"]["light"],
                care_water=p["care"]["water"],
                care_soil=p["care"]["soil"],
                care_difficulty=p["care"]["difficulty"],
                medicine_parts_used=p["medicine"]["parts_used"],
                medicine_traditional_uses=p["medicine"]["traditional_uses"],
                medicine_preparation=p["medicine"]["preparation"],
                medicine_precautions=p["medicine"]["precautions"],
                medicine_references=p["medicine"]["references"],
            )
            plant.diseases = [disease_map[slug] for slug in p["diseases"] if slug in disease_map]
            db.session.add(plant)
            db.session.flush()
            db.session.add(PlantImage(plant_id=plant.id, url=p["image"]))
            added_plants += 1
        db.session.commit()
        if added_plants:
            print(f"Added {added_plants} new plant(s).")
        else:
            print("No new plants to add — everything in the list is already in the database.")

        if not User.query.filter_by(email="admin@leaflens.app").first():
            admin = User(name="Admin", email="admin@leaflens.app", role="admin")
            admin.set_password("admin12345")
            db.session.add(admin)
            db.session.commit()
            print("Seeded demo admin: admin@leaflens.app / admin12345")


if __name__ == "__main__":
    run()
