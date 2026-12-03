export type TechniqueTradition =
  | 'indian_samhita'
  | 'hellenistic'
  | 'persian_arabic'
  | 'medieval'
  | 'modern_western';

export type TechniqueSourceStatus =
  | 'source_verified'
  | 'source_partially_verified'
  | 'ambiguous_ocr'
  | 'incomplete_source'
  | 'interpretation'
  | 'experimental'
  | 'pending_research'
  | 'retired';

export interface MediniTechniqueEntry {
  techniqueId: string;
  name: string;
  alternativeNames: string[];
  tradition: TechniqueTradition;
  astrologer: string;
  book: string;
  chapter: string;
  page?: string;
  formula: string;
  requiredInputs: string[];
  eventCategories: string[];
  sourceValidation: TechniqueSourceStatus;
  limitations: string;
  implementationStatus: 'implemented' | 'partial' | 'pending_research';
}

export const MEDINI_TECHNIQUE_REGISTRY: ReadonlyArray<MediniTechniqueEntry> = [
  {
    techniqueId: 'IND-SAM-01',
    name: '60 Samvatsara & 10 Akashiya Officials',
    alternativeNames: ['Nava Nayaka Mandal', 'Varshaphala Cabinet'],
    tradition: 'indian_samhita',
    astrologer: 'Classical Samhita Tradition',
    book: 'Mediniya Jyotish / Brihat Samhita',
    chapter: 'Chapters 1–2',
    page: '4–36',
    formula: '(Vikram + 9) mod 60; Weekday lords of Chaitra Shukla 1 & Sankrantis',
    requiredInputs: ['year', 'latitude', 'longitude', 'ayanamsha'],
    eventCategories: ['governance', 'rainfall', 'agriculture', 'commodities'],
    sourceValidation: 'source_verified',
    limitations: 'Detailed Lbdhi/Shesha table remainder-zero edge cases flagged.',
    implementationStatus: 'implemented',
  },
  {
    techniqueId: 'IND-MET-01',
    name: '9 Megha, 12 Naga, 4 Stambha, Rohini Vasa & Sapta Nadi',
    alternativeNames: ['Vrishti Shastra', 'Ardra Pravesha'],
    tradition: 'indian_samhita',
    astrologer: 'Varahamihira & Classical Weather Samhita',
    book: 'Mediniya Jyotish / Brihat Samhita',
    chapter: 'Chapters 5–6',
    page: '52–69',
    formula: 'Megha = (Shaka * 8) mod 9; Naga = (Shaka + 2) mod 12; 28-Nakshatra Sapta Nadi',
    requiredInputs: ['year', 'ardraIngressUtc', 'planetaryNakshatras'],
    eventCategories: ['rainfall', 'drought', 'flood', 'agriculture'],
    sourceValidation: 'source_verified',
    limitations: 'Visual winter-to-summer table on p. 63–64 requires manual image verification for unprinted rows.',
    implementationStatus: 'implemented',
  },
  {
    techniqueId: 'IND-SBC-01',
    name: '28-Nakshatra Sarvatobhadra Chakra & Koorma Chakra',
    alternativeNames: ['Trailokya Deepika', 'Desha Vibhaga'],
    tradition: 'indian_samhita',
    astrologer: 'Varahamihira / Narpatijayacharya',
    book: 'Brihat Samhita / Mediniya Jyotish',
    chapter: 'Chapters 4 & 9',
    page: '44–51, 78–86',
    formula: '9x9 28-Nakshatra Vedha (Sammukha/Vama/Dakshina) & 9-direction Tortoise mapping',
    requiredInputs: ['utcMs', 'planetaryLongitudes', 'ayanamsha'],
    eventCategories: ['geopolitics', 'disasters', 'commodities'],
    sourceValidation: 'source_partially_verified',
    limitations: 'Full Akshara-to-commodity mapping uses curated subset; historical place names preserved separately.',
    implementationStatus: 'implemented',
  },
  {
    techniqueId: 'HEL-PTO-01',
    name: 'Cardinal Ingresses & Triplicity Regional Judgement',
    alternativeNames: ['Tetrabiblos Book II', 'Equinox & Solstice Horoscopes'],
    tradition: 'hellenistic',
    astrologer: 'Claudius Ptolemy',
    book: 'Tetrabiblos',
    chapter: 'Book II (Ch. 3–8, 10–13)',
    formula: 'Tropical 0° Aries/Cancer/Libra/Capricorn Sun ingress + Eclipse Triplicity & Fixed Stars',
    requiredInputs: ['year', 'latitude', 'longitude', 'tropicalLongitudes'],
    eventCategories: ['governance', 'weather', 'eclipses', 'geopolitics'],
    sourceValidation: 'source_verified',
    limitations: 'Ptolemy regional triplicities reflect classical Mediterranean-Asian divisions.',
    implementationStatus: 'implemented',
  },
  {
    techniqueId: 'PER-ABU-01',
    name: 'Great Conjunctions (Lesser, Middle & Greater) & World Revolution',
    alternativeNames: ['Kitab al-Milal wa-l-Duwal', 'Qiranat'],
    tradition: 'persian_arabic',
    astrologer: "Abu Ma'shar & Masha'allah",
    book: 'On Great Conjunctions / Book of Religions and Dynasties',
    chapter: 'Treatises 1–2',
    formula: '20-yr Jupiter–Saturn conjunction, ~240-yr Triplicity Shift (Air Era 2020), ~960-yr Greater Cycle; Aries Revolution Lord of the Year',
    requiredInputs: ['year', 'utcMs', 'latitude', 'longitude'],
    eventCategories: ['dynasty_regime', 'geopolitics', 'economy', 'religion_society'],
    sourceValidation: 'source_verified',
    limitations: 'Triplicity shift transition effects span multi-decade historical windows.',
    implementationStatus: 'implemented',
  },
  {
    techniqueId: 'MED-LIL-01',
    name: 'Annus Tenebrosus Eclipse Decanate & Duration Scaling',
    alternativeNames: ['Lilly Eclipse Judgement', 'Bonatti World Revolutions'],
    tradition: 'medieval',
    astrologer: 'William Lilly / Guido Bonatti / Abraham Ibn Ezra',
    book: 'Annus Tenebrosus (1652) / Liber Astronomiae / Sefer ha-Olam',
    chapter: 'Eclipse Rules & World Revolutions',
    formula: 'Solar eclipse duration in hours -> years of effect; Lunar eclipse duration in hours -> months; Decanate (10°) lord',
    requiredInputs: ['year', 'eclipseDurationMinutes', 'eclipseDegree'],
    eventCategories: ['eclipses', 'war', 'governance'],
    sourceValidation: 'source_verified',
    limitations: 'Firdaria applied to nations is explicitly marked experimental.',
    implementationStatus: 'implemented',
  },
  {
    techniqueId: 'MOD-WES-01',
    name: 'Outer-Planet Cycles, Astrocartography & Ebertin Midpoints',
    alternativeNames: ['Mundane Cycles', 'Cosmobiology'],
    tradition: 'modern_western',
    astrologer: 'C.E.O. Carter / André Barbault / Reinhold Ebertin',
    book: 'Mundane Astrology / Planetary Cycles / Combination of Stellar Influences',
    chapter: 'Modern Mundane & Midpoint Systems',
    formula: 'Saturn–Pluto/Neptune/Uranus angular cycles, Capital ACG lines (MC/IC/ASC/DSC), 90° dial midpoints',
    requiredInputs: ['utcMs', 'planetaryLongitudes', 'capitalCoords'],
    eventCategories: ['geopolitics', 'markets', 'technology', 'disasters'],
    sourceValidation: 'source_verified',
    limitations: 'Modern outer-planet correlations are empirical research tools, not classical rules.',
    implementationStatus: 'implemented',
  },
];
