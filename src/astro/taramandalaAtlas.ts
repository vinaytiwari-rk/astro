/**
 * 12-Vīthi Tāramāṇḍala & Nakṣatra Star-Atlas
 * Based on Kalinath Mukherji's "Popular Hindu Astronomy: Tāramāṇḍalas and Nakṣatras"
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
    titleEn: 'I. Chāyāpatha (Milky Way)',
    titleHi: 'I. छायापथ (आकाशगंगा)',
    skyEquivalent: 'Milky Way Galaxy Band',
    pagesRef: 'pp. 7–26',
    noteEn: 'Mapped as Somapā, the Path of the Sun & Spirits, Celestial River (Mandākinī), Mountain, Snake, and Celestial Bridge.',
    noteHi: 'सोमपा, पितृ/देवयान, आकाशीय नदी (मंदाकिनी), पर्वत, सर्प एवं सेतु के रूप में वर्णित।',
  },
  {
    id: 'krittika',
    titleEn: 'II. Kṛttikā Nakṣatra',
    titleHi: 'II. कृत्तिका नक्षत्र',
    skyEquivalent: 'Pleiades (M45, Taurus)',
    pagesRef: 'pp. 26–31',
    noteEn: 'The earliest Vedic lunar-mansion marker (Yogatārā Alcyone / η Tauri), historically marking the vernal equinox epoch.',
    noteHi: 'वैदिक काल का प्रमुख नक्षत्र-आदि बिंदु (योगतारा: अल्साइऑन / η Tauri)।',
  },
  {
    id: 'orion_mriga',
    titleEn: 'III. Mṛgaśirṣa, Rohiṇī & Mṛgavyādha',
    titleHi: 'III. मृगशिरा, रोहिणी एवं मृगव्याध',
    skyEquivalent: 'Orion, Aldebaran (α Tau) & Sirius (α CMa)',
    pagesRef: 'pp. 31–37',
    noteEn: 'Classical Prajāpati–Rohiṇī–Rudra allegory mapped directly onto Orion (Mṛga-Maṇḍala), Orion’s Belt (Iṣu Trikāṇḍa) & Sirius (Lubdhaka).',
    noteHi: 'प्रजापति–रोहिणी–रुद्र रूपक का सीधा संबंध मृग मंडल (ओरियन), इषु त्रिकांड व लुब्धक (सिरियस) से।',
  },
  {
    id: 'dogs',
    titleEn: 'IV–VI. Śvan, Saramā & Sārameya-yugala',
    titleHi: 'IV–VI. श्वान, सरमा एवं सारमेय-युगल',
    skyEquivalent: 'Canis Major, Procyon (CMi) & Canes Venatici',
    pagesRef: 'pp. 38–44',
    noteEn: 'Vedic guardians of the celestial path (Yama’s two dogs) traced to the bright dog-star constellations.',
    noteHi: 'यम के दो दिव्य श्वानों का संबंध कैनिस मेजर, प्रोसायन एवं कैनिस वेनैटिसी से।',
  },
  {
    id: 'bhutesa',
    titleEn: 'VII. Bhūteśa Maṇḍala',
    titleHi: 'VII. भूतेश मंडल',
    skyEquivalent: 'Boötes (Arcturus / Svātī)',
    pagesRef: 'pp. 45–48',
    noteEn: 'Northern herdsman constellation anchoring the brilliant orange star Svātī (α Boötis / Arcturus).',
    noteHi: 'उत्तरी आकाश का प्रमुख मंडल जिसका मुख्य तारा स्वाति (Arcturus) है।',
  },
  {
    id: 'yama_mula_planets',
    titleEn: 'VIII–X. Yama Deva, Mūlā, Budha & Maṅgala',
    titleHi: 'VIII–X. यम देव, मूला, बुध एवं मंगल',
    skyEquivalent: 'Sun, Galactic Center / Scorpius Sting, Mercury & Mars',
    pagesRef: 'pp. 48–63',
    noteEn: 'Astronomical decoding of Yama/Sūrya, Bhiṣak, the root-stars of Mūlā in Scorpius, and planetary myths of Budha & Maṅgala.',
    noteHi: 'सूर्य/यम, भिषक्, वृश्चिक के मूला नक्षत्र तथा बुध व मंगल की खगोलीय पृष्ठभूमि।',
  },
];

export const TARAMANDALA_12_VITHIS: VithiSection[] = [
  {
    roman: 'I',
    number: 1,
    rasiEn: 'Aries',
    rasiSanskrit: 'Meṣa',
    rasiHi: 'मेष',
    pagesRef: 'pp. 64–74',
    mandalas: [
      { sanskritName: 'Paraśu Maṇḍala', iauConstellation: 'Perseus', pagesRef: 'pp. 64–66', nakshatras: [], keyStars: ['Māyāvatī', 'Reṇukā Muṇḍa (ρ Persei / Algol group)'] },
      { sanskritName: 'Trikoṇa Maṇḍala', iauConstellation: 'Triangulum', pagesRef: 'p. 67', nakshatras: [], keyStars: [] },
      { sanskritName: 'Meṣa Maṇḍala', iauConstellation: 'Aries', pagesRef: 'pp. 67–70', nakshatras: ['Aśvinī', 'Apabharaṇī (Bharaṇī)'], keyStars: ['β/γ Arietis (Aśvinī)', '35/39/41 Arietis (Bharaṇī)'], isZodiacRasi: true },
      { sanskritName: 'Timi Maṇḍala', iauConstellation: 'Cetus', pagesRef: 'pp. 70–73', nakshatras: [], keyStars: ['Māra Tārā (Mira / ο Ceti)'] },
      { sanskritName: 'Yajñakuṇḍa Maṇḍala', iauConstellation: 'Fornax', pagesRef: 'p. 73', nakshatras: [], keyStars: [] },
      { sanskritName: 'Yāmī Maṇḍala', iauConstellation: 'Eridanus', pagesRef: 'pp. 73–74', nakshatras: [], keyStars: ['Vipramuṇḍa'] },
    ],
  },
  {
    roman: 'II',
    number: 2,
    rasiEn: 'Taurus',
    rasiSanskrit: 'Vṛṣabha',
    rasiHi: 'वृषभ',
    pagesRef: 'pp. 75–90',
    mandalas: [
      { sanskritName: 'Citrakramela Maṇḍala', iauConstellation: 'Camelopardalis', pagesRef: 'p. 75', nakshatras: [], keyStars: [] },
      { sanskritName: 'Brahma Maṇḍala', iauConstellation: 'Auriga', pagesRef: 'pp. 75–82', nakshatras: [], keyStars: ['Brahma-hṛdaya (Capella)', 'Rāmavāṇa (The Kids)'] },
      { sanskritName: 'Vṛṣa Maṇḍala', iauConstellation: 'Taurus', pagesRef: 'pp. 82–89', nakshatras: ['Kṛttikā', 'Rohiṇī'], keyStars: ['Pleiades (Kṛttikā)', 'Rohiṇī / Rohit (Aldebaran)', 'Agni (Nath / β Tau)', 'Svāhā'], isZodiacRasi: true },
      { sanskritName: 'Ghaṭikā Maṇḍala', iauConstellation: 'Horologium', pagesRef: 'p. 89', nakshatras: [], keyStars: [] },
      { sanskritName: 'Suvarṇāśrama Maṇḍala', iauConstellation: 'Dorado', pagesRef: 'pp. 89–90', nakshatras: [], keyStars: [] },
      { sanskritName: 'Āḍhaka Maṇḍala', iauConstellation: 'Reticulum', pagesRef: 'p. 90', nakshatras: [], keyStars: [] },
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
      { sanskritName: 'Mithuna Maṇḍala', iauConstellation: 'Gemini', pagesRef: 'pp. 91–97', nakshatras: ['Punarvasu'], keyStars: ['Old Nakṣatra Invakā', 'Castor & Pollux (Punarvasu)'], isZodiacRasi: true },
      { sanskritName: 'Kāla-Puruṣa Maṇḍala', iauConstellation: 'Orion', pagesRef: 'pp. 97–119', nakshatras: ['Mṛgaśirā', 'Ārdrā'], keyStars: ['Apāṃ Napāt', 'Rudra', 'Viśvarūpa', 'Skanda', 'Bāhu', 'Mayūra-tuṇḍa', 'Betelgeuse (Ārdrā)'] },
      { sanskritName: 'Śaśa Maṇḍala', iauConstellation: 'Lepus', pagesRef: 'pp. 120–121', nakshatras: [], keyStars: [] },
      { sanskritName: 'Kapota Maṇḍala', iauConstellation: 'Columba', pagesRef: 'pp. 121–122', nakshatras: [], keyStars: [] },
      { sanskritName: 'Mṛgavyādha Maṇḍala', iauConstellation: 'Canis Major', pagesRef: 'pp. 122–128', nakshatras: [], keyStars: ['Lubdhaka (Sirius)', 'Ārdrā Lubdhaka'] },
      { sanskritName: 'Arṇavayāna Maṇḍala', iauConstellation: 'Argo Navis', pagesRef: 'pp. 128–137', nakshatras: [], keyStars: ['Agastya (Canopus)', 'Kapilā Tārā'] },
      { sanskritName: 'Citrapaṭa Maṇḍala', iauConstellation: 'Pictor', pagesRef: 'p. 137', nakshatras: [], keyStars: [] },
      { sanskritName: 'Abhra Maṇḍala', iauConstellation: 'Large Magellanic Cloud (Nebula Major)', pagesRef: 'p. 137', nakshatras: [], keyStars: [] },
      { sanskritName: 'Catvāla Maṇḍala', iauConstellation: 'Mensa', pagesRef: 'p. 137', nakshatras: [], keyStars: [] },
    ],
  },
  {
    roman: 'IV',
    number: 4,
    rasiEn: 'Cancer',
    rasiSanskrit: 'Karkaṭa',
    rasiHi: 'कर्क',
    pagesRef: 'pp. 138–145',
    mandalas: [
      { sanskritName: 'Vanamārjāra Maṇḍala', iauConstellation: 'Lynx', pagesRef: 'p. 138', nakshatras: [], keyStars: [] },
      { sanskritName: 'Karkaṭa Maṇḍala', iauConstellation: 'Cancer', pagesRef: 'pp. 138–142', nakshatras: ['Tiṣya (Puṣya)'], keyStars: ['Lopāsa', 'Twin Stars Rāsabhau (Asellus Borealis/Australis)', 'Mātṛkā Madhuchakra (Beehive Cluster M44)'], isZodiacRasi: true },
      { sanskritName: 'Śunī Maṇḍala', iauConstellation: 'Canis Minor', pagesRef: 'pp. 143–145', nakshatras: [], keyStars: ['Saramā (Procyon)', 'Old Nakṣatra Bāhu'] },
      { sanskritName: 'Ekaśṛṅgī Maṇḍala', iauConstellation: 'Monoceros', pagesRef: 'p. 145', nakshatras: [], keyStars: [] },
      { sanskritName: 'Kṛkalāsa Maṇḍala', iauConstellation: 'Chamaeleon', pagesRef: 'p. 145', nakshatras: [], keyStars: [] },
      { sanskritName: 'Patatrī-mīna Maṇḍala', iauConstellation: 'Volans (Piscis Volans)', pagesRef: 'p. 145', nakshatras: [], keyStars: [] },
    ],
  },
  {
    roman: 'V',
    number: 5,
    rasiEn: 'Leo',
    rasiSanskrit: 'Siṃha',
    rasiHi: 'सिंह',
    pagesRef: 'pp. 146–159',
    mandalas: [
      { sanskritName: 'Siṃha-śāvaka Maṇḍala', iauConstellation: 'Leo Minor', pagesRef: 'p. 146', nakshatras: [], keyStars: [] },
      { sanskritName: 'Siṃha Maṇḍala', iauConstellation: 'Leo', pagesRef: 'pp. 146–154', nakshatras: ['Maghā', 'Pūrva Phālgunī', 'Uttara Phālgunī'], keyStars: ['Regulus (Maghā)', 'Yama-rāja-putra', 'δ Leo (P.Phālgunī)', 'β Leo / Denebola (U.Phālgunī)'], isZodiacRasi: true },
      { sanskritName: 'Hradasarpa Maṇḍala', iauConstellation: 'Hydra', pagesRef: 'pp. 155–159', nakshatras: ['Āśleṣā'], keyStars: ['Kāliya Star', 'Hydra Head (Āśleṣā)'] },
      { sanskritName: 'Ṣaṣṭhāṃśa Maṇḍala', iauConstellation: 'Sextans', pagesRef: 'p. 159', nakshatras: [], keyStars: [] },
      { sanskritName: 'Vāyu-yantra Maṇḍala', iauConstellation: 'Antlia (Pneumatica)', pagesRef: 'p. 159', nakshatras: [], keyStars: [] },
    ],
  },
  {
    roman: 'VI',
    number: 6,
    rasiEn: 'Virgo',
    rasiSanskrit: 'Kanyā',
    rasiHi: 'कन्या',
    pagesRef: 'pp. 160–188',
    mandalas: [
      { sanskritName: 'Saptarṣi Maṇḍala', iauConstellation: 'Ursa Major', pagesRef: 'pp. 160–170', nakshatras: [], keyStars: ['Marīci, Vasiṣṭha, Aṅgiras, Atri, Pulastya, Pulaha, Kratu', 'Arundhatī (Alcor)'] },
      { sanskritName: 'Sārameya-yugala Maṇḍala', iauConstellation: 'Canes Venatici', pagesRef: 'p. 171', nakshatras: [], keyStars: [] },
      { sanskritName: 'Karimuṇḍa Maṇḍala', iauConstellation: 'Coma Berenices', pagesRef: 'pp. 171–172', nakshatras: [], keyStars: [] },
      { sanskritName: 'Kanyā Maṇḍala', iauConstellation: 'Virgo', pagesRef: 'pp. 173–182', nakshatras: ['Citrā'], keyStars: ['Tārā / Citrā (Spica)', 'Savari (Vindemiatrix)', 'Āpa', 'Apāṃ-vatsa'], isZodiacRasi: true },
      { sanskritName: 'Suparṇa Maṇḍala', iauConstellation: 'Corvus', pagesRef: 'pp. 182–184', nakshatras: ['Hastā'], keyStars: ['5-star hand asterism (Hastā)'] },
      { sanskritName: 'Kāṃsya Maṇḍala', iauConstellation: 'Crater', pagesRef: 'p. 184', nakshatras: [], keyStars: [] },
      { sanskritName: 'Triśaṅku Maṇḍala', iauConstellation: 'Crux (Southern Cross)', pagesRef: 'pp. 185–188', nakshatras: [], keyStars: ['Acrux / Mimosa'] },
      { sanskritName: 'Makṣikā Maṇḍala', iauConstellation: 'Musca', pagesRef: 'p. 188', nakshatras: [], keyStars: [] },
    ],
  },
  {
    roman: 'VII',
    number: 7,
    rasiEn: 'Libra',
    rasiSanskrit: 'Tulā',
    rasiHi: 'तुला',
    pagesRef: 'pp. 189–192',
    mandalas: [
      { sanskritName: 'Śiśumāra Maṇḍala', iauConstellation: 'Ursa Minor', pagesRef: 'p. 189', nakshatras: [], keyStars: ['Dhruva (Polaris)'] },
      { sanskritName: 'Bhūteśa Maṇḍala', iauConstellation: 'Boötes', pagesRef: 'pp. 189–190', nakshatras: ['Svātī'], keyStars: ['Svātī (Arcturus)'] },
      { sanskritName: 'Tulā Maṇḍala', iauConstellation: 'Libra', pagesRef: 'pp. 190–191', nakshatras: ['Viśākhā / Rādhā'], keyStars: ['α/β Librae (Viśākhā)'], isZodiacRasi: true },
      { sanskritName: 'Śārdūla Maṇḍala', iauConstellation: 'Lupus', pagesRef: 'p. 191', nakshatras: [], keyStars: ['Old Nakṣatra Vyāghra'] },
      { sanskritName: 'Mahiṣāsura Maṇḍala', iauConstellation: 'Centaurus', pagesRef: 'pp. 191–192', nakshatras: [], keyStars: ['α/β Centauri'] },
      { sanskritName: 'Vṛtta Maṇḍala', iauConstellation: 'Circinus', pagesRef: 'p. 192', nakshatras: [], keyStars: [] },
      { sanskritName: 'Dhūmrāṭa Maṇḍala', iauConstellation: 'Apus', pagesRef: 'p. 192', nakshatras: [], keyStars: [] },
    ],
  },
  {
    roman: 'VIII',
    number: 8,
    rasiEn: 'Scorpio',
    rasiSanskrit: 'Vṛścika',
    rasiHi: 'वृश्चिक',
    pagesRef: 'pp. 193–196',
    mandalas: [
      { sanskritName: 'Harikuleśa Maṇḍala', iauConstellation: 'Hercules', pagesRef: 'p. 193', nakshatras: [], keyStars: [] },
      { sanskritName: 'Uttara-Kirīṭa Maṇḍala', iauConstellation: 'Corona Borealis', pagesRef: 'p. 193', nakshatras: [], keyStars: [] },
      { sanskritName: 'Sarpa Maṇḍala', iauConstellation: 'Serpens', pagesRef: 'p. 193', nakshatras: [], keyStars: [] },
      { sanskritName: 'Vṛścika Maṇḍala', iauConstellation: 'Scorpius', pagesRef: 'pp. 194–196', nakshatras: ['Anurādhā', 'Jyeṣṭhā', 'Mūlā'], keyStars: ['δ/β/π Sco (Anurādhā)', 'Antares (Jyeṣṭhā)', 'λ/υ Sco (Mūlā)'], isZodiacRasi: true },
      { sanskritName: 'Dakṣiṇa-Trikoṇa Maṇḍala', iauConstellation: 'Triangulum Australe', pagesRef: 'p. 196', nakshatras: [], keyStars: [] },
      { sanskritName: 'Mānadaṇḍa Maṇḍala', iauConstellation: 'Norma', pagesRef: 'p. 196', nakshatras: [], keyStars: [] },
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
      { sanskritName: 'Takṣaka Maṇḍala', iauConstellation: 'Draco', pagesRef: 'p. 197', nakshatras: [], keyStars: [] },
      { sanskritName: 'Vīṇā Maṇḍala', iauConstellation: 'Lyra', pagesRef: 'pp. 197–198', nakshatras: ['Abhijit (28th Nakṣatra)'], keyStars: ['Abhijit (Vega / α Lyrae)'] },
      { sanskritName: 'Sarpadhārī Maṇḍala', iauConstellation: 'Ophiuchus', pagesRef: 'p. 198', nakshatras: [], keyStars: [] },
      { sanskritName: 'Dhanus Maṇḍala', iauConstellation: 'Sagittarius', pagesRef: 'pp. 198–199', nakshatras: ['Pūrva Āṣāḍhā', 'Uttara Āṣāḍhā'], keyStars: ['δ/ε Sgr (P.Āṣāḍhā)', 'σ/ζ Sgr (U.Āṣāḍhā)'], isZodiacRasi: true },
      { sanskritName: 'Dakṣiṇa-Kirīṭa Maṇḍala', iauConstellation: 'Corona Australis', pagesRef: 'p. 199', nakshatras: [], keyStars: [] },
      { sanskritName: 'Dūravīkṣaṇa Maṇḍala', iauConstellation: 'Telescopium', pagesRef: 'p. 199', nakshatras: [], keyStars: [] },
      { sanskritName: 'Vedī Maṇḍala', iauConstellation: 'Ara', pagesRef: 'p. 199', nakshatras: [], keyStars: [] },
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
      { sanskritName: 'Haṃsa Maṇḍala', iauConstellation: 'Cygnus', pagesRef: 'p. 200', nakshatras: [], keyStars: ['Deneb'] },
      { sanskritName: 'Śṛgāla Maṇḍala', iauConstellation: 'Vulpecula', pagesRef: 'pp. 200–201', nakshatras: [], keyStars: [] },
      { sanskritName: 'Vāṇa Maṇḍala', iauConstellation: 'Sagitta', pagesRef: 'p. 201', nakshatras: [], keyStars: [] },
      { sanskritName: 'Garuḍa Maṇḍala', iauConstellation: 'Aquila', pagesRef: 'p. 201', nakshatras: ['Śravaṇā'], keyStars: ['Altair (Śravaṇā)'] },
      { sanskritName: 'Śraviṣṭhā Maṇḍala', iauConstellation: 'Delphinus', pagesRef: 'p. 202', nakshatras: ['Dhaniṣṭhā (Śraviṣṭhā)'], keyStars: ['Diamond of Delphinus (Dhaniṣṭhā)'] },
      { sanskritName: 'Makara Maṇḍala', iauConstellation: 'Capricornus', pagesRef: 'pp. 202–203', nakshatras: [], keyStars: [], isZodiacRasi: true },
      { sanskritName: 'Aṇuvīkṣaṇa Maṇḍala', iauConstellation: 'Microscopium', pagesRef: 'p. 203', nakshatras: [], keyStars: [] },
      { sanskritName: 'Sindhu Maṇḍala', iauConstellation: 'Indus', pagesRef: 'p. 203', nakshatras: [], keyStars: [] },
      { sanskritName: 'Mayūra Maṇḍala', iauConstellation: 'Pavo', pagesRef: 'p. 203', nakshatras: [], keyStars: [] },
      { sanskritName: 'Aṣṭāṃśa Maṇḍala', iauConstellation: 'Octans', pagesRef: 'p. 203', nakshatras: [], keyStars: [] },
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
      { sanskritName: 'Sephālī Maṇḍala', iauConstellation: 'Cepheus', pagesRef: 'p. 204', nakshatras: [], keyStars: [] },
      { sanskritName: 'Godhā Maṇḍala', iauConstellation: 'Lacerta', pagesRef: 'p. 204', nakshatras: [], keyStars: [] },
      { sanskritName: 'Pakṣirāja Maṇḍala', iauConstellation: 'Pegasus', pagesRef: 'pp. 204–205', nakshatras: ['Pūrva Bhādrapadā (Prauṣṭhapada)', 'Uttara Bhādrapadā'], keyStars: ['Great Square of Pegasus'] },
      { sanskritName: 'Aśvatara Maṇḍala', iauConstellation: 'Equuleus', pagesRef: 'p. 205', nakshatras: [], keyStars: [] },
      { sanskritName: 'Kumbha Maṇḍala', iauConstellation: 'Aquarius', pagesRef: 'p. 206', nakshatras: ['Śatabhiṣā (Śatatārakā)'], keyStars: ['λ Aquarii (Śatabhiṣā)'], isZodiacRasi: true },
      { sanskritName: 'Dakṣiṇa-Mīna (Mahāmīna) Maṇḍala', iauConstellation: 'Piscis Austrinus', pagesRef: 'pp. 206–207', nakshatras: [], keyStars: ['Fomalhaut'] },
      { sanskritName: 'Sārasa Maṇḍala', iauConstellation: 'Grus', pagesRef: 'p. 207', nakshatras: [], keyStars: [] },
      { sanskritName: 'Cañcuvṛt Maṇḍala', iauConstellation: 'Tucana', pagesRef: 'p. 207', nakshatras: [], keyStars: [] },
    ],
  },
  {
    roman: 'XII',
    number: 12,
    rasiEn: 'Pisces',
    rasiSanskrit: 'Mīna',
    rasiHi: 'मीन',
    pagesRef: 'pp. 208–210',
    mandalas: [
      { sanskritName: 'Kāśyapīya Maṇḍala', iauConstellation: 'Cassiopeia', pagesRef: 'pp. 208–209', nakshatras: [], keyStars: [] },
      { sanskritName: 'Dhruvamātā Maṇḍala', iauConstellation: 'Andromeda', pagesRef: 'p. 209', nakshatras: [], keyStars: [] },
      { sanskritName: 'Mīna Maṇḍala', iauConstellation: 'Pisces', pagesRef: 'pp. 209–210', nakshatras: ['Revatī'], keyStars: ['ζ Piscium (Revatī Yogatārā)'], isZodiacRasi: true },
      { sanskritName: 'Bhāskara Maṇḍala', iauConstellation: 'Sculptor', pagesRef: 'p. 210', nakshatras: [], keyStars: [] },
      { sanskritName: 'Sampāti Maṇḍala', iauConstellation: 'Phoenix', pagesRef: 'p. 210', nakshatras: [], keyStars: [] },
      { sanskritName: 'Hrada Maṇḍala', iauConstellation: 'Hydrus', pagesRef: 'p. 210', nakshatras: [], keyStars: [] },
      { sanskritName: 'Grāba Maṇḍala', iauConstellation: 'Small Magellanic Cloud (Nebecula Minor)', pagesRef: 'p. 210', nakshatras: [], keyStars: [] },
    ],
  },
];
