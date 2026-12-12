/**
 * 12-Vithi Taramandala & Nakshatra Star-Atlas
 * Based on Kalinath Mukherji's "Popular Hindu Astronomy: Taramandalas and Nakshatras"
 * (1969 reprint edition, Foreword by N. C. Lahiri, Rare Book Society of India archive).
 */

export interface MandalaEntry {
  sanskritName: string;
  iauConstellation: string;
  pagesRef: string;
  nakshatras: string[];
  keyStars: string[];
  isZodiacRasi?: boolean;
}

export interface VithiSection {
  roman: string;
  number: number;
  rasiEn: string;
  rasiSanskrit: string;
  rasiHi: string;
  pagesRef: string;
  mandalas: MandalaEntry[];
}

export interface VedicMythSkyExample {
  id: string;
  titleEn: string;
  titleHi: string;
  skyEquivalent: string;
  pagesRef: string;
  noteEn: string;
  noteHi: string;
}

export const VEDIC_MYTH_SKY_EXAMPLES: VedicMythSkyExample[] = [
  {
    id: 'chayapatha',
    titleEn: 'I. Chayapatha (Milky Way)',
    titleHi: 'I. छायापथ (आकाशगंगा)',
    skyEquivalent: 'Milky Way Galaxy Band',
    pagesRef: 'pp. 7–26',
    noteEn: 'Mapped as Somapa, the Path of the Sun & Spirits, Celestial River (Mandakini), Mountain, Snake, and Celestial Bridge.',
    noteHi: 'सोमपा, पितृ/देवयान, आकाशीय नदी (मंदाकिनी), पर्वत, सर्प एवं सेतु के रूप में वर्णित।',
  },
  {
    id: 'krittika',
    titleEn: 'II. Krittika Nakshatra',
    titleHi: 'II. कृत्तिका नक्षत्र',
    skyEquivalent: 'Pleiades (M45, Taurus)',
    pagesRef: 'pp. 26–31',
    noteEn: 'The earliest Vedic lunar-mansion marker (Yogatara Alcyone / η Tauri), historically marking the vernal equinox epoch.',
    noteHi: 'वैदिक काल का प्रमुख नक्षत्र-आदि बिंदु (योगतारा: अल्साइऑन / η Tauri)।',
  },
  {
    id: 'orion_mriga',
    titleEn: 'III. Mrigashirsha, Rohini & Mrigavyadha',
    titleHi: 'III. मृगशिरा, रोहिणी एवं मृगव्याध',
    skyEquivalent: 'Orion, Aldebaran (α Tau) & Sirius (α CMa)',
    pagesRef: 'pp. 31–37',
    noteEn: 'Classical Prajapati–Rohini–Rudra allegory mapped directly onto Orion (Mriga-Mandala), Orion’s Belt (Ishu Trikanda) & Sirius (Lubdhaka).',
    noteHi: 'प्रजापति–रोहिणी–रुद्र रूपक का सीधा संबंध मृग मंडल (ओरियन), इषु त्रिकांड व लुब्धक (सिरियस) से।',
  },
  {
    id: 'dogs',
    titleEn: 'IV–VI. Shvan, Sarama & Sarameya-yugala',
    titleHi: 'IV–VI. श्वान, सरमा एवं सारमेय-युगल',
    skyEquivalent: 'Canis Major, Procyon (CMi) & Canes Venatici',
    pagesRef: 'pp. 38–44',
    noteEn: 'Vedic guardians of the celestial path (Yama’s two dogs) traced to the bright dog-star constellations.',
    noteHi: 'यम के दो दिव्य श्वानों का संबंध कैनिस मेजर, प्रोसायन एवं कैनिस वेनैटिसी से।',
  },
  {
    id: 'bhutesa',
    titleEn: 'VII. Bhutesha Mandala',
    titleHi: 'VII. भूतेश मंडल',
    skyEquivalent: 'Bootes (Arcturus / Svati)',
    pagesRef: 'pp. 45–48',
    noteEn: 'Northern herdsman constellation anchoring the brilliant orange star Svati (α Bootis / Arcturus).',
    noteHi: 'उत्तरी आकाश का प्रमुख मंडल जिसका मुख्य तारा स्वाति (Arcturus) है।',
  },
  {
    id: 'yama_mula_planets',
    titleEn: 'VIII–X. Yama Deva, Mula, Budha & Mangala',
    titleHi: 'VIII–X. यम देव, मूला, बुध एवं मंगल',
    skyEquivalent: 'Sun, Galactic Center / Scorpius Sting, Mercury & Mars',
    pagesRef: 'pp. 48–63',
    noteEn: 'Astronomical decoding of Yama/Surya, Bhishak, the root-stars of Mula in Scorpius, and planetary myths of Budha & Mangala.',
    noteHi: 'सूर्य/यम, भिषक्, वृश्चिक के मूला नक्षत्र तथा बुध व मंगल की खगोलीय पृष्ठभूमि।',
  },
];

export const TARAMANDALA_12_VITHIS: VithiSection[] = [
  {
    roman: 'I',
    number: 1,
    rasiEn: 'Aries',
    rasiSanskrit: 'Mesha',
    rasiHi: 'मेष',
    pagesRef: 'pp. 64–74',
    mandalas: [
      { sanskritName: 'Parashu Mandala', iauConstellation: 'Perseus', pagesRef: 'pp. 64–66', nakshatras: [], keyStars: ['Mayavati', 'Renuka Munda (ρ Persei / Algol group)'] },
      { sanskritName: 'Trikona Mandala', iauConstellation: 'Triangulum', pagesRef: 'p. 67', nakshatras: [], keyStars: [] },
      { sanskritName: 'Mesha Mandala', iauConstellation: 'Aries', pagesRef: 'pp. 67–70', nakshatras: ['Ashvini', 'Apabharani (Bharani)'], keyStars: ['β/γ Arietis (Ashvini)', '35/39/41 Arietis (Bharani)'], isZodiacRasi: true },
      { sanskritName: 'Timi Mandala', iauConstellation: 'Cetus', pagesRef: 'pp. 70–73', nakshatras: [], keyStars: ['Mara Tara (Mira / ο Ceti)'] },
      { sanskritName: 'Yajnakunda Mandala', iauConstellation: 'Fornax', pagesRef: 'p. 73', nakshatras: [], keyStars: [] },
      { sanskritName: 'Yami Mandala', iauConstellation: 'Eridanus', pagesRef: 'pp. 73–74', nakshatras: [], keyStars: ['Vipramunda'] },
    ],
  },
  {
    roman: 'II',
    number: 2,
    rasiEn: 'Taurus',
    rasiSanskrit: 'Vrishabha',
    rasiHi: 'वृषभ',
    pagesRef: 'pp. 75–90',
    mandalas: [
      { sanskritName: 'Citrakramela Mandala', iauConstellation: 'Camelopardalis', pagesRef: 'p. 75', nakshatras: [], keyStars: [] },
      { sanskritName: 'Brahma Mandala', iauConstellation: 'Auriga', pagesRef: 'pp. 75–82', nakshatras: [], keyStars: ['Brahma-hridaya (Capella)', 'Ramavana (The Kids)'] },
      { sanskritName: 'Vrisha Mandala', iauConstellation: 'Taurus', pagesRef: 'pp. 82–89', nakshatras: ['Krittika', 'Rohini'], keyStars: ['Pleiades (Krittika)', 'Rohini / Rohit (Aldebaran)', 'Agni (Nath / β Tau)', 'Svaha'], isZodiacRasi: true },
      { sanskritName: 'Ghatika Mandala', iauConstellation: 'Horologium', pagesRef: 'p. 89', nakshatras: [], keyStars: [] },
      { sanskritName: 'Suvarnashrama Mandala', iauConstellation: 'Dorado', pagesRef: 'pp. 89–90', nakshatras: [], keyStars: [] },
      { sanskritName: 'Adhaka Mandala', iauConstellation: 'Reticulum', pagesRef: 'p. 90', nakshatras: [], keyStars: [] },
    ],
  },
  {
    roman: 'III',
    number: 3,
    rasiEn: 'Gemini',
    rasiSanskrit: 'Mithuna',
    rasiHi: 'मिथुन',
    pagesRef: 'pp. 91–137',
    mandalas: [
      { sanskritName: 'Mithuna Mandala', iauConstellation: 'Gemini', pagesRef: 'pp. 91–97', nakshatras: ['Punarvasu'], keyStars: ['Old Nakshatra Invaka', 'Castor & Pollux (Punarvasu)'], isZodiacRasi: true },
      { sanskritName: 'Kala-Purusha Mandala', iauConstellation: 'Orion', pagesRef: 'pp. 97–119', nakshatras: ['Mrigashira', 'Ardra'], keyStars: ['Apam Napat', 'Rudra', 'Vishvarupa', 'Skanda', 'Bahu', 'Mayura-tunda', 'Betelgeuse (Ardra)'] },
      { sanskritName: 'Shasha Mandala', iauConstellation: 'Lepus', pagesRef: 'pp. 120–121', nakshatras: [], keyStars: [] },
      { sanskritName: 'Kapota Mandala', iauConstellation: 'Columba', pagesRef: 'pp. 121–122', nakshatras: [], keyStars: [] },
      { sanskritName: 'Mrigavyadha Mandala', iauConstellation: 'Canis Major', pagesRef: 'pp. 122–128', nakshatras: [], keyStars: ['Lubdhaka (Sirius)', 'Ardra Lubdhaka'] },
      { sanskritName: 'Arnavayana Mandala', iauConstellation: 'Argo Navis', pagesRef: 'pp. 128–137', nakshatras: [], keyStars: ['Agastya (Canopus)', 'Kapila Tara'] },
      { sanskritName: 'Citrapata Mandala', iauConstellation: 'Pictor', pagesRef: 'p. 137', nakshatras: [], keyStars: [] },
      { sanskritName: 'Abhra Mandala', iauConstellation: 'Large Magellanic Cloud (Nebula Major)', pagesRef: 'p. 137', nakshatras: [], keyStars: [] },
      { sanskritName: 'Catvala Mandala', iauConstellation: 'Mensa', pagesRef: 'p. 137', nakshatras: [], keyStars: [] },
    ],
  },
  {
    roman: 'IV',
    number: 4,
    rasiEn: 'Cancer',
    rasiSanskrit: 'Karkata',
    rasiHi: 'कर्क',
    pagesRef: 'pp. 138–145',
    mandalas: [
      { sanskritName: 'Vanamarjara Mandala', iauConstellation: 'Lynx', pagesRef: 'p. 138', nakshatras: [], keyStars: [] },
      { sanskritName: 'Karkata Mandala', iauConstellation: 'Cancer', pagesRef: 'pp. 138–142', nakshatras: ['Tishya (Pushya)'], keyStars: ['Lopasa', 'Twin Stars Rasabhau (Asellus Borealis/Australis)', 'Matrika Madhuchakra (Beehive Cluster M44)'], isZodiacRasi: true },
      { sanskritName: 'Shuni Mandala', iauConstellation: 'Canis Minor', pagesRef: 'pp. 143–145', nakshatras: [], keyStars: ['Sarama (Procyon)', 'Old Nakshatra Bahu'] },
      { sanskritName: 'Ekashringi Mandala', iauConstellation: 'Monoceros', pagesRef: 'p. 145', nakshatras: [], keyStars: [] },
      { sanskritName: 'Krikalasa Mandala', iauConstellation: 'Chamaeleon', pagesRef: 'p. 145', nakshatras: [], keyStars: [] },
      { sanskritName: 'Patatri-mina Mandala', iauConstellation: 'Volans (Piscis Volans)', pagesRef: 'p. 145', nakshatras: [], keyStars: [] },
    ],
  },
  {
    roman: 'V',
    number: 5,
    rasiEn: 'Leo',
    rasiSanskrit: 'Simha',
    rasiHi: 'सिंह',
    pagesRef: 'pp. 146–159',
    mandalas: [
      { sanskritName: 'Simha-shavaka Mandala', iauConstellation: 'Leo Minor', pagesRef: 'p. 146', nakshatras: [], keyStars: [] },
      { sanskritName: 'Simha Mandala', iauConstellation: 'Leo', pagesRef: 'pp. 146–154', nakshatras: ['Magha', 'Purva Phalguni', 'Uttara Phalguni'], keyStars: ['Regulus (Magha)', 'Yama-raja-putra', 'δ Leo (P.Phalguni)', 'β Leo / Denebola (U.Phalguni)'], isZodiacRasi: true },
      { sanskritName: 'Hradasarpa Mandala', iauConstellation: 'Hydra', pagesRef: 'pp. 155–159', nakshatras: ['Ashlesha'], keyStars: ['Kaliya Star', 'Hydra Head (Ashlesha)'] },
      { sanskritName: 'Shashthamsha Mandala', iauConstellation: 'Sextans', pagesRef: 'p. 159', nakshatras: [], keyStars: [] },
      { sanskritName: 'Vayu-yantra Mandala', iauConstellation: 'Antlia (Pneumatica)', pagesRef: 'p. 159', nakshatras: [], keyStars: [] },
    ],
  },
  {
    roman: 'VI',
    number: 6,
    rasiEn: 'Virgo',
    rasiSanskrit: 'Kanya',
    rasiHi: 'कन्या',
    pagesRef: 'pp. 160–188',
    mandalas: [
      { sanskritName: 'Saptarshi Mandala', iauConstellation: 'Ursa Major', pagesRef: 'pp. 160–170', nakshatras: [], keyStars: ['Marici, Vasishtha, Angiras, Atri, Pulastya, Pulaha, Kratu', 'Arundhati (Alcor)'] },
      { sanskritName: 'Sarameya-yugala Mandala', iauConstellation: 'Canes Venatici', pagesRef: 'p. 171', nakshatras: [], keyStars: [] },
      { sanskritName: 'Karimunda Mandala', iauConstellation: 'Coma Berenices', pagesRef: 'pp. 171–172', nakshatras: [], keyStars: [] },
      { sanskritName: 'Kanya Mandala', iauConstellation: 'Virgo', pagesRef: 'pp. 173–182', nakshatras: ['Citra'], keyStars: ['Tara / Citra (Spica)', 'Savari (Vindemiatrix)', 'Apa', 'Apam-vatsa'], isZodiacRasi: true },
      { sanskritName: 'Suparna Mandala', iauConstellation: 'Corvus', pagesRef: 'pp. 182–184', nakshatras: ['Hasta'], keyStars: ['5-star hand asterism (Hasta)'] },
      { sanskritName: 'Kamsya Mandala', iauConstellation: 'Crater', pagesRef: 'p. 184', nakshatras: [], keyStars: [] },
      { sanskritName: 'Trishanku Mandala', iauConstellation: 'Crux (Southern Cross)', pagesRef: 'pp. 185–188', nakshatras: [], keyStars: ['Acrux / Mimosa'] },
      { sanskritName: 'Makshika Mandala', iauConstellation: 'Musca', pagesRef: 'p. 188', nakshatras: [], keyStars: [] },
    ],
  },
  {
    roman: 'VII',
    number: 7,
    rasiEn: 'Libra',
    rasiSanskrit: 'Tula',
    rasiHi: 'तुला',
    pagesRef: 'pp. 189–192',
    mandalas: [
      { sanskritName: 'Shishumara Mandala', iauConstellation: 'Ursa Minor', pagesRef: 'p. 189', nakshatras: [], keyStars: ['Dhruva (Polaris)'] },
      { sanskritName: 'Bhutesha Mandala', iauConstellation: 'Bootes', pagesRef: 'pp. 189–190', nakshatras: ['Svati'], keyStars: ['Svati (Arcturus)'] },
      { sanskritName: 'Tula Mandala', iauConstellation: 'Libra', pagesRef: 'pp. 190–191', nakshatras: ['Vishakha / Radha'], keyStars: ['α/β Librae (Vishakha)'], isZodiacRasi: true },
      { sanskritName: 'Shardula Mandala', iauConstellation: 'Lupus', pagesRef: 'p. 191', nakshatras: [], keyStars: ['Old Nakshatra Vyaghra'] },
      { sanskritName: 'Mahishasura Mandala', iauConstellation: 'Centaurus', pagesRef: 'pp. 191–192', nakshatras: [], keyStars: ['α/β Centauri'] },
      { sanskritName: 'Vritta Mandala', iauConstellation: 'Circinus', pagesRef: 'p. 192', nakshatras: [], keyStars: [] },
      { sanskritName: 'Dhumrata Mandala', iauConstellation: 'Apus', pagesRef: 'p. 192', nakshatras: [], keyStars: [] },
    ],
  },
  {
    roman: 'VIII',
    number: 8,
    rasiEn: 'Scorpio',
    rasiSanskrit: 'Vrishcika',
    rasiHi: 'वृश्चिक',
    pagesRef: 'pp. 193–196',
    mandalas: [
      { sanskritName: 'Harikulesha Mandala', iauConstellation: 'Hercules', pagesRef: 'p. 193', nakshatras: [], keyStars: [] },
      { sanskritName: 'Uttara-Kirita Mandala', iauConstellation: 'Corona Borealis', pagesRef: 'p. 193', nakshatras: [], keyStars: [] },
      { sanskritName: 'Sarpa Mandala', iauConstellation: 'Serpens', pagesRef: 'p. 193', nakshatras: [], keyStars: [] },
      { sanskritName: 'Vrishcika Mandala', iauConstellation: 'Scorpius', pagesRef: 'pp. 194–196', nakshatras: ['Anuradha', 'Jyeshtha', 'Mula'], keyStars: ['δ/β/π Sco (Anuradha)', 'Antares (Jyeshtha)', 'λ/υ Sco (Mula)'], isZodiacRasi: true },
      { sanskritName: 'Dakshina-Trikona Mandala', iauConstellation: 'Triangulum Australe', pagesRef: 'p. 196', nakshatras: [], keyStars: [] },
      { sanskritName: 'Manadanda Mandala', iauConstellation: 'Norma', pagesRef: 'p. 196', nakshatras: [], keyStars: [] },
    ],
  },
  {
    roman: 'IX',
    number: 9,
    rasiEn: 'Sagittarius',
    rasiSanskrit: 'Dhanus',
    rasiHi: 'धनु',
    pagesRef: 'pp. 197–199',
    mandalas: [
      { sanskritName: 'Takshaka Mandala', iauConstellation: 'Draco', pagesRef: 'p. 197', nakshatras: [], keyStars: [] },
      { sanskritName: 'Vina Mandala', iauConstellation: 'Lyra', pagesRef: 'pp. 197–198', nakshatras: ['Abhijit (28th Nakshatra)'], keyStars: ['Abhijit (Vega / α Lyrae)'] },
      { sanskritName: 'Sarpadhari Mandala', iauConstellation: 'Ophiuchus', pagesRef: 'p. 198', nakshatras: [], keyStars: [] },
      { sanskritName: 'Dhanus Mandala', iauConstellation: 'Sagittarius', pagesRef: 'pp. 198–199', nakshatras: ['Purva Ashadha', 'Uttara Ashadha'], keyStars: ['δ/ε Sgr (P.Ashadha)', 'σ/ζ Sgr (U.Ashadha)'], isZodiacRasi: true },
      { sanskritName: 'Dakshina-Kirita Mandala', iauConstellation: 'Corona Australis', pagesRef: 'p. 199', nakshatras: [], keyStars: [] },
      { sanskritName: 'Duravikshana Mandala', iauConstellation: 'Telescopium', pagesRef: 'p. 199', nakshatras: [], keyStars: [] },
      { sanskritName: 'Vedi Mandala', iauConstellation: 'Ara', pagesRef: 'p. 199', nakshatras: [], keyStars: [] },
    ],
  },
  {
    roman: 'X',
    number: 10,
    rasiEn: 'Capricorn',
    rasiSanskrit: 'Makara',
    rasiHi: 'मकर',
    pagesRef: 'pp. 200–203',
    mandalas: [
      { sanskritName: 'Hamsa Mandala', iauConstellation: 'Cygnus', pagesRef: 'p. 200', nakshatras: [], keyStars: ['Deneb'] },
      { sanskritName: 'Shrigala Mandala', iauConstellation: 'Vulpecula', pagesRef: 'pp. 200–201', nakshatras: [], keyStars: [] },
      { sanskritName: 'Vana Mandala', iauConstellation: 'Sagitta', pagesRef: 'p. 201', nakshatras: [], keyStars: [] },
      { sanskritName: 'Garuda Mandala', iauConstellation: 'Aquila', pagesRef: 'p. 201', nakshatras: ['Shravana'], keyStars: ['Altair (Shravana)'] },
      { sanskritName: 'Shravishtha Mandala', iauConstellation: 'Delphinus', pagesRef: 'p. 202', nakshatras: ['Dhanishtha (Shravishtha)'], keyStars: ['Diamond of Delphinus (Dhanishtha)'] },
      { sanskritName: 'Makara Mandala', iauConstellation: 'Capricornus', pagesRef: 'pp. 202–203', nakshatras: [], keyStars: [], isZodiacRasi: true },
      { sanskritName: 'Anuvikshana Mandala', iauConstellation: 'Microscopium', pagesRef: 'p. 203', nakshatras: [], keyStars: [] },
      { sanskritName: 'Sindhu Mandala', iauConstellation: 'Indus', pagesRef: 'p. 203', nakshatras: [], keyStars: [] },
      { sanskritName: 'Mayura Mandala', iauConstellation: 'Pavo', pagesRef: 'p. 203', nakshatras: [], keyStars: [] },
      { sanskritName: 'Ashtamsha Mandala', iauConstellation: 'Octans', pagesRef: 'p. 203', nakshatras: [], keyStars: [] },
    ],
  },
  {
    roman: 'XI',
    number: 11,
    rasiEn: 'Aquarius',
    rasiSanskrit: 'Kumbha',
    rasiHi: 'कुंभ',
    pagesRef: 'pp. 204–207',
    mandalas: [
      { sanskritName: 'Sephali Mandala', iauConstellation: 'Cepheus', pagesRef: 'p. 204', nakshatras: [], keyStars: [] },
      { sanskritName: 'Godha Mandala', iauConstellation: 'Lacerta', pagesRef: 'p. 204', nakshatras: [], keyStars: [] },
      { sanskritName: 'Pakshiraja Mandala', iauConstellation: 'Pegasus', pagesRef: 'pp. 204–205', nakshatras: ['Purva Bhadrapada (Praushthapada)', 'Uttara Bhadrapada'], keyStars: ['Great Square of Pegasus'] },
      { sanskritName: 'Ashvatara Mandala', iauConstellation: 'Equuleus', pagesRef: 'p. 205', nakshatras: [], keyStars: [] },
      { sanskritName: 'Kumbha Mandala', iauConstellation: 'Aquarius', pagesRef: 'p. 206', nakshatras: ['Shatabhisha (Shatataraka)'], keyStars: ['λ Aquarii (Shatabhisha)'], isZodiacRasi: true },
      { sanskritName: 'Dakshina-Mina (Mahamina) Mandala', iauConstellation: 'Piscis Austrinus', pagesRef: 'pp. 206–207', nakshatras: [], keyStars: ['Fomalhaut'] },
      { sanskritName: 'Sarasa Mandala', iauConstellation: 'Grus', pagesRef: 'p. 207', nakshatras: [], keyStars: [] },
      { sanskritName: 'Cancuvrit Mandala', iauConstellation: 'Tucana', pagesRef: 'p. 207', nakshatras: [], keyStars: [] },
    ],
  },
  {
    roman: 'XII',
    number: 12,
    rasiEn: 'Pisces',
    rasiSanskrit: 'Mina',
    rasiHi: 'मीन',
    pagesRef: 'pp. 208–210',
    mandalas: [
      { sanskritName: 'Kashyapiya Mandala', iauConstellation: 'Cassiopeia', pagesRef: 'pp. 208–209', nakshatras: [], keyStars: [] },
      { sanskritName: 'Dhruvamata Mandala', iauConstellation: 'Andromeda', pagesRef: 'p. 209', nakshatras: [], keyStars: [] },
      { sanskritName: 'Mina Mandala', iauConstellation: 'Pisces', pagesRef: 'pp. 209–210', nakshatras: ['Revati'], keyStars: ['ζ Piscium (Revati Yogatara)'], isZodiacRasi: true },
      { sanskritName: 'Bhaskara Mandala', iauConstellation: 'Sculptor', pagesRef: 'p. 210', nakshatras: [], keyStars: [] },
      { sanskritName: 'Sampati Mandala', iauConstellation: 'Phoenix', pagesRef: 'p. 210', nakshatras: [], keyStars: [] },
      { sanskritName: 'Hrada Mandala', iauConstellation: 'Hydrus', pagesRef: 'p. 210', nakshatras: [], keyStars: [] },
      { sanskritName: 'Graba Mandala', iauConstellation: 'Small Magellanic Cloud (Nebecula Minor)', pagesRef: 'p. 210', nakshatras: [], keyStars: [] },
    ],
  },
];
