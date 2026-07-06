// Mock plant knowledge base for LeafLens AI.
// imagenetLabels: keywords that map a MobileNet (ImageNet) prediction to this specimen record.
export const plants = [
  {
    id: 'daisy',
    imagenetLabels: ['daisy'],
    commonName: 'Common Daisy',
    scientificName: 'Bellis perennis',
    family: 'Asteraceae',
    specimenNo: '014',
    image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=800&q=80',
    description:
      'A low-growing perennial with white ray florets around a yellow disc, common in lawns and meadows across temperate regions.',
    nativeRegion: 'Europe, Western Asia',
    care: {
      light: 'Full sun to partial shade',
      water: 'Keep soil evenly moist',
      soil: 'Well-drained loam',
      difficulty: 'Easy',
    },
    medicine: {
      partsUsed: ['Leaves', 'Flowers'],
      traditionalUses: [
        'Topical use on minor bruises in folk herbalism',
        'Infused as a mild tea for occasional coughs',
      ],
      preparation: 'Dried flowers steeped in hot water for 5–10 minutes.',
      precautions: [
        'Not a substitute for medical treatment',
        'May cause allergic reaction in people sensitive to Asteraceae plants',
      ],
      references: ['Traditional European herbal compendiums (educational reference only)'],
    },
    diseasesKnown: ['powdery-mildew'],
  },
  {
    id: 'sunflower',
    imagenetLabels: ['daisy', 'sunflower'],
    commonName: 'Common Sunflower',
    scientificName: 'Helianthus annuus',
    family: 'Asteraceae',
    specimenNo: '027',
    image: 'https://images.unsplash.com/photo-1470509037663-253afd7f0f51?w=800&q=80',
    description:
      'A tall annual known for its large flower heads that track the sun in early growth stages (heliotropism).',
    nativeRegion: 'North America',
    care: {
      light: 'Full sun (6+ hours)',
      water: 'Deep watering weekly once established',
      soil: 'Rich, well-drained soil',
      difficulty: 'Easy',
    },
    medicine: {
      partsUsed: ['Seeds', 'Petals'],
      traditionalUses: ['Seed oil used traditionally as a carrier oil for skin preparations'],
      preparation: 'Cold-pressed seed oil.',
      precautions: ['Seed oil allergies are possible', 'Educational reference only'],
      references: ['Ethnobotanical surveys of Indigenous North American plant use'],
    },
    diseasesKnown: ['leaf-rust'],
  },
  {
    id: 'rose',
    imagenetLabels: ['rose'],
    commonName: 'Garden Rose',
    scientificName: 'Rosa × hybrida',
    family: 'Rosaceae',
    specimenNo: '003',
    image: 'https://images.unsplash.com/photo-1548586196-aa5803b77379?w=800&q=80',
    description:
      'A woody perennial flowering shrub cultivated worldwide for its fragrant, layered blooms.',
    nativeRegion: 'Widely cultivated hybrid, Asian and European rose species ancestry',
    care: {
      light: 'Full sun',
      water: 'Regular watering, avoid wetting foliage',
      soil: 'Fertile, slightly acidic, well-drained',
      difficulty: 'Moderate',
    },
    medicine: {
      partsUsed: ['Petals', 'Hips'],
      traditionalUses: [
        'Rose hip infusions used traditionally as a source of vitamin C',
        'Petal-infused water used in traditional skincare',
      ],
      preparation: 'Dried hips simmered gently, avoiding boiling to preserve vitamin C.',
      precautions: ['Educational reference only, not a treatment for any condition'],
      references: ['Historical European herbal texts on Rosa species'],
    },
    diseasesKnown: ['black-spot', 'powdery-mildew'],
  },
  {
    id: 'aloe',
    imagenetLabels: ['aloe'],
    commonName: 'Aloe Vera',
    scientificName: 'Aloe vera',
    family: 'Asphodelaceae',
    specimenNo: '041',
    image: 'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=800&q=80',
    description:
      'A succulent species with thick, serrated leaves storing a clear gel, widely grown as a houseplant.',
    nativeRegion: 'Arabian Peninsula',
    care: {
      light: 'Bright indirect light',
      water: 'Allow soil to dry fully between watering',
      soil: 'Sandy, fast-draining cactus mix',
      difficulty: 'Easy',
    },
    medicine: {
      partsUsed: ['Leaf gel'],
      traditionalUses: [
        'Gel applied topically in traditional practice for minor skin irritation',
        'Used in traditional skincare preparations',
      ],
      preparation: 'Fresh gel scraped from a split leaf, applied directly.',
      precautions: [
        'Do not ingest the outer leaf latex without professional guidance',
        'Discontinue if skin irritation occurs',
        'Educational reference only',
      ],
      references: ['Traditional Arabian and Ayurvedic plant-use records'],
    },
    diseasesKnown: ['root-rot'],
  },
  {
    id: 'mint',
    imagenetLabels: ['mint'],
    commonName: 'Peppermint',
    scientificName: 'Mentha × piperita',
    family: 'Lamiaceae',
    specimenNo: '058',
    image: 'https://images.unsplash.com/photo-1628556270448-4d4e4148e1b1?w=800&q=80',
    description:
      'A fast-spreading aromatic herb with square stems and serrated leaves, a natural hybrid of watermint and spearmint.',
    nativeRegion: 'Europe',
    care: {
      light: 'Partial shade to full sun',
      water: 'Keep consistently moist',
      soil: 'Rich, moist soil; grows well in containers to control spreading',
      difficulty: 'Easy',
    },
    medicine: {
      partsUsed: ['Leaves'],
      traditionalUses: [
        'Leaf tea used traditionally to ease occasional digestive discomfort',
        'Crushed leaves used in traditional aromatic preparations',
      ],
      preparation: 'Fresh or dried leaves steeped in hot water for 5 minutes.',
      precautions: ['May interact with certain medications', 'Educational reference only'],
      references: ['European and Middle Eastern traditional herbal use records'],
    },
    diseasesKnown: ['leaf-rust'],
  },
  {
    id: 'tulip',
    imagenetLabels: ['tulip'],
    commonName: 'Garden Tulip',
    scientificName: 'Tulipa gesneriana',
    family: 'Liliaceae',
    specimenNo: '009',
    image: 'https://images.unsplash.com/photo-1520763185298-1b434c919102?w=800&q=80',
    description:
      'A bulbous spring-flowering perennial cultivated in thousands of ornamental varieties.',
    nativeRegion: 'Central Asia, naturalized in the Netherlands',
    care: {
      light: 'Full sun',
      water: 'Moderate, reduce after flowering',
      soil: 'Well-drained, neutral pH',
      difficulty: 'Moderate',
    },
    medicine: {
      partsUsed: [],
      traditionalUses: ['No significant traditional medicinal use documented'],
      preparation: 'N/A',
      precautions: ['Bulbs are toxic if ingested — keep away from pets and children'],
      references: ['General botanical toxicity references'],
    },
    diseasesKnown: ['tulip-fire'],
  },
  {
    id: 'corn',
    imagenetLabels: ['corn', 'ear'],
    commonName: 'Maize',
    scientificName: 'Zea mays',
    family: 'Poaceae',
    specimenNo: '072',
    image: 'https://images.unsplash.com/photo-1601472543601-a3b6d2fb2f22?w=800&q=80',
    description:
      'A tall cereal grass cultivated globally for grain, one of the most widely grown crops in the world.',
    nativeRegion: 'Mesoamerica',
    care: {
      light: 'Full sun',
      water: 'Regular deep watering, especially during tasseling',
      soil: 'Fertile, well-drained, nitrogen-rich',
      difficulty: 'Moderate',
    },
    medicine: {
      partsUsed: ['Silk (stigmas)'],
      traditionalUses: ['Corn silk tea used traditionally as a mild diuretic in folk practice'],
      preparation: 'Fresh or dried silk steeped in hot water.',
      precautions: ['Educational reference only', 'Consult a professional before use'],
      references: ['Mesoamerican and North American traditional plant-use records'],
    },
    diseasesKnown: ['leaf-rust'],
  },
  {
    id: 'lemon',
    imagenetLabels: ['lemon'],
    commonName: 'Lemon Tree',
    scientificName: 'Citrus limon',
    family: 'Rutaceae',
    specimenNo: '033',
    image: 'https://images.unsplash.com/photo-1590502593389-b6ee2e0f01f9?w=800&q=80',
    description:
      'An evergreen citrus tree valued for its acidic, aromatic fruit and glossy dark green leaves.',
    nativeRegion: 'Asia (likely northeastern India / northern Myanmar)',
    care: {
      light: 'Full sun',
      water: 'Regular watering, allow top inch of soil to dry',
      soil: 'Well-drained, slightly acidic',
      difficulty: 'Moderate',
    },
    medicine: {
      partsUsed: ['Fruit', 'Peel'],
      traditionalUses: [
        'Fruit juice used traditionally in folk remedies for occasional sore throat',
        'Peel used in traditional preparations for its aromatic oils',
      ],
      preparation: 'Fresh juice diluted with warm water.',
      precautions: ['Citrus acid may irritate sensitive skin or teeth enamel with overuse'],
      references: ['Mediterranean and South Asian traditional plant-use records'],
    },
    diseasesKnown: ['citrus-canker'],
  },
]

export const diseases = {
  'powdery-mildew': {
    name: 'Powdery Mildew',
    symptoms: ['White powdery spots on leaves and stems', 'Distorted new growth'],
    causes: ['Fungal infection favored by humid, poorly ventilated conditions'],
    prevention: ['Improve air circulation', 'Avoid overhead watering', 'Space plants adequately'],
    recommendedActions: ['Remove affected leaves', 'Consult a local extension office for treatment options'],
  },
  'leaf-rust': {
    name: 'Leaf Rust',
    symptoms: ['Orange-brown pustules on leaf undersides', 'Premature leaf drop'],
    causes: ['Fungal spores spread by wind and water splash'],
    prevention: ['Rotate crops', 'Remove infected debris', 'Avoid wetting foliage'],
    recommendedActions: ['Prune affected areas', 'Improve airflow around plants'],
  },
  'black-spot': {
    name: 'Black Spot',
    symptoms: ['Circular black spots with fringed edges on leaves', 'Yellowing around spots'],
    causes: ['Fungal infection common in warm, wet conditions'],
    prevention: ['Water at the base, not the foliage', 'Clean up fallen leaves'],
    recommendedActions: ['Remove and dispose of infected leaves', 'Improve air circulation'],
  },
  'root-rot': {
    name: 'Root Rot',
    symptoms: ['Wilting despite moist soil', 'Soft, blackened roots', 'Yellowing leaves'],
    causes: ['Overwatering', 'Poorly draining soil'],
    prevention: ['Use well-draining soil and pots with drainage holes', 'Water only when soil is dry'],
    recommendedActions: ['Repot in fresh, dry soil', 'Trim away affected roots'],
  },
  'tulip-fire': {
    name: 'Tulip Fire',
    symptoms: ['Scorched-looking grey-brown leaf spots', 'Distorted flowers'],
    causes: ['Botrytis fungal infection, favored by cool wet weather'],
    prevention: ['Avoid planting in the same spot yearly', 'Remove infected bulbs'],
    recommendedActions: ['Destroy infected plant material', 'Improve soil drainage'],
  },
  'citrus-canker': {
    name: 'Citrus Canker',
    symptoms: ['Raised corky lesions on leaves, stems, and fruit'],
    causes: ['Bacterial infection spread by rain and wind'],
    prevention: ['Use disease-free planting stock', 'Disinfect pruning tools'],
    recommendedActions: ['Report to local agricultural authority', 'Remove severely infected plants'],
  },
}

export function findPlantByLabel(label) {
  const lower = label.toLowerCase()
  return plants.find((p) => p.imagenetLabels.some((kw) => lower.includes(kw)))
}

export function searchPlants(query) {
  const q = query.trim().toLowerCase()
  if (!q) return plants
  return plants.filter(
    (p) =>
      p.commonName.toLowerCase().includes(q) ||
      p.scientificName.toLowerCase().includes(q) ||
      p.family.toLowerCase().includes(q)
  )
}
