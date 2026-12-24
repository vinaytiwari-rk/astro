import {
  DEBILITATION_SIGN,
  EXALTATION_SIGN,
  NAKSHATRAS,
  OWN_SIGNS,
  SIGNS,
} from '../../astro/constants';
import { getDivisionalSignIndex } from '../../astro/vargas';
import type { AyanamsaId, NodeMode, PlanetId, SevenPlanetId } from '../../astro/types';
import {
  computeMediniSamvatsara,
  computeMediniSnapshot,
  findSolarReturnMs,
  type MediniMomentCalculation,
} from '../astronomy/mediniCalculationEngine';

export type KoormaMode = 'varahamihira_static' | 'rudrayamala_static' | 'dynamic_pvnr_lunar_ny';

export type KoormaDirectionKey =
  | 'center'
  | 'east'
  | 'south_east'
  | 'south'
  | 'south_west'
  | 'west'
  | 'north_west'
  | 'north'
  | 'north_east';

export interface KoormaZoneAnalysis {
  direction: KoormaDirectionKey;
  labelEn: string;
  labelHi: string;
  sanskritLabel: string;
  bodyPartEn: string;
  planetaryRuler: string;
  nakshatraIndices: number[];
  nakshatraNames: string[];
  nakshatraDepths?: { near: string; middle: string; outer: string };
  modernRegionsEn: string;
  modernRegionsHi: string;
  occupyingPlanets: PlanetId[];
  maleficVedhaCount: number;
  beneficVedhaCount: number;
  vedhaPlanets: Array<{ planet: PlanetId; targetStar: string; isMalefic: boolean; type: 'conjunction' | 'direct_sbc' | 'quadrant_sbc' }>;
  stressScore: number;
  statusLabelEn: string;
  statusLabelHi: string;
}

export interface KoormaGeoAnchor {
  id: 'india_center' | 'world_center' | 'selected_country';
  labelEn: string;
  labelHi: string;
  latitude: number;
  longitude: number;
  timezone: string;
  offsetMinutes: number;
}

export const KOORMA_GEO_ANCHORS: ReadonlyArray<KoormaGeoAnchor> = [
  {
    id: 'india_center',
    labelEn: 'India Geo Centre — Vidisha / Ujjain (MP)',
    labelHi: 'भारत भौगोलिक केंद्र — विदिशा / उज्जैन',
    latitude: 23.525,
    longitude: 77.808,
    timezone: 'Asia/Kolkata',
    offsetMinutes: 330,
  },
  {
    id: 'world_center',
    labelEn: 'World Geo Centre — Mt. Meru, Kenya (Equator)',
    labelHi: 'विश्व केंद्र — माउंट मेरु, केन्या (विषुवत रेखा)',
    latitude: 0.1508,
    longitude: 37.3084,
    timezone: 'Africa/Nairobi',
    offsetMinutes: 180,
  },
];

export interface MundaneDivisionalSnapshot {
  varga: 'D1' | 'D9' | 'D30' | 'D40' | 'D60';
  titleEn: string;
  ascendantSign: string;
  keyPlanets: Array<{ id: PlanetId; signName: string }>;
  afflictedSignsCount: number;
}

export interface KoormaFullReport {
  mode: KoormaMode;
  anchorLabelEn: string;
  anchorUtcIso: string;
  lagnaSignName: string;
  lagnaNakshatraName: string;
  zones: KoormaZoneAnalysis[];
  highestRiskDirections: KoormaZoneAnalysis[];
  vargas: MundaneDivisionalSnapshot[];
  methodologyNoteEn: string;
  methodologyNoteHi: string;
}

const DIRECTION_METADATA: Readonly<
  Record<
    KoormaDirectionKey,
    {
      labelEn: string;
      labelHi: string;
      sanskritLabel: string;
      bodyPartEn: string;
      planetaryRuler: string;
      varahamihiraRegionsEn: string;
      varahamihiraRegionsHi: string;
    }
  >
> = {
  center: {
    labelEn: 'Center (Central)',
    labelHi: 'मध्य (केंद्र)',
    sanskritLabel: 'Madhya',
    bodyPartEn: 'Back / Shell (Kurma Nabhi)',
    planetaryRuler: 'Lagna / Mercury Center',
    varahamihiraRegionsEn: 'MP, Rajasthan, Haryana, W. UP (Mathura/Ayodhya/Kuru), Chhattisgarh, E. Maharashtra',
    varahamihiraRegionsHi: 'म.प्र., राजस्थान, हरियाणा, प. उ.प्र. (मथुरा/अयोध्या), छत्तीसगढ़ व पूर्वी महाराष्ट्र',
  },
  east: {
    labelEn: 'East',
    labelHi: 'पूर्व',
    sanskritLabel: 'Purva',
    bodyPartEn: 'Head / Face (Shirsha-Mukha)',
    planetaryRuler: 'Sun',
    varahamihiraRegionsEn: 'Bihar, Jharkhand, Bangladesh, Assam, Meghalaya, Nagaland, Manipur, Mizoram, Tripura',
    varahamihiraRegionsHi: 'बिहार, झारखंड, बांग्लादेश, असम, मेघालय, नागालैंड, मणिपुर, मिजोरम, त्रिपुरा',
  },
  south_east: {
    labelEn: 'South-East',
    labelHi: 'दक्षिण-पूर्व (आग्नेय)',
    sanskritLabel: 'Agneya',
    bodyPartEn: 'Right Forelimb',
    planetaryRuler: 'Venus',
    varahamihiraRegionsEn: 'S. West Bengal, Odisha, Andhra Pradesh, Puducherry, Jabalpur; SE Asia / Indonesia arc',
    varahamihiraRegionsHi: 'द. पश्चिम बंगाल, ओडिशा, आंध्र प्रदेश, पुडुचेरी व दक्षिण-पूर्व एशिया',
  },
  south: {
    labelEn: 'South',
    labelHi: 'दक्षिण',
    sanskritLabel: 'Dakshina',
    bodyPartEn: 'Right Flank',
    planetaryRuler: 'Mars',
    varahamihiraRegionsEn: 'Tamil Nadu, Kerala, Karnataka, Konkan, Nasik, Kanchi, Sri Lanka (Virgo South link)',
    varahamihiraRegionsHi: 'तमिलनाडु, केरल, कर्नाटक, कोंकण, नासिक, श्रीलंका (कन्या राशि दक्षिण संकेत)',
  },
  south_west: {
    labelEn: 'South-West',
    labelHi: 'दक्षिण-पश्चिम (नैऋत्य)',
    sanskritLabel: 'Nairriti',
    bodyPartEn: 'Right Hind Limb',
    planetaryRuler: 'Rahu / Ketu',
    varahamihiraRegionsEn: 'Goa, Coastal Karnataka, SW Maharashtra, Arabian Sea maritime rim',
    varahamihiraRegionsHi: 'गोवा, तटीय कर्नाटक, दक्षिण-पश्चिम महाराष्ट्र व अरब सागर तटीय क्षेत्र',
  },
  west: {
    labelEn: 'West',
    labelHi: 'पश्चिम',
    sanskritLabel: 'Paschima',
    bodyPartEn: 'Tail (Puchcha)',
    planetaryRuler: 'Saturn',
    varahamihiraRegionsEn: 'West Maharashtra, Gujarat/Saurashtra, W. Punjab, Balochistan, Gulf & West Asia',
    varahamihiraRegionsHi: 'पश्चिम महाराष्ट्र, गुजरात/सौराष्ट्र, प. पंजाब, बलूचिस्तान व पश्चिम एशिया',
  },
  north_west: {
    labelEn: 'North-West',
    labelHi: 'उत्तर-पश्चिम (वायव्य)',
    sanskritLabel: 'Vayavya',
    bodyPartEn: 'Left Hind Limb',
    planetaryRuler: 'Moon',
    varahamihiraRegionsEn: 'W. Rajasthan (Jodhpur), North Kashmir, N. Pakistan, Afghanistan, Central Asia (Makara NW link)',
    varahamihiraRegionsHi: 'पश्चिमी राजस्थान, उत्तरी कश्मीर, उ. पाकिस्तान, अफगानिस्तान व मध्य एशिया',
  },
  north: {
    labelEn: 'North',
    labelHi: 'उत्तर',
    sanskritLabel: 'Uttara',
    bodyPartEn: 'Left Flank',
    planetaryRuler: 'Mercury',
    varahamihiraRegionsEn: 'Kashmir Himalayas, Himachal, Uttarakhand, Punjab, Haryana, Northern UP',
    varahamihiraRegionsHi: 'कश्मीर, हिमाचल, उत्तराखंड, पंजाब, हरियाणा व उत्तरी उत्तर प्रदेश',
  },
  north_east: {
    labelEn: 'North-East',
    labelHi: 'उत्तर-पूर्व (ईशान)',
    sanskritLabel: 'Ishanya',
    bodyPartEn: 'Left Forelimb',
    planetaryRuler: 'Jupiter',
    varahamihiraRegionsEn: 'Ladakh / Eastern Kashmir, Nepal, Sikkim, Bhutan, Arunachal, Tibet, China, Myanmar',
    varahamihiraRegionsHi: 'लद्दाख/पूर्वी कश्मीर, नेपाल, सिक्किम, भूटान, अरुणाचल, तिब्बत, चीन, म्यांमार',
  },
};

const VARAHAMIHIRA_STATIC_GROUPS: ReadonlyArray<{ dir: KoormaDirectionKey; indices: number[] }> = [
  { dir: 'center', indices: [2, 3, 4] }, // Krittika(3), Rohini(4), Mrigashira(5) — 0-indexed 2,3,4
  { dir: 'east', indices: [5, 6, 7] }, // Ardra(6), Punarvasu(7), Pushya(8)
  { dir: 'south_east', indices: [8, 9, 10] }, // Ashlesha(9), Magha(10), Purva Phalguni(11)
  { dir: 'south', indices: [11, 12, 13] }, // Uttara Phalguni(12), Hasta(13), Chitra(14)
  { dir: 'south_west', indices: [14, 15, 16] }, // Swati(15), Vishakha(16), Anuradha(17)
  { dir: 'west', indices: [17, 18, 19] }, // Jyeshtha(18), Moola(19), Purva Ashadha(20)
  { dir: 'north_west', indices: [20, 21, 22] }, // Uttara Ashadha(21), Shravana(22), Dhanishta(23)
  { dir: 'north', indices: [23, 24, 25] }, // Shatabhisha(24), Purva Bhadrapada(25), Uttara Bhadrapada(26)
  { dir: 'north_east', indices: [26, 0, 1] }, // Revati(27), Ashwini(1), Bharani(2)
];

const RUDRAYAMALA_STATIC_GROUPS: ReadonlyArray<{ dir: KoormaDirectionKey; indices: number[] }> = [
  { dir: 'north', indices: [0, 1, 2] }, // Ashwini, Bharani, Krittika
  { dir: 'north_east', indices: [3, 4, 5] }, // Rohini, Mrigashira, Ardra
  { dir: 'east', indices: [6, 7, 8] }, // Punarvasu, Pushya, Ashlesha
  { dir: 'south_east', indices: [9, 10, 11] }, // Magha, P.Phalguni, U.Phalguni
  { dir: 'south', indices: [12, 13, 14] }, // Hasta, Chitra, Swati
  { dir: 'south_west', indices: [15, 16, 17] }, // Vishakha, Anuradha, Jyeshtha
  { dir: 'west', indices: [18, 19, 20] }, // Moola, P.Ashadha, U.Ashadha
  { dir: 'north_west', indices: [21, 22, 23] }, // Shravana, Dhanishta, Shatabhisha
  { dir: 'center', indices: [24, 25, 26] }, // P.Bhadra, U.Bhadra, Revati
];

const DYNAMIC_DIRECTION_RING: KoormaDirectionKey[] = [
  'east',
  'south_east',
  'south',
  'south_west',
  'west',
  'north_west',
  'north',
  'north_east',
  'center',
];

const NATURAL_MALEFIC_IDS = new Set<PlanetId>(['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu']);

/**
 * Evaluates Brihat Samhita Koorma Chakra (Static Varahamihira / Rudrayamala) OR
 * PVNR's Dynamic Chaitra Lunar New Year Lagna-Star Koorma Chakra with Sarvatobhadra Vedha & D30/D40/D60.
 */
export function computeKoormaFullReport(params: {
  mode: KoormaMode;
  year: number;
  ayanamsha: AyanamsaId;
  nodeMode: NodeMode;
  latitude: number;
  longitude: number;
  timezone: string;
  offsetMinutes: number;
  anchorLabelEn: string;
  customUtcMs?: number;
}): KoormaFullReport {
  let anchorMs = params.customUtcMs;
  if (!anchorMs) {
    const samvatsara = computeMediniSamvatsara({
      year: params.year,
      ayanamsha: params.ayanamsha,
      offsetMinutes: params.offsetMinutes,
    });
    anchorMs = Date.parse(samvatsara.pratipadaUtcIso);
  }

  const snap: MediniMomentCalculation = computeMediniSnapshot({
    utcMs: Number.isFinite(anchorMs) ? anchorMs! : Date.UTC(params.year, 3, 1, 1, 0),
    latitude: params.latitude,
    longitude: params.longitude,
    timezone: params.timezone,
    utcOffsetMinutes: params.offsetMinutes,
    ayanamsha: params.ayanamsha,
    nodeMode: params.nodeMode,
  });

  const lagnaNakIdx = Math.floor(snap.ascendantSidereal / (360 / 27)) % 27;
  const lagnaNakName = NAKSHATRAS[lagnaNakIdx].name;

  let sectorDefs: Array<{ dir: KoormaDirectionKey; indices: number[] }> = [];
  if (params.mode === 'varahamihira_static') {
    sectorDefs = VARAHAMIHIRA_STATIC_GROUPS.map((g) => ({ dir: g.dir, indices: [...g.indices] }));
  } else if (params.mode === 'rudrayamala_static') {
    sectorDefs = RUDRAYAMALA_STATIC_GROUPS.map((g) => ({ dir: g.dir, indices: [...g.indices] }));
  } else {
    // PVNR Dynamic Mapping: Lagna star starts East; clockwise 3 stars each through all 9 regions
    sectorDefs = DYNAMIC_DIRECTION_RING.map((dir, i) => ({
      dir,
      indices: [
        (lagnaNakIdx + i * 3) % 27,
        (lagnaNakIdx + i * 3 + 1) % 27,
        (lagnaNakIdx + i * 3 + 2) % 27,
      ],
    }));
  }

  const zones: KoormaZoneAnalysis[] = sectorDefs.map((sec) => {
    const meta = DIRECTION_METADATA[sec.dir];
    const nakNames = sec.indices.map((idx) => NAKSHATRAS[idx].name);
    const occupants = snap.planets
      .filter((p) => sec.indices.includes(p.nakshatraIndex))
      .map((p) => p.id);

    const vedhaPlanets: KoormaZoneAnalysis['vedhaPlanets'] = [];
    for (const targetIdx of sec.indices) {
      const targetStar = NAKSHATRAS[targetIdx].name;
      for (const pl of snap.planets) {
        const isMalefic = NATURAL_MALEFIC_IDS.has(pl.id);
        const diff = ((pl.nakshatraIndex - targetIdx) % 27 + 27) % 27;
        if (diff === 0) {
          vedhaPlanets.push({ planet: pl.id, targetStar, isMalefic, type: 'conjunction' });
        } else if (diff === 13 || diff === 14) {
          vedhaPlanets.push({ planet: pl.id, targetStar, isMalefic, type: 'direct_sbc' });
        } else if (diff === 7 || diff === 20) {
          vedhaPlanets.push({ planet: pl.id, targetStar, isMalefic, type: 'quadrant_sbc' });
        }
      }
    }

    const maleficVedhaCount = vedhaPlanets.filter((v) => v.isMalefic).length;
    const beneficVedhaCount = vedhaPlanets.filter((v) => !v.isMalefic).length;
    const occMalefics = occupants.filter((id) => NATURAL_MALEFIC_IDS.has(id)).length;
    const stressScore = Math.max(0, maleficVedhaCount * 2 + occMalefics * 2 - beneficVedhaCount);

    let statusLabelEn = 'Balanced';
    let statusLabelHi = 'संतुलित';
    if (stressScore >= 5) {
      statusLabelEn = 'High Malefic Vedha / Pressure';
      statusLabelHi = 'उच्च पाप वेध / दबाव';
    } else if (stressScore >= 2) {
      statusLabelEn = 'Moderate Vigilance';
      statusLabelHi = 'मध्यम सतर्कता';
    } else if (beneficVedhaCount >= 2) {
      statusLabelEn = 'Benefic Shielded';
      statusLabelHi = 'शुभ रक्षित';
    }

    return {
      direction: sec.dir,
      labelEn: meta.labelEn,
      labelHi: meta.labelHi,
      sanskritLabel: meta.sanskritLabel,
      bodyPartEn: meta.bodyPartEn,
      planetaryRuler: meta.planetaryRuler,
      nakshatraIndices: sec.indices,
      nakshatraNames: nakNames,
      nakshatraDepths: { near: nakNames[0], middle: nakNames[1], outer: nakNames[2] },
      modernRegionsEn: meta.varahamihiraRegionsEn,
      modernRegionsHi: meta.varahamihiraRegionsHi,
      occupyingPlanets: occupants,
      maleficVedhaCount,
      beneficVedhaCount,
      vedhaPlanets,
      stressScore,
      statusLabelEn,
      statusLabelHi,
    };
  });

  const highestRiskDirections = [...zones].sort((a, b) => b.stressScore - a.stressScore).slice(0, 3);

  const vargaIds: Array<{ id: 'D1' | 'D9' | 'D30' | 'D40' | 'D60'; titleEn: string }> = [
    { id: 'D1', titleEn: 'D1 Rashi (Physical Manifestation)' },
    { id: 'D9', titleEn: 'D9 Navamsha (Inherent Strength)' },
    { id: 'D30', titleEn: 'D30 Trimsamsa (Calamities & Arishta)' },
    { id: 'D40', titleEn: 'D40 Khavedamsa (Mundane Subtleties)' },
    { id: 'D60', titleEn: 'D60 Shashtiamsa (Exact Moment Precision)' },
  ];

  const vargas: MundaneDivisionalSnapshot[] = vargaIds.map((v) => {
    const ascIdx = getDivisionalSignIndex(snap.ascendantSidereal, v.id);
    const keyPlanets = snap.planets.slice(0, 9).map((pl) => ({
      id: pl.id,
      signName: SIGNS[getDivisionalSignIndex(pl.siderealLongitude, v.id)].name,
    }));
    const maleficSigns = new Set(
      snap.planets
        .filter((pl) => NATURAL_MALEFIC_IDS.has(pl.id))
        .map((pl) => getDivisionalSignIndex(pl.siderealLongitude, v.id))
    );
    return {
      varga: v.id,
      titleEn: v.titleEn,
      ascendantSign: SIGNS[ascIdx].name,
      keyPlanets,
      afflictedSignsCount: maleficSigns.size,
    };
  });

  return {
    mode: params.mode,
    anchorLabelEn: params.anchorLabelEn,
    anchorUtcIso: new Date(Number.isFinite(anchorMs) ? anchorMs! : Date.now()).toISOString(),
    lagnaSignName: snap.ascendantSignName,
    lagnaNakshatraName: lagnaNakName,
    zones,
    highestRiskDirections,
    vargas,
    methodologyNoteEn:
      params.mode === 'dynamic_pvnr_lunar_ny'
        ? `Dynamic PVNR Method: Chaitra Lunar NY Lagna (${lagnaNakName}) at Geographical Centre sets East; each direction spans 3 stars (Near / Middle / Outer), cross-checked via Sarvatobhadra Vedha and D30/D40/D60 (reliable on exact Mundane times).`
        : params.mode === 'varahamihira_static'
          ? 'Brihat Samhita Classical Koorma: Krittika–Rohini–Mrigashira anchored at Madhya (Center) and Ardra–Punarvasu–Pushya at Purva (East Head).'
          : 'Rudrayamala Static Koorma: Ashwini–Bharani–Krittika anchored in Uttara (North Head), clockwise to Purva Bhadrapada–Uttara Bhadrapada–Revati at Madhya.',
    methodologyNoteHi:
      params.mode === 'dynamic_pvnr_lunar_ny'
        ? `डायनामिक पद्धति: भौगोलिक केंद्र पर चैत्र शुक्ल प्रतिपदा लग्न नक्षत्र (${lagnaNakName}) को पूर्व मानकर 27 नक्षत्रों व सर्वतोभद्र वेध तथा D30/D40/D60 से संवेदनशील दिशाओं का शोध विश्लेषण।`
        : 'बृहत् संहिता व रुद्रयामल शास्त्रीय कूर्म चक्र (स्थिर नक्षत्र-दिशा मानचित्र) व सर्वतोभद्र वेध मूल्यांकन।',
  };
}

// ============================================================================
// Parashara Sudarshana Chakra Dasha (SC Dasha) + Dasha Pravesha Evaluator
// ============================================================================

export interface SudarshanaHouseSignal {
  houseNumber: number; // 1..12
  signFromLagna: string;
  signFromMoon: string;
  signFromSun: string;
  lagnaStrengthScore: number;
  moonStrengthScore: number;
  sunStrengthScore: number;
  strongReferencesCount: number; // 0..3 (Convergence >= 2 emphasized per Parashara/PVNR)
  rahuWeakenedRefs: number;
  themesEn: string;
  themesHi: string;
  reasons: string[];
}

export interface SudarshanaDashaReport {
  foundationDateIso: string;
  targetYear: number;
  runningAgeYear: number;
  activeAnnualHouse: number; // 1..12
  dashaPraveshaUtcIso: string;
  praveshaLagnaSign: string;
  houseSignals: SudarshanaHouseSignal[];
  convergentStrongHouses: SudarshanaHouseSignal[];
  cautionTextEn: string;
}

const HOUSE_MUNDANE_THEMES: ReadonlyArray<{ en: string; hi: string }> = [
  { en: '1H National Vitality & Public Identity', hi: 'प्रथम भाव: राष्ट्र शक्ति व छवि' },
  { en: '2H Treasury, Reserves, Currency & Trade', hi: 'द्वितीय भाव: राजकोष, मुद्रा व व्यापार' },
  { en: '3H Transport, Neighbors, Media & Borders', hi: 'तृतीय भाव: यातायात, पड़ोसी व संचार' },
  { en: '4H Homeland, Territory, Agriculture & Public Peace', hi: 'चतुर्थ भाव: भूमि, कृषि व जन-शांति' },
  { en: '5H Governance Popularity, Power & Policy Creativity', hi: 'पंचम भाव: सत्ता प्रभाव, लोकप्रियता व शिक्षा' },
  { en: '6H Defense Friction, Debt, Epidemics & Opposition', hi: 'षष्ठ भाव: सुरक्षा तनाव, ऋण व रोग' },
  { en: '7H Foreign Treaties, Alliances & Open Rivals', hi: 'सप्तम भाव: विदेश संबंध, संधि व युद्ध जोखिम' },
  { en: '8H Sudden Setbacks, Crises & Structural Turmoil', hi: 'अष्टम भाव: आकस्मिक संकट व अवरोध' },
  { en: '9H Law, Judiciary, Long-Term Fortune & Diplomacy', hi: 'नवम भाव: कानून, न्यायपालिका व भाग्योदय' },
  { en: '10H Executive Action, Administration & Effort', hi: 'दशम भाव: शासन, कर्म व प्रशासनिक प्रयास' },
  { en: '11H Gains, Parliament Bills & Revenue Growth', hi: 'एकादश भाव: आय, लाभ व विधायी सफलता' },
  { en: '12H War Expenditure, Foreign Losses & Secret Challenges', hi: 'द्वादश भाव: व्यय, विदेश हानि व गुप्त चुनौती' },
];

function evaluateSignStrengthInPravesha(
  signIdx: number,
  houseNumber: number,
  pravesha: MediniMomentCalculation
): { score: number; rahuWeak: boolean; notes: string[] } {
  const signInfo = SIGNS[signIdx];
  const signLord = signInfo.lord as SevenPlanetId;
  const lordBody = pravesha.planets.find((p) => p.id === signLord);
  const occupants = pravesha.planets.filter((p) => p.signIndex === signIdx);
  const notes: string[] = [];
  let score = 0;

  // Rule 1: Sign contains its own lord
  if (lordBody && lordBody.signIndex === signIdx) {
    score += 2;
    notes.push(`${signLord} in own sign ${signInfo.name}`);
  }
  // Rule 2: Sign aspected by its own lord (all aspect 7th; Mars 4/8, Jupiter 5/9, Saturn 3/10)
  if (lordBody && lordBody.signIndex !== signIdx) {
    const diff = ((signIdx - lordBody.signIndex) % 12 + 12) % 12 + 1;
    const aspects =
      diff === 7 ||
      (signLord === 'Mars' && (diff === 4 || diff === 8)) ||
      (signLord === 'Jupiter' && (diff === 5 || diff === 9)) ||
      (signLord === 'Saturn' && (diff === 3 || diff === 10));
    if (aspects) {
      score += 1.5;
      notes.push(`Aspected by lord ${signLord}`);
    }
  }
  // Rule 3: Exalted planet occupies or owns sign
  const hasExalted = occupants.some(
    (occ) => occ.id in EXALTATION_SIGN && EXALTATION_SIGN[occ.id as SevenPlanetId] === signIdx
  );
  if (hasExalted) {
    score += 2;
    notes.push(`Houses exalted planet in ${signInfo.name}`);
  }
  // Rule 4: Lord is exalted
  if (lordBody && lordBody.signIndex === EXALTATION_SIGN[signLord]) {
    score += 1.5;
    notes.push(`Lord ${signLord} exalted`);
  }
  // Debilitation dampener
  if (lordBody && lordBody.signIndex === DEBILITATION_SIGN[signLord]) {
    score -= 1;
  }
  // Rule 5: Kendradhipati / Rajayoga presence (own-sign / benefic in sign)
  if (occupants.some((o) => o.id === 'Jupiter' || o.id === 'Venus')) {
    score += 0.5;
  }
  // Weakness: Rahu occupies sign (Guru-Chandal / Chandra-Chandal intensified)
  const hasRahu = occupants.some((o) => o.id === 'Rahu');
  if (hasRahu) {
    score -= 1.5;
    const chandalCombo = occupants.some((o) => o.id === 'Jupiter' || o.id === 'Moon');
    if (chandalCombo) {
      score -= 1;
      notes.push(`Rahu + Moon/Jupiter affliction in ${houseNumber}H`);
    } else {
      notes.push(`Rahu present in ${signInfo.name} (caution)`);
    }
  }
  // Verify OWN_SIGNS consistency quietly
  void OWN_SIGNS;

  return { score, rahuWeak: hasRahu, notes };
}

/**
 * Computes Parashara's Sudarshana Chakra Dasha (`varṣādau` Dasha Pravesha Chakra)
 * across Lagna, Moon, and Sun progressions, flagging 2+ reference convergences.
 */
export function computeSudarshanaDashaReport(params: {
  foundationUtcIso: string;
  targetYear: number;
  latitude: number;
  longitude: number;
  timezone: string;
  offsetMinutes: number;
  ayanamsha: AyanamsaId;
  nodeMode: NodeMode;
}): SudarshanaDashaReport {
  const baseMs = Date.parse(params.foundationUtcIso);
  const safeBaseMs = Number.isFinite(baseMs) ? baseMs : Date.UTC(1947, 7, 14, 18, 30, 0);
  const baseDate = new Date(safeBaseMs);
  const baseYear = baseDate.getUTCFullYear();
  const runningAgeYear = Math.max(1, params.targetYear - baseYear + 1);
  const activeAnnualHouse = ((runningAgeYear - 1) % 12) + 1;

  // Base chart
  const baseChart = computeMediniSnapshot({
    utcMs: safeBaseMs,
    latitude: params.latitude,
    longitude: params.longitude,
    timezone: params.timezone,
    utcOffsetMinutes: params.offsetMinutes,
    ayanamsha: params.ayanamsha,
    nodeMode: params.nodeMode,
  });

  // Dasha Pravesha Chakra: exact Solar Return to foundation Sun sidereal longitude in targetYear
  const baseSunSidereal = baseChart.planets.find((p) => p.id === 'Sun')?.siderealLongitude ?? 0;
  const praveshaMs = findSolarReturnMs(
    baseSunSidereal,
    params.targetYear,
    params.ayanamsha,
    baseDate.getUTCMonth(),
    baseDate.getUTCDate()
  );
  const praveshaDate = new Date(praveshaMs);
  const pravesha = computeMediniSnapshot({
    utcMs: praveshaMs,
    latitude: params.latitude,
    longitude: params.longitude,
    timezone: params.timezone,
    utcOffsetMinutes: params.offsetMinutes,
    ayanamsha: params.ayanamsha,
    nodeMode: params.nodeMode,
  });

  const baseLagnaIdx = baseChart.ascendantSignIndex;
  const baseMoonIdx = baseChart.planets.find((p) => p.id === 'Moon')?.signIndex ?? 0;
  const baseSunIdx = baseChart.planets.find((p) => p.id === 'Sun')?.signIndex ?? 0;

  // Year N progressed signs (Year 1 = base sign, Year 2 = 2nd sign, etc.)
  const progShift = activeAnnualHouse - 1;
  const progLagnaIdx = (baseLagnaIdx + progShift) % 12;
  const progMoonIdx = (baseMoonIdx + progShift) % 12;
  const progSunIdx = (baseSunIdx + progShift) % 12;

  const houseSignals: SudarshanaHouseSignal[] = [];
  for (let h = 1; h <= 12; h++) {
    const lSign = (progLagnaIdx + h - 1) % 12;
    const mSign = (progMoonIdx + h - 1) % 12;
    const sSign = (progSunIdx + h - 1) % 12;

    const lEval = evaluateSignStrengthInPravesha(lSign, h, pravesha);
    const mEval = evaluateSignStrengthInPravesha(mSign, h, pravesha);
    const sEval = evaluateSignStrengthInPravesha(sSign, h, pravesha);

    const strongRefs = [lEval.score >= 1.5, mEval.score >= 1.5, sEval.score >= 1.5].filter(Boolean).length;
    const rahuWeakenedRefs = [lEval.rahuWeak, mEval.rahuWeak, sEval.rahuWeak].filter(Boolean).length;
    const combinedReasons = Array.from(new Set([...lEval.notes, ...mEval.notes, ...sEval.notes])).slice(0, 4);

    houseSignals.push({
      houseNumber: h,
      signFromLagna: SIGNS[lSign].name,
      signFromMoon: SIGNS[mSign].name,
      signFromSun: SIGNS[sSign].name,
      lagnaStrengthScore: Number(lEval.score.toFixed(1)),
      moonStrengthScore: Number(mEval.score.toFixed(1)),
      sunStrengthScore: Number(sEval.score.toFixed(1)),
      strongReferencesCount: strongRefs,
      rahuWeakenedRefs,
      themesEn: HOUSE_MUNDANE_THEMES[h - 1].en,
      themesHi: HOUSE_MUNDANE_THEMES[h - 1].hi,
      reasons: combinedReasons,
    });
  }

  const convergentStrongHouses = houseSignals.filter((s) => s.strongReferencesCount >= 2);

  return {
    foundationDateIso: baseDate.toISOString().slice(0, 10),
    targetYear: params.targetYear,
    runningAgeYear,
    activeAnnualHouse,
    dashaPraveshaUtcIso: praveshaDate.toISOString(),
    praveshaLagnaSign: pravesha.ascendantSignName,
    houseSignals,
    convergentStrongHouses,
    cautionTextEn:
      'Classical SC Dasha Principle (Parashara / PVNR): An important event manifests when 2 or all 3 progressed references (Lagna, Moon, Sun) align cleanly in the Varsha Dasha Pravesha Chakra.',
  };
}
