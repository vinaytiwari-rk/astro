import { NINE_GRAHAS, SEVEN_PLANETS, SIGNS } from '../constants';
import type {
  BodyPosition,
  ChartData,
  DignityLevel,
  DivisionalChartId,
  NineGrahaId,
  SevenPlanetId,
} from '../types';

export type FunctionalRole = 'Yogakaraka' | 'Benefic' | 'Mixed / Neutral' | 'Functional Malefic' | 'Nodal Catalyst';

export interface CrossVargaSnapshot {
  vargaId: DivisionalChartId;
  vargaLabelEn: string;
  vargaLabelHi: string;
  signIndex: number;
  signName: string;
  houseFromVargaLagna: number;
  dignity: DignityLevel;
  matchesD1Sign: boolean;
}

export interface GrahaConditionModifier {
  conditionEn: string;
  conditionHi: string;
  effectEn: string;
  effectHi: string;
  polarity: 'boost' | 'caution' | 'transform';
}

export interface GrahaRelationshipProfile {
  planet: NineGrahaId;
  body: BodyPosition;
  ruledHouses: number[];
  functionalRole: FunctionalRole;
  functionalNoteEn: string;
  functionalNoteHi: string;
  signDispositor: SevenPlanetId;
  nakshatraDispositor: NineGrahaId;
  navamshaDispositor: SevenPlanetId;
  dispositorChain: SevenPlanetId[];
  finalDispositor: SevenPlanetId | null;
  mutualReceptions: SevenPlanetId[]; // Parivartana with another planet
  conjunctWith: NineGrahaId[];
  aspectedBy: Array<{ from: NineGrahaId; type: string; orbDeg: number }>;
  aspectsToPlanets: Array<{ to: NineGrahaId | 'Asc'; type: string; orbDeg: number }>;
  housesAspected: number[];
  shadbalaRupas: number | null;
  shadbalaRequired: number | null;
  shadbalaRatio: number | null;
  vimshopakaScore: number;
  vargaSnapshots: CrossVargaSnapshot[];
  vargaConsistencyScore: number; // 0..100
  resultModifiers: GrahaConditionModifier[];
}

const KEY_VARGAS: Array<{ id: DivisionalChartId; labelEn: string; labelHi: string }> = [
  { id: 'D1', labelEn: 'D1 · Rashi (Root)', labelHi: 'D1 · लग्न (मूल)' },
  { id: 'D9', labelEn: 'D9 · Navamsha (Fortune/Spouse)', labelHi: 'D9 · नवांश (फल-बल)' },
  { id: 'D10', labelEn: 'D10 · Dasamsha (Career)', labelHi: 'D1 · दशमांश (कर्म)' },
  { id: 'D7', labelEn: 'D7 · Saptamsha (Progeny)', labelHi: 'D7 · सप्तांश (संतान)' },
  { id: 'D12', labelEn: 'D12 · Dwadashamsha (Parents)', labelHi: 'D12 · द्वादशांश (माता-पिता)' },
  { id: 'D60', labelEn: 'D60 · Shashtiamsha (Root Karma)', labelHi: 'D60 · षष्ट्यंश (सूक्ष्म कर्म)' },
];

export function getHousesRuledByPlanet(lagnaSignIndex: number, planet: NineGrahaId): number[] {
  if (planet === 'Rahu' || planet === 'Ketu') return [];
  const ruled: number[] = [];
  for (let h = 1; h <= 12; h++) {
    const signIdx = (lagnaSignIndex + h - 1) % 12;
    if (SIGNS[signIdx].lord === planet) {
      ruled.push(h);
    }
  }
  return ruled;
}

export function getHousesAspectedByPlanet(occupiedHouse: number, planet: NineGrahaId): number[] {
  const offsets = new Set<number>([7]);
  if (planet === 'Mars') {
    offsets.add(4);
    offsets.add(8);
  } else if (planet === 'Jupiter' || planet === 'Rahu' || planet === 'Ketu') {
    offsets.add(5);
    offsets.add(9);
  } else if (planet === 'Saturn') {
    offsets.add(3);
    offsets.add(10);
  }
  return Array.from(offsets)
    .map((off) => ((occupiedHouse - 1 + off - 1) % 12) + 1)
    .sort((a, b) => a - b);
}

function classifyFunctionalRole(
  planet: NineGrahaId,
  ruledHouses: number[]
): { role: FunctionalRole; noteEn: string; noteHi: string } {
  if (planet === 'Rahu' || planet === 'Ketu') {
    return {
      role: 'Nodal Catalyst',
      noteEn: 'Shadow grahas mirror their sign dispositor, conjunct planets, and occupied house significations.',
      noteHi: 'राहु-केतु अपने राशि स्वामी, युति ग्रहों और स्थित भाव के फलों को तीव्र गति से प्रकट करते हैं।',
    };
  }

  const kendras = [1, 4, 7, 10];
  const trikonas = [1, 5, 9];
  const trikas = [6, 8, 12];

  const rulesKendra = ruledHouses.some((h) => kendras.includes(h));
  const rulesTrikona = ruledHouses.some((h) => trikonas.includes(h));
  const rulesTrishadayaOrTrika = ruledHouses.some((h) => trikas.includes(h) || h === 3 || h === 11);

  if (rulesKendra && rulesTrikona && !ruledHouses.includes(8) && ruledHouses.length >= 2) {
    return {
      role: 'Yogakaraka',
      noteEn: `Owns both Kendra & Trikona (${ruledHouses.join(', ')}), making it an auspicious prime Rajayoga giver.`,
      noteHi: `केंद्र और त्रिकोण (${ruledHouses.join(', ')}) दोनों का स्वामी होने से अत्यंत शुभ योगकारक ग्रह।`,
    };
  }

  if (ruledHouses.includes(1) || (rulesTrikona && !rulesTrishadayaOrTrika)) {
    return {
      role: 'Benefic',
      noteEn: `Trikona/Lagna lordship (${ruledHouses.join(', ')}) directs protective dharmic & growth results.`,
      noteHi: `लग्न/त्रिकोण (${ruledHouses.join(', ')}) स्वामित्व से शुभ व उन्नतिकारक फल प्रदान करता है।`,
    };
  }

  if (ruledHouses.every((h) => trikas.includes(h) || h === 3)) {
    return {
      role: 'Functional Malefic',
      noteEn: `Owns Dusthana/effort houses (${ruledHouses.join(', ')}), activating tests, service, or transformation unless dignified.`,
      noteHi: `त्रिक/संघर्ष भाव (${ruledHouses.join(', ')}) के स्वामित्व से परीक्षा, परिश्रम या परिवर्तन के फल देता है।`,
    };
  }

  return {
    role: 'Mixed / Neutral',
    noteEn: `Mixed ownership (${ruledHouses.join(', ')}); output depends strongly on placement, conjunctions, and dispositor strength.`,
    noteHi: `मिश्रित स्वामित्व (${ruledHouses.join(', ')}); इसका फल स्थिति, युति और भावेश-बल पर निर्भर करता है।`,
  };
}

export function computeDispositorChain(
  chart: ChartData,
  startPlanet: NineGrahaId
): { chain: SevenPlanetId[]; finalDispositor: SevenPlanetId | null } {
  const startBody = chart.planets.find((p) => p.id === startPlanet);
  if (!startBody) return { chain: [], finalDispositor: null };

  const chain: SevenPlanetId[] = [];
  const visited = new Set<string>();
  let currLord: SevenPlanetId = startBody.signLord;

  while (currLord && !visited.has(currLord)) {
    chain.push(currLord);
    visited.add(currLord);
    const body = chart.planets.find((p) => p.id === currLord);
    if (!body) break;
    if (body.signLord === currLord) {
      return { chain, finalDispositor: currLord };
    }
    currLord = body.signLord;
  }

  return { chain, finalDispositor: null };
}

function getDignityPoints(d: DignityLevel): number {
  switch (d) {
    case 'Exalted':
      return 100;
    case 'Moolatrikona':
      return 92;
    case 'Own Sign':
      return 88;
    case 'Great Friend':
      return 76;
    case 'Friend':
      return 66;
    case 'Neutral':
      return 52;
    case 'Enemy':
      return 34;
    case 'Great Enemy':
      return 22;
    case 'Debilitated':
      return 15;
    default:
      return 50;
  }
}

export function analyzeGrahaRelationship(
  chart: ChartData,
  planet: NineGrahaId
): GrahaRelationshipProfile | null {
  const body = chart.planets.find((p) => p.id === planet);
  if (!body) return null;

  const lagnaSignIndex = chart.ascendant.signIndex;
  const ruledHouses = getHousesRuledByPlanet(lagnaSignIndex, planet);
  const { role, noteEn, noteHi } = classifyFunctionalRole(planet, ruledHouses);

  const { chain, finalDispositor } = computeDispositorChain(chart, planet);
  const d9Chart = chart.divisionalCharts.D9;
  const d9Placement = d9Chart?.placements.find((p) => p.id === planet);
  const navamshaDispositor: SevenPlanetId = d9Placement
    ? SIGNS[d9Placement.signIndex].lord
    : body.signLord;

  // Mutual reception (Parivartana): A in B's sign AND B in A's sign
  const mutualReceptions: SevenPlanetId[] = [];
  if (SEVEN_PLANETS.includes(planet as SevenPlanetId)) {
    for (const other of SEVEN_PLANETS) {
      if (other === planet) continue;
      const otherBody = chart.planets.find((p) => p.id === other);
      if (otherBody && body.signLord === other && otherBody.signLord === planet) {
        mutualReceptions.push(other);
      }
    }
  }

  const conjunctWith = chart.planets
    .filter(
      (p) =>
        p.id !== planet &&
        NINE_GRAHAS.includes(p.id as NineGrahaId) &&
        p.signIndex === body.signIndex
    )
    .map((p) => p.id as NineGrahaId);

  const aspectedBy = chart.aspects
    .filter((a) => a.to === planet && NINE_GRAHAS.includes(a.from as NineGrahaId))
    .map((a) => ({ from: a.from as NineGrahaId, type: a.type, orbDeg: a.orbDeg }));

  const aspectsToPlanets = chart.aspects
    .filter((a) => a.from === planet && (a.to === 'Asc' || NINE_GRAHAS.includes(a.to as NineGrahaId)))
    .map((a) => ({ to: a.to as NineGrahaId | 'Asc', type: a.type, orbDeg: a.orbDeg }));

  const housesAspected = getHousesAspectedByPlanet(body.rasiHouseNumber, planet);

  const shadbalaRow = chart.shadbala.find((s) => s.planet === planet) ?? null;
  const vimshopakaScore = chart.vimshopakaShodash[planet] ?? 10;

  const vargaSnapshots: CrossVargaSnapshot[] = KEY_VARGAS.map((vMeta) => {
    const vChart = chart.divisionalCharts[vMeta.id];
    const pl = vChart?.placements.find((p) => p.id === planet);
    return {
      vargaId: vMeta.id,
      vargaLabelEn: vMeta.labelEn,
      vargaLabelHi: vMeta.labelHi,
      signIndex: pl?.signIndex ?? body.signIndex,
      signName: pl?.signName ?? body.signName,
      houseFromVargaLagna: pl?.houseFromVargaLagna ?? body.rasiHouseNumber,
      dignity: pl?.dignity ?? body.dignity,
      matchesD1Sign: (pl?.signIndex ?? body.signIndex) === body.signIndex,
    };
  });

  const vargaConsistencyScore = Math.round(
    vargaSnapshots.reduce((acc, s) => acc + getDignityPoints(s.dignity), 0) / vargaSnapshots.length
  );

  // Conditional Fruit Modifiers ("When does its result change?")
  const resultModifiers: GrahaConditionModifier[] = [];

  if (body.dignity === 'Exalted' || body.dignity === 'Moolatrikona' || body.dignity === 'Own Sign') {
    resultModifiers.push({
      conditionEn: `High Dignity (${body.dignity} in ${body.signName})`,
      conditionHi: `उच्च/स्वराशि बल (${body.signName} में ${body.dignity})`,
      effectEn: 'Amplifies constructive results of its house and ruled bhavas without internal friction.',
      effectHi: 'स्थित और स्वामित्व वाले भावों के शुभ फल को पूर्ण शक्ति से देने में सक्षम।',
      polarity: 'boost',
    });
  } else if (body.dignity === 'Debilitated') {
    const dispositorBody = chart.planets.find((p) => p.id === body.signLord);
    const dispositorKendra =
      dispositorBody && [1, 4, 7, 10].includes(dispositorBody.rasiHouseNumber);
    resultModifiers.push({
      conditionEn: dispositorKendra
        ? `Debilitated with Kendra Dispositor (${body.signLord} in House ${dispositorBody?.rasiHouseNumber})`
        : `Debilitated in ${body.signName}`,
      conditionHi: dispositorKendra
        ? `नीचभंग संकेत (राशि स्वामी ${body.signLord} केंद्र भाव ${dispositorBody?.rasiHouseNumber} में)`
        : `${body.signName} राशि में नीच अवस्था`,
      effectEn: dispositorKendra
        ? 'Initial struggle matures into strong turnaround and resilience after persistence (Neechabhanga trait).'
        : 'Delivers results with extra effort or delay unless supported by benefic drishti or strong D9 placement.',
      effectHi: dispositorKendra
        ? 'प्रारंभिक संघर्ष के बाद अचानक उत्थान और सशक्त परिणाम (नीचभंग प्रवृत्ति)।'
        : 'शुभ दृष्टि या नवांश बल के बिना फल विलंब व अतिरिक्त परिश्रम से मिलते हैं।',
      polarity: dispositorKendra ? 'transform' : 'caution',
    });
  }

  if (body.isVargottama) {
    resultModifiers.push({
      conditionEn: 'Vargottama (Same Sign in D1 & D9)',
      conditionHi: 'वर्गोत्तम स्थिति (D1 व D9 दोनों में समान राशि)',
      effectEn: 'Stabilizes results over lifetime; strengthens promise even if external aspects are mixed.',
      effectHi: 'जीवन भर स्थिर और विश्वसनीय परिणाम देता है; ग्रह का मूल संकल्प मजबूत रहता है।',
      polarity: 'boost',
    });
  }

  if (body.isCombust) {
    resultModifiers.push({
      conditionEn: 'Combust (Astangata near Sun)',
      conditionHi: 'अस्त (सूर्य के अत्यंत समीप)',
      effectEn: 'Outer material visibility of significations dims slightly while internal ego/authority themes dominate.',
      effectHi: 'बाहरी भौतिक फल कुछ क्षीण होते हैं, परंतु आंतरिक प्रयास व सूर्य-संबद्ध गुण प्रबल रहते हैं।',
      polarity: 'caution',
    });
  }

  if (body.isRetrograde && planet !== 'Rahu' && planet !== 'Ketu') {
    resultModifiers.push({
      conditionEn: 'Retrograde Motion (Vakri)',
      conditionHi: 'वक्री गति (Vakri)',
      effectEn: 'Increases Cheshta Bala (desire/effort); events manifest through revision, return, or unconventional paths.',
      effectHi: 'चेष्टा बल बढ़ाता है; परिणाम पुनर्विचार, दोहराव या अपरंपरागत मार्ग से प्रकट होते हैं।',
      polarity: 'transform',
    });
  }

  if (mutualReceptions.length > 0) {
    resultModifiers.push({
      conditionEn: `Parivartana Yoga (Mutual Exchange with ${mutualReceptions.join(', ')})`,
      conditionHi: `परिवर्तन योग (${mutualReceptions.join(', ')} से राशि-विनिमय)`,
      effectEn: 'Both planets act like each other and fortify the involved houses powerfully.',
      effectHi: 'दोनों ग्रह परस्पर एक-दूसरे का बल बढ़ाकर संबद्ध भावों को अत्यंत पुष्ट करते हैं।',
      polarity: 'boost',
    });
  }

  if (aspectedBy.length > 0 || conjunctWith.length > 0) {
    const incomingNames = [
      ...conjunctWith.map((g) => `${g} (Conjunct)`),
      ...aspectedBy.map((a) => `${a.from} (${a.type})`),
    ];
    resultModifiers.push({
      conditionEn: `Active Planetary Confluence (${incomingNames.slice(0, 4).join(', ')})`,
      conditionHi: `ग्रह प्रभाव संयोग (${incomingNames.slice(0, 4).join(', ')})`,
      effectEn: 'Final manifestation blends this planet with its influencing companions during their combined Dasha/Antardasha.',
      effectHi: 'अंतिम फलादेश इन संबद्ध ग्रहों की दशा-अंतर्दशा में संयुक्त रूप से प्रकट होता है।',
      polarity: 'transform',
    });
  }

  if (shadbalaRow) {
    resultModifiers.push({
      conditionEn: `Shadbala Strength: ${shadbalaRow.totalRupas.toFixed(2)} Rupas (Req: ${shadbalaRow.requiredRupas.toFixed(1)})`,
      conditionHi: `षड्बल शक्ति: ${shadbalaRow.totalRupas.toFixed(2)} रूप (आवश्यक: ${shadbalaRow.requiredRupas.toFixed(1)})`,
      effectEn: shadbalaRow.isStrong
        ? 'Sufficient Shadbala to materialize promises cleanly during its Dasha.'
        : 'Below classical Rupa threshold; relies on Dispositor/D9 support or remedies during its Dasha.',
      effectHi: shadbalaRow.isStrong
        ? 'महादशा/अंतर्दशा में अपने फल को ठोस रूप से देने में समर्थ।'
        : 'षड्बल अपेक्षाकृत कम होने से दशा काल में भावेश व उपाय का सहयोग उपयोगी रहेगा।',
      polarity: shadbalaRow.isStrong ? 'boost' : 'caution',
    });
  }

  return {
    planet,
    body,
    ruledHouses,
    functionalRole: role,
    functionalNoteEn: noteEn,
    functionalNoteHi: noteHi,
    signDispositor: body.signLord,
    nakshatraDispositor: body.nakshatraLord,
    navamshaDispositor,
    dispositorChain: chain,
    finalDispositor,
    mutualReceptions,
    conjunctWith,
    aspectedBy,
    aspectsToPlanets,
    housesAspected,
    shadbalaRupas: shadbalaRow ? shadbalaRow.totalRupas : null,
    shadbalaRequired: shadbalaRow ? shadbalaRow.requiredRupas : null,
    shadbalaRatio: shadbalaRow ? shadbalaRow.ratio : null,
    vimshopakaScore,
    vargaSnapshots,
    vargaConsistencyScore,
    resultModifiers,
  };
}

export function analyzeAllGrahaRelationships(chart: ChartData): GrahaRelationshipProfile[] {
  return NINE_GRAHAS.map((g) => analyzeGrahaRelationship(chart, g)).filter(
    (item): item is GrahaRelationshipProfile => item !== null
  );
}
