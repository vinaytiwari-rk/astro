/**
 * pdfGapEngines.ts — Pure calculation engines for the 8 Vedicsiddhanta PDF report modules:
 * 1. Bhrigu-Nandi Nadi (BNN) Age-by-Age Progression (0–84), Planetary Sequence & Nakshatra Progression (+1/+3/+9)
 * 2. Jaimini Padakrama Chara Dasha, Navamsha Dasha & Pairwise Raja Yoga Matrix (AK/AmK/PK/DK)
 * 3. Arudha Varga Padas (D1, D9, D10) vs Bhava Table & Exception Audit Methodology
 * 4. Cross-Divisional Matrix (D1–D60) & D1·D9·D10 Comparison Table
 * 5. Dasha vs Transit Correlation (today) & Antardasha Relation Table (Shadashtaka 6/8, Dvirdvadasa 2/12, etc.)
 * 6. Parashari vs Jaimini Side-by-Side Convergence Check
 * 7. 120-Year Vimshottari Timeline Segment Geometry
 */

import * as Astronomy from 'astronomy-engine';
import { DIVISIONAL_META, NAKSHATRAS, NINE_GRAHAS, SIGNS } from './constants';
import { getDaysPerYear, findActiveDashaPath } from './dasha';
import { computeAyanamsaDeg, getTropicalPosition } from './ephemeris';
import { computeJaimini, type ArudhaPada, type JaiminiKaraka, type KarakaRole } from './jaimini';
import { formatLocalDateTimeFromUtc, normalizeDeg } from './time';
import type { ChartData, DashaPeriod, DivisionalChartId, NineGrahaId, SevenPlanetId } from './types';

const MS_PER_DAY = 86_400_000;

function houseBetween(fromSign: number, toSign: number): number {
  return ((toSign - fromSign + 12) % 12) + 1;
}

function mod12(n: number): number {
  return ((n % 12) + 12) % 12;
}

function mod27(n: number): number {
  return ((n % 27) + 27) % 27;
}

function signLord(signIndex: number): SevenPlanetId {
  return SIGNS[mod12(signIndex)].lord;
}

const ELEMENT_BY_SIGN_MOD4: Array<{ en: string; hi: string }> = [
  { en: 'Fire (East)', hi: 'अग्नि (पूर्व)' },
  { en: 'Earth (South)', hi: 'पृथ्वी (दक्षिण)' },
  { en: 'Air (West)', hi: 'वायु (पश्चिम)' },
  { en: 'Water (North)', hi: 'जल (उत्तर)' },
];

const SIGN_HI = [
  'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
  'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन',
];

const PLANET_HI: Record<NineGrahaId, string> = {
  Sun: 'सूर्य', Moon: 'चंद्र', Mars: 'मंगल', Mercury: 'बुध',
  Jupiter: 'गुरु', Venus: 'शुक्र', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु',
};

const NAK_HI = [
  'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा',
  'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्वाफाल्गुनी', 'उत्तराफाल्गुनी',
  'हस्त', 'चित्रा', 'स्वाति', 'विशाखा', 'अनुराधा', 'ज्येष्ठा',
  'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा',
  'पूर्वाभाद्रपद', 'उत्तराभाद्रपद', 'रेवती',
];

// ─────────────────────────────────────────────────────────────────────────────
// 1. BNN Age-by-Age Progression (0–84), Planetary Sequence & Nakshatra (+1/+3/+9)
// ─────────────────────────────────────────────────────────────────────────────

export interface BnnAgeProgressionRow {
  age: number;
  year: number;
  jupiterSignIndex: number;
  jupiterSignEn: string;
  jupiterSignHi: string;
  houseFromLagna: number;
  houseFromNatalJup: number;
  cycleNumber: number; // 1..7
  conjunctPlanets: NineGrahaId[];
  trinalPlanets: NineGrahaId[]; // 5th & 9th from progressed Jupiter sign
  oppositePlanets: NineGrahaId[]; // 7th from progressed Jupiter sign
  nextSignPlanets: NineGrahaId[]; // 2nd from progressed Jupiter sign
  themeEn: string;
  themeHi: string;
}

export interface BnnPlanetarySequenceItem {
  order: number;
  planet: NineGrahaId;
  signIndex: number;
  signName: string;
  signHi: string;
  degreeInSign: number;
  absoluteLon: number;
  directionEn: string;
  directionHi: string;
  isRetrograde: boolean;
  nextPlanet: NineGrahaId | null;
  distanceToNextDeg: number;
}

export interface BnnNakshatraProgressionRow {
  planet: NineGrahaId;
  natalNakshatraIndex: number;
  natalNakshatraEn: string;
  natalNakshatraHi: string;
  plus1Index: number;
  plus1En: string;
  plus1Hi: string;
  plus1Planets: NineGrahaId[];
  plus3Index: number;
  plus3En: string;
  plus3Hi: string;
  plus3Planets: NineGrahaId[];
  plus9Index: number;
  plus9En: string;
  plus9Hi: string;
  plus9Planets: NineGrahaId[];
}

export interface BnnFullProgressionReport {
  birthYear: number;
  ageRows: BnnAgeProgressionRow[];
  planetarySequence: BnnPlanetarySequenceItem[];
  nakshatraProgression: BnnNakshatraProgressionRow[];
}

export function computeBnnFullProgression(chart: ChartData): BnnFullProgressionReport {
  const birthYear = new Date(chart.utcIso).getUTCFullYear();
  const planets = chart.planets.filter((p) => NINE_GRAHAS.includes(p.id as NineGrahaId));
  const jup = planets.find((p) => p.id === 'Jupiter');
  const startJupSign = jup ? jup.signIndex : chart.ascendant.signIndex;
  const lagnaSign = chart.ascendant.signIndex;

  const bySign = new Map<number, NineGrahaId[]>();
  for (let s = 0; s < 12; s += 1) bySign.set(s, []);
  for (const p of planets) {
    bySign.get(p.signIndex)?.push(p.id as NineGrahaId);
  }

  const ageRows: BnnAgeProgressionRow[] = [];
  for (let age = 0; age <= 84; age += 1) {
    const jSign = mod12(startJupSign + age);
    const conjunctPlanets = bySign.get(jSign) ?? [];
    const trinalPlanets = [
      ...(bySign.get(mod12(jSign + 4)) ?? []),
      ...(bySign.get(mod12(jSign + 8)) ?? []),
    ];
    const oppositePlanets = bySign.get(mod12(jSign + 6)) ?? [];
    const nextSignPlanets = bySign.get(mod12(jSign + 1)) ?? [];
    const houseFromNatalJup = (age % 12) + 1;
    const cycleNumber = Math.floor(age / 12) + 1;

    const hitList = [...conjunctPlanets, ...trinalPlanets];
    let themeEn = `Cycle ${cycleNumber} · H${houseFromNatalJup} from natal Jupiter`;
    let themeHi = `चक्र ${cycleNumber} · जन्म गुरु से ${houseFromNatalJup}वाँ भाव`;
    if (conjunctPlanets.length > 0) {
      themeEn = `Activates ${conjunctPlanets.join(', ')} (conjunct)`;
      themeHi = `${conjunctPlanets.map((id) => PLANET_HI[id]).join(', ')} सक्रिय (युति)`;
    } else if (trinalPlanets.length > 0) {
      themeEn = `Trinal link with ${trinalPlanets.join(', ')} (5/9)`;
      themeHi = `${trinalPlanets.map((id) => PLANET_HI[id]).join(', ')} से त्रिकोण संबंध (5/9)`;
    } else if (oppositePlanets.length > 0) {
      themeEn = `Opposes ${oppositePlanets.join(', ')} (1/7 axis)`;
      themeHi = `${oppositePlanets.map((id) => PLANET_HI[id]).join(', ')} से सप्तम दृष्टि`;
    } else if (hitList.length === 0 && nextSignPlanets.length > 0) {
      themeEn = `Approaches ${nextSignPlanets.join(', ')} (next sign)`;
      themeHi = `आगामी राशि ${nextSignPlanets.map((id) => PLANET_HI[id]).join(', ')} की ओर`;
    }

    ageRows.push({
      age,
      year: birthYear + age,
      jupiterSignIndex: jSign,
      jupiterSignEn: SIGNS[jSign].name,
      jupiterSignHi: SIGN_HI[jSign],
      houseFromLagna: houseBetween(lagnaSign, jSign),
      houseFromNatalJup,
      cycleNumber,
      conjunctPlanets,
      trinalPlanets,
      oppositePlanets,
      nextSignPlanets,
      themeEn,
      themeHi,
    });
  }

  // Planetary Sequence sorted by sidereal longitude (0°..360°)
  const sorted = [...planets].sort((a, b) => a.longitude - b.longitude);
  const planetarySequence: BnnPlanetarySequenceItem[] = sorted.map((p, idx) => {
    const next = sorted[(idx + 1) % sorted.length];
    const diff = ((next.longitude - p.longitude) % 360 + 360) % 360;
    const elem = ELEMENT_BY_SIGN_MOD4[p.signIndex % 4];
    return {
      order: idx + 1,
      planet: p.id as NineGrahaId,
      signIndex: p.signIndex,
      signName: p.signName,
      signHi: SIGN_HI[p.signIndex],
      degreeInSign: p.degreeInSign,
      absoluteLon: p.longitude,
      directionEn: elem.en,
      directionHi: elem.hi,
      isRetrograde: Boolean(p.isRetrograde),
      nextPlanet: next ? (next.id as NineGrahaId) : null,
      distanceToNextDeg: diff,
    };
  });

  // Nakshatra Progression (+1, +3, +9 trinal nakshatras)
  const byNak = new Map<number, NineGrahaId[]>();
  for (let n = 0; n < 27; n += 1) byNak.set(n, []);
  for (const p of planets) {
    const ni = mod27(p.nakshatraIndex ?? Math.floor(p.longitude / (360 / 27)));
    byNak.get(ni)?.push(p.id as NineGrahaId);
  }

  const nakshatraProgression: BnnNakshatraProgressionRow[] = planets.map((p) => {
    const natalIdx = mod27(p.nakshatraIndex ?? Math.floor(p.longitude / (360 / 27)));
    const p1 = mod27(natalIdx + 1);
    const p3 = mod27(natalIdx + 3);
    const p9 = mod27(natalIdx + 9); // 10th nakshatra / trinal lordship echo
    return {
      planet: p.id as NineGrahaId,
      natalNakshatraIndex: natalIdx,
      natalNakshatraEn: NAKSHATRAS[natalIdx].name,
      natalNakshatraHi: NAK_HI[natalIdx],
      plus1Index: p1,
      plus1En: NAKSHATRAS[p1].name,
      plus1Hi: NAK_HI[p1],
      plus1Planets: byNak.get(p1) ?? [],
      plus3Index: p3,
      plus3En: NAKSHATRAS[p3].name,
      plus3Hi: NAK_HI[p3],
      plus3Planets: byNak.get(p3) ?? [],
      plus9Index: p9,
      plus9En: NAKSHATRAS[p9].name,
      plus9Hi: NAK_HI[p9],
      plus9Planets: byNak.get(p9) ?? [],
    };
  });

  return { birthYear, ageRows, planetarySequence, nakshatraProgression };
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. Jaimini Padakrama Chara Dasha, Navamsha Dasha & Pairwise Raja Yoga Matrix
// ─────────────────────────────────────────────────────────────────────────────

export interface PadakramaDashaPeriod {
  order: number;
  signIndex: number;
  signName: string;
  signHi: string;
  lord: SevenPlanetId;
  years: number;
  direction: 'direct' | 'reverse';
  startMs: number;
  endMs: number;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
}

export interface NavamshaDashaPeriod {
  order: number;
  signIndex: number;
  signName: string;
  signHi: string;
  years: number;
  startMs: number;
  endMs: number;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
}

export interface JaiminiRajaYogaPair {
  pairKey: string; // e.g. 'AK–AmK'
  roleA: KarakaRole;
  roleB: KarakaRole;
  planetA: NineGrahaId | null;
  planetB: NineGrahaId | null;
  signA: number | null;
  signB: number | null;
  relation: 'Conjunction' | 'Rashi Drishti (Mutual)' | 'Same Axis (1/7)' | 'None';
  relationHi: string;
  isFormed: boolean;
  significanceEn: string;
  significanceHi: string;
}

export interface JaiminiExtendedReport {
  padakramaCharaDasha: PadakramaDashaPeriod[];
  navamshaDasha: NavamshaDashaPeriod[];
  rajaYogaMatrix: JaiminiRajaYogaPair[];
}

function charaYearsForSign(chart: ChartData, signIndex: number, reverseCount: boolean): number {
  const lordId = signLord(signIndex);
  const lordPos = chart.planets.find((p) => p.id === lordId);
  if (!lordPos) return 1;
  if (lordPos.signIndex === signIndex) return 12;
  const dist = reverseCount
    ? ((signIndex - lordPos.signIndex + 12) % 12)
    : ((lordPos.signIndex - signIndex + 12) % 12);
  return dist === 0 ? 12 : dist;
}

function isSavyaSign(signIndex: number): boolean {
  // Odd-footed / direct group (K.N. Rao / standard Padakrama): Ar,Ta,Ge,Li,Sc,Sg = direct
  return [0, 1, 2, 6, 7, 8].includes(mod12(signIndex));
}

function padakramaStep(signIndex: number): number {
  // Classical Padakrama uses step according to 9th house Savya/Apasavya
  return isSavyaSign(signIndex) ? 1 : -1;
}

export function computeJaiminiExtended(chart: ChartData, nowMs: number = Date.now()): JaiminiExtendedReport {
  const jaimini = computeJaimini(chart);
  const birthMs = Date.parse(chart.utcIso);
  const daysPerYear = getDaysPerYear(chart.settings.dashaYearType);
  const tzOffset = chart.offsetMinutesUsed ?? 0;

  // Padakrama Chara Dasha (12 signs from Lagna following savya/apasavya progression)
  const lagnaSign = chart.ascendant.signIndex;
  const ninthSign = mod12(lagnaSign + 8);
  const direct = isSavyaSign(ninthSign);
  const dirStep = direct ? 1 : -1;
  let cursor = birthMs;
  const padakramaCharaDasha: PadakramaDashaPeriod[] = [];
  for (let i = 0; i < 12; i += 1) {
    const signIndex = mod12(lagnaSign + i * dirStep);
    const reverseCount = !isSavyaSign(signIndex);
    const years = charaYearsForSign(chart, signIndex, reverseCount);
    const endMs = cursor + years * daysPerYear * MS_PER_DAY;
    padakramaCharaDasha.push({
      order: i + 1,
      signIndex,
      signName: SIGNS[signIndex].name,
      signHi: SIGN_HI[signIndex],
      lord: signLord(signIndex),
      years,
      direction: direct ? 'direct' : 'reverse',
      startMs: cursor,
      endMs,
      startDate: formatLocalDateTimeFromUtc(cursor, tzOffset).slice(0, 10),
      endDate: formatLocalDateTimeFromUtc(endMs, tzOffset).slice(0, 10),
      isCurrent: nowMs >= cursor && nowMs < endMs,
    });
    cursor = endMs;
  }

  // Navamsha Dasha (starts from D9 Lagna sign; modality years: Movable 7, Fixed 8, Dual 9)
  const d9Lagna = chart.divisionalCharts.D9?.lagnaSignIndex ?? lagnaSign;
  const d9Step = padakramaStep(d9Lagna);
  let nCursor = birthMs;
  const navamshaDasha: NavamshaDashaPeriod[] = [];
  for (let i = 0; i < 12; i += 1) {
    const signIndex = mod12(d9Lagna + i * d9Step);
    const mod = signIndex % 3;
    const years = mod === 0 ? 7 : mod === 1 ? 8 : 9;
    const endMs = nCursor + years * daysPerYear * MS_PER_DAY;
    navamshaDasha.push({
      order: i + 1,
      signIndex,
      signName: SIGNS[signIndex].name,
      signHi: SIGN_HI[signIndex],
      years,
      startMs: nCursor,
      endMs,
      startDate: formatLocalDateTimeFromUtc(nCursor, tzOffset).slice(0, 10),
      endDate: formatLocalDateTimeFromUtc(endMs, tzOffset).slice(0, 10),
      isCurrent: nowMs >= nCursor && nowMs < endMs,
    });
    nCursor = endMs;
  }

  // Pairwise Jaimini Raja Yoga Matrix: AK–AmK, AK–PK, AK–DK, AmK–PK, AmK–DK, PK–DK
  const karakaByRole = new Map<KarakaRole, JaiminiKaraka>();
  for (const k of jaimini.karakas) karakaByRole.set(k.role, k);

  const pairDefs: Array<{ a: KarakaRole; b: KarakaRole; en: string; hi: string }> = [
    { a: 'AK', b: 'AmK', en: 'Premier Jaimini Raja Yoga: Authority, high status & soul-career alignment.', hi: 'सर्वोच्च जैमिनी राजयोग: उच्च पद, अधिकार और आत्मा-करियर समन्वय।' },
    { a: 'AK', b: 'PK', en: 'Wisdom & Dharma Raja Yoga: Intellect, counsel & righteous influence.', hi: 'ज्ञान एवं धर्म राजयोग: बुद्धि, मार्गदर्शन और शुभ प्रभाव।' },
    { a: 'AK', b: 'DK', en: 'Partnership & Public Raja Yoga: Spouse/partner supports life purpose.', hi: 'सहयोग राजयोग: जीवनसाथी या साझेदार के माध्यम से उन्नति।' },
    { a: 'AmK', b: 'PK', en: 'Executive Intellect Yoga: Strategic acumen, leadership & recognition.', hi: 'कार्यकारी बुद्धि योग: रणनीतिक कौशल, नेतृत्व और सम्मान।' },
    { a: 'AmK', b: 'DK', en: 'Commercial Partnership Yoga: Career growth through alliances.', hi: 'व्यावसायिक साझेदारी योग: सहयोग से करियर में प्रगति।' },
    { a: 'PK', b: 'DK', en: 'Creative Harmony Yoga: Family joy, creativity & supportive partnerships.', hi: 'सृजनात्मक सामंजस्य योग: पारिवारिक सुख और रचनात्मक सफलता।' },
  ];

  const rajaYogaMatrix: JaiminiRajaYogaPair[] = pairDefs.map((def) => {
    const ka = karakaByRole.get(def.a);
    const kb = karakaByRole.get(def.b);
    if (!ka || !kb) {
      return {
        pairKey: `${def.a}–${def.b}`,
        roleA: def.a,
        roleB: def.b,
        planetA: ka?.planet ?? null,
        planetB: kb?.planet ?? null,
        signA: ka?.signIndex ?? null,
        signB: kb?.signIndex ?? null,
        relation: 'None',
        relationHi: 'नहीं',
        isFormed: false,
        significanceEn: def.en,
        significanceHi: def.hi,
      };
    }

    const rashiAsp = jaimini.rashiAspects[ka.signIndex]?.[kb.signIndex] ?? false;
    let relation: JaiminiRajaYogaPair['relation'] = 'None';
    let relationHi = 'कोई प्रत्यक्ष संबंध नहीं';
    let isFormed = false;
    if (ka.signIndex === kb.signIndex) {
      relation = 'Conjunction';
      relationHi = 'युति (एक ही राशि)';
      isFormed = true;
    } else if (rashiAsp) {
      relation = 'Rashi Drishti (Mutual)';
      relationHi = 'परस्पर राशि दृष्टि';
      isFormed = true;
    } else if (houseBetween(ka.signIndex, kb.signIndex) === 7) {
      relation = 'Same Axis (1/7)';
      relationHi = 'सप्तम अक्ष (1/7)';
      isFormed = true;
    }

    return {
      pairKey: `${def.a}–${def.b}`,
      roleA: def.a,
      roleB: def.b,
      planetA: ka.planet,
      planetB: kb.planet,
      signA: ka.signIndex,
      signB: kb.signIndex,
      relation,
      relationHi,
      isFormed,
      significanceEn: def.en,
      significanceHi: def.hi,
    };
  });

  return { padakramaCharaDasha, navamshaDasha, rajaYogaMatrix };
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. Arudha Varga Padas (D1, D9, D10) vs Bhava Table & Exception Audit
// ─────────────────────────────────────────────────────────────────────────────

export interface ArudhaVargaComparisonRow {
  house: number;
  label: string;
  bhavaSignIndex: number;
  bhavaSignEn: string;
  bhavaSignHi: string;
  d1PadaSignIndex: number;
  d1PadaSignEn: string;
  d1PadaSignHi: string;
  d1HouseFromLagna: number;
  d9PadaSignIndex: number;
  d9PadaSignEn: string;
  d9PadaSignHi: string;
  d10PadaSignIndex: number;
  d10PadaSignEn: string;
  d10PadaSignHi: string;
  lord: SevenPlanetId;
  lordSignInD1: number;
  exceptionApplied: 'None' | 'Same Sign (+10th)' | '7th House (+10th)';
  exceptionAppliedHi: string;
  significanceEn: string;
  significanceHi: string;
}

function computeSinglePada(
  lagnaSign: number,
  houseNum: number,
  lordSignMap: Map<SevenPlanetId, number>,
): { signIndex: number; exception: ArudhaVargaComparisonRow['exceptionApplied']; lord: SevenPlanetId; lordSign: number } {
  const bhavaSign = mod12(lagnaSign + (houseNum - 1));
  const lord = signLord(bhavaSign);
  const lordSign = lordSignMap.get(lord) ?? bhavaSign;
  const dist = mod12(lordSign - bhavaSign);
  let padaSign = mod12(lordSign + dist);
  let exception: ArudhaVargaComparisonRow['exceptionApplied'] = 'None';

  if (padaSign === bhavaSign) {
    padaSign = mod12(bhavaSign + 9); // 10th from bhava
    exception = 'Same Sign (+10th)';
  } else if (padaSign === mod12(bhavaSign + 6)) {
    padaSign = mod12(padaSign + 9); // 10th from 7th (4th from bhava)
    exception = '7th House (+10th)';
  }

  return { signIndex: padaSign, exception, lord, lordSign };
}

function buildLordSignMapFromVarga(chart: ChartData, vargaId: 'D1' | 'D9' | 'D10'): Map<SevenPlanetId, number> {
  const map = new Map<SevenPlanetId, number>();
  const vc = chart.divisionalCharts[vargaId];
  if (vc?.placements) {
    for (const p of vc.placements) {
      map.set(p.id as SevenPlanetId, p.signIndex);
    }
  }
  return map;
}

export function computeArudhaVargaComparison(chart: ChartData): ArudhaVargaComparisonRow[] {
  const jaimini = computeJaimini(chart);
  const d1Map = buildLordSignMapFromVarga(chart, 'D1');
  const d9Map = buildLordSignMapFromVarga(chart, 'D9');
  const d10Map = buildLordSignMapFromVarga(chart, 'D10');

  const d1Lagna = chart.divisionalCharts.D1?.lagnaSignIndex ?? chart.ascendant.signIndex;
  const d9Lagna = chart.divisionalCharts.D9?.lagnaSignIndex ?? d1Lagna;
  const d10Lagna = chart.divisionalCharts.D10?.lagnaSignIndex ?? d1Lagna;

  const padaMeta = new Map<number, ArudhaPada>();
  for (const ap of jaimini.arudhaPadas) padaMeta.set(ap.house, ap);

  const rows: ArudhaVargaComparisonRow[] = [];
  for (let h = 1; h <= 12; h += 1) {
    const bhavaSign = mod12(d1Lagna + (h - 1));
    const d1 = computeSinglePada(d1Lagna, h, d1Map);
    const d9 = computeSinglePada(d9Lagna, h, d9Map);
    const d10 = computeSinglePada(d10Lagna, h, d10Map);
    const meta = padaMeta.get(h);
    const label = h === 1 ? 'AL' : h === 12 ? 'UL' : `A${h}`;

    rows.push({
      house: h,
      label,
      bhavaSignIndex: bhavaSign,
      bhavaSignEn: SIGNS[bhavaSign].name,
      bhavaSignHi: SIGN_HI[bhavaSign],
      d1PadaSignIndex: d1.signIndex,
      d1PadaSignEn: SIGNS[d1.signIndex].name,
      d1PadaSignHi: SIGN_HI[d1.signIndex],
      d1HouseFromLagna: houseBetween(d1Lagna, d1.signIndex),
      d9PadaSignIndex: d9.signIndex,
      d9PadaSignEn: SIGNS[d9.signIndex].name,
      d9PadaSignHi: SIGN_HI[d9.signIndex],
      d10PadaSignIndex: d10.signIndex,
      d10PadaSignEn: SIGNS[d10.signIndex].name,
      d10PadaSignHi: SIGN_HI[d10.signIndex],
      lord: d1.lord,
      lordSignInD1: d1.lordSign,
      exceptionApplied: d1.exception,
      exceptionAppliedHi:
        d1.exception === 'Same Sign (+10th)'
          ? 'समान राशि अपवाद (+10वाँ)'
          : d1.exception === '7th House (+10th)'
            ? 'सप्तम भाव अपवाद (+10वाँ)'
            : 'कोई नहीं',
      significanceEn: meta?.significanceEn ?? '',
      significanceHi: meta?.significanceHi ?? '',
    });
  }
  return rows;
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. Cross-Divisional Matrix (D1–D60) & D1·D9·D10 Comparison Table
// ─────────────────────────────────────────────────────────────────────────────

export interface CrossDivisionalRow {
  body: 'Ascendant' | NineGrahaId;
  bodyHi: string;
  vargas: Partial<Record<DivisionalChartId, { signIndex: number; signShort: string; signHi: string; house: number }>>;
  isVargottamaD1D9: boolean;
  sameSignD1D10: boolean;
}

export interface CrossDivisionalMatrixReport {
  vargaIds: DivisionalChartId[];
  rows: CrossDivisionalRow[];
}

export function computeCrossDivisionalMatrix(chart: ChartData): CrossDivisionalMatrixReport {
  const vargaIds = DIVISIONAL_META.map((m) => m.id).filter((id) => Boolean(chart.divisionalCharts[id]));
  const bodies: Array<'Ascendant' | NineGrahaId> = ['Ascendant', ...NINE_GRAHAS];

  const rows: CrossDivisionalRow[] = bodies.map((body) => {
    const vargas: CrossDivisionalRow['vargas'] = {};
    for (const vid of vargaIds) {
      const vc = chart.divisionalCharts[vid];
      if (!vc) continue;
      if (body === 'Ascendant') {
        vargas[vid] = {
          signIndex: vc.lagnaSignIndex,
          signShort: SIGNS[vc.lagnaSignIndex].short,
          signHi: SIGN_HI[vc.lagnaSignIndex],
          house: 1,
        };
      } else {
        const pl = vc.placements.find((p) => p.id === body);
        if (pl) {
          vargas[vid] = {
            signIndex: pl.signIndex,
            signShort: SIGNS[pl.signIndex].short,
            signHi: SIGN_HI[pl.signIndex],
            house: houseBetween(vc.lagnaSignIndex, pl.signIndex),
          };
        }
      }
    }
    const d1Sign = vargas.D1?.signIndex;
    const d9Sign = vargas.D9?.signIndex;
    const d10Sign = vargas.D10?.signIndex;
    return {
      body,
      bodyHi: body === 'Ascendant' ? 'लग्न' : PLANET_HI[body],
      vargas,
      isVargottamaD1D9: d1Sign !== undefined && d9Sign !== undefined && d1Sign === d9Sign,
      sameSignD1D10: d1Sign !== undefined && d10Sign !== undefined && d1Sign === d10Sign,
    };
  });

  return { vargaIds, rows };
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. Dasha vs Transit Correlation & Antardasha Relation Table
// ─────────────────────────────────────────────────────────────────────────────

export interface AntardashaRelationRow {
  mdLord: NineGrahaId;
  adLord: NineGrahaId;
  mdSignIndex: number;
  adSignIndex: number;
  axis: string; // e.g. '6/8', '2/12', '1/7', '5/9', '4/10', '3/11', '1/1'
  relationTag:
    | 'Yuti (1/1)'
    | 'Dvirdvadasa (2/12)'
    | 'Trishadaya (3/11)'
    | 'Kendra (4/10)'
    | 'Trikona (5/9)'
    | 'Shadashtaka (6/8)'
    | 'Sama-Saptama (1/7)';
  relationTagHi: string;
  tone: 'positive' | 'mixed' | 'challenging';
  startDate: string;
  endDate: string;
  isCurrent: boolean;
}

export interface DashaTransitCorrelationReport {
  activeMd: NineGrahaId | null;
  activeAd: NineGrahaId | null;
  activePd: NineGrahaId | null;
  correlations: Array<{
    planet: NineGrahaId;
    role: 'MD Lord' | 'AD Lord' | 'PD Lord';
    natalSignName: string;
    natalHouse: number;
    transitSignName: string | null;
    transitHouseFromLagna: number | null;
    transitHouseFromMoon: number | null;
    noteEn: string;
    noteHi: string;
  }>;
  antardashaRelations: AntardashaRelationRow[];
}

function classifyAxis(signA: number, signB: number): {
  axis: string;
  tag: AntardashaRelationRow['relationTag'];
  hi: string;
  tone: AntardashaRelationRow['tone'];
} {
  const h = houseBetween(signA, signB);
  if (h === 1) return { axis: '1/1', tag: 'Yuti (1/1)', hi: 'युति (1/1)', tone: 'positive' };
  if (h === 2 || h === 12) return { axis: '2/12', tag: 'Dvirdvadasa (2/12)', hi: 'द्विर्द्वादश (2/12)', tone: 'challenging' };
  if (h === 3 || h === 11) return { axis: '3/11', tag: 'Trishadaya (3/11)', hi: 'त्रिषडाय (3/11)', tone: 'positive' };
  if (h === 4 || h === 10) return { axis: '4/10', tag: 'Kendra (4/10)', hi: 'केंद्र (4/10)', tone: 'mixed' };
  if (h === 5 || h === 9) return { axis: '5/9', tag: 'Trikona (5/9)', hi: 'त्रिकोण (5/9)', tone: 'positive' };
  if (h === 6 || h === 8) return { axis: '6/8', tag: 'Shadashtaka (6/8)', hi: 'षडाष्टक (6/8)', tone: 'challenging' };
  return { axis: '1/7', tag: 'Sama-Saptama (1/7)', hi: 'सम-सप्तम (1/7)', tone: 'mixed' };
}

export function computeSiderealTransitsAtMs(
  chart: ChartData,
  targetMs: number,
): Array<{ id: NineGrahaId; signIndex: number; signName: string; degreeInSign: number }> {
  const time = new Astronomy.AstroTime(new Date(targetMs));
  const ayan = computeAyanamsaDeg(time, chart.settings.ayanamsa);
  const nodeMode = chart.settings.nodeMode;
  return NINE_GRAHAS.map((id) => {
    let sidLon: number;
    if (id === 'Ketu') {
      const rahu = getTropicalPosition('Rahu', time, nodeMode);
      sidLon = normalizeDeg(rahu.lon + 180 - ayan);
    } else {
      const pos = getTropicalPosition(id, time, nodeMode);
      sidLon = normalizeDeg(pos.lon - ayan);
    }
    const signIndex = Math.floor(sidLon / 30);
    return {
      id,
      signIndex,
      signName: SIGNS[signIndex].name,
      degreeInSign: sidLon % 30,
    };
  });
}

export function computeDashaTransitCorrelation(
  chart: ChartData,
  nowMs: number = Date.now(),
  transitPositions?: Array<{ id: string; signIndex: number; signName?: string }>,
): DashaTransitCorrelationReport {
  const tzOffset = chart.offsetMinutesUsed ?? 0;
  const resolvedTransits = transitPositions ?? computeSiderealTransitsAtMs(chart, nowMs);
  const path = findActiveDashaPath(chart.vimshottari, nowMs);
  const activeMdNode = path[0] ?? null;
  const activeAdNode = path[1] ?? null;
  const activePdNode = path[2] ?? null;

  const moonSign = chart.planets.find((p) => p.id === 'Moon')?.signIndex ?? chart.ascendant.signIndex;
  const lagnaSign = chart.ascendant.signIndex;

  const correlations: DashaTransitCorrelationReport['correlations'] = [];
  const roles: Array<{ node: DashaPeriod | null; role: 'MD Lord' | 'AD Lord' | 'PD Lord' }> = [
    { node: activeMdNode, role: 'MD Lord' },
    { node: activeAdNode, role: 'AD Lord' },
    { node: activePdNode, role: 'PD Lord' },
  ];

  for (const r of roles) {
    if (!r.node) continue;
    const natal = chart.planets.find((p) => p.id === r.node!.lord);
    if (!natal) continue;
    const tr = resolvedTransits.find((t) => t.id === r.node!.lord);
    const tHouseLagna = tr ? houseBetween(lagnaSign, tr.signIndex) : null;
    const tHouseMoon = tr ? houseBetween(moonSign, tr.signIndex) : null;
    const tName = tr ? (tr.signName ?? SIGNS[tr.signIndex].name) : null;

    correlations.push({
      planet: r.node.lord as NineGrahaId,
      role: r.role,
      natalSignName: natal.signName,
      natalHouse: houseBetween(lagnaSign, natal.signIndex),
      transitSignName: tName,
      transitHouseFromLagna: tHouseLagna,
      transitHouseFromMoon: tHouseMoon,
      noteEn: tr
        ? `Natal H${houseBetween(lagnaSign, natal.signIndex)} (${natal.signName}) · Transiting H${tHouseLagna} from Lagna / H${tHouseMoon} from Moon (${tName}).`
        : `Natal H${houseBetween(lagnaSign, natal.signIndex)} (${natal.signName}). Live transit snapshot unavailable.`,
      noteHi: tr
        ? `जन्म भाव ${houseBetween(lagnaSign, natal.signIndex)} (${SIGN_HI[natal.signIndex]}) · गोचर लग्न से ${tHouseLagna}वाँ / चंद्र से ${tHouseMoon}वाँ (${SIGN_HI[tr.signIndex]})।`
        : `जन्म भाव ${houseBetween(lagnaSign, natal.signIndex)} (${SIGN_HI[natal.signIndex]})।`,
    });
  }

  // Antardasha Relation Table for Active Mahadasha
  const antardashaRelations: AntardashaRelationRow[] = [];
  if (activeMdNode?.children) {
    const mdNatal = chart.planets.find((p) => p.id === activeMdNode.lord);
    if (mdNatal) {
      for (const ad of activeMdNode.children) {
        const adNatal = chart.planets.find((p) => p.id === ad.lord);
        if (!adNatal) continue;
        const cls = classifyAxis(mdNatal.signIndex, adNatal.signIndex);
        antardashaRelations.push({
          mdLord: activeMdNode.lord as NineGrahaId,
          adLord: ad.lord as NineGrahaId,
          mdSignIndex: mdNatal.signIndex,
          adSignIndex: adNatal.signIndex,
          axis: cls.axis,
          relationTag: cls.tag,
          relationTagHi: cls.hi,
          tone: cls.tone,
          startDate: formatLocalDateTimeFromUtc(ad.startMs, tzOffset).slice(0, 10),
          endDate: formatLocalDateTimeFromUtc(ad.endMs, tzOffset).slice(0, 10),
          isCurrent: nowMs >= ad.startMs && nowMs < ad.endMs,
        });
      }
    }
  }

  return {
    activeMd: (activeMdNode?.lord as NineGrahaId) ?? null,
    activeAd: (activeAdNode?.lord as NineGrahaId) ?? null,
    activePd: (activePdNode?.lord as NineGrahaId) ?? null,
    correlations,
    antardashaRelations,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. Parashari vs Jaimini Side-by-Side Convergence Check
// ─────────────────────────────────────────────────────────────────────────────

export interface ConvergenceCheckRow {
  domainEn: string;
  domainHi: string;
  parashariEn: string;
  parashariHi: string;
  jaiminiEn: string;
  jaiminiHi: string;
  arudhaEn: string;
  arudhaHi: string;
  convergence: 'Strong Agreement' | 'Mixed / Complementary' | 'Divergent';
  convergenceHi: string;
}

export function computeParashariJaiminiConvergence(chart: ChartData): ConvergenceCheckRow[] {
  const jaimini = computeJaimini(chart);
  const arudhaRows = computeArudhaVargaComparison(chart);
  const lagna = chart.ascendant.signIndex;
  const byKaraka = new Map<KarakaRole, JaiminiKaraka>();
  for (const k of jaimini.karakas) byKaraka.set(k.role, k);

  const getLordInfo = (house: number) => {
    const signIdx = mod12(lagna + house - 1);
    const lord = signLord(signIdx);
    const pos = chart.planets.find((p) => p.id === lord);
    const placedHouse = pos ? houseBetween(lagna, pos.signIndex) : house;
    const isStrong = pos ? ['Exalted', 'Moolatrikona', 'Own Sign', 'Great Friend', 'Friend'].includes(pos.dignity) : false;
    return { signIdx, lord, placedHouse, isStrong, dignity: pos?.dignity ?? 'Neutral' };
  };

  const getArudha = (house: number) => arudhaRows.find((r) => r.house === house);

  const evalDomain = (
    domainEn: string,
    domainHi: string,
    house: number,
    karakaRole: KarakaRole,
  ): ConvergenceCheckRow => {
    const li = getLordInfo(house);
    const k = byKaraka.get(karakaRole);
    const ar = getArudha(house);
    const kStrong = k ? houseBetween(lagna, k.signIndex) <= 11 && ![6, 8, 12].includes(houseBetween(lagna, k.signIndex)) : false;
    const arGood = ar ? ![6, 8, 12].includes(ar.d1HouseFromLagna) : false;
    const agreeCount = [li.isStrong, kStrong, arGood].filter(Boolean).length;

    const convergence: ConvergenceCheckRow['convergence'] =
      agreeCount === 3 || agreeCount === 0
        ? 'Strong Agreement'
        : agreeCount === 2
          ? 'Mixed / Complementary'
          : 'Divergent';

    return {
      domainEn,
      domainHi,
      parashariEn: `H${house} (${SIGNS[li.signIdx].name}) lord ${li.lord} in H${li.placedHouse} (${li.dignity})`,
      parashariHi: `${house}वाँ भाव (${SIGN_HI[li.signIdx]}) स्वामी ${PLANET_HI[li.lord]} भाव ${li.placedHouse} में`,
      jaiminiEn: k ? `${karakaRole}: ${k.planet} in ${k.signName} (H${houseBetween(lagna, k.signIndex)})` : `${karakaRole}: —`,
      jaiminiHi: k ? `${karakaRole}: ${PLANET_HI[k.planet]} (${SIGN_HI[k.signIndex]}, भाव ${houseBetween(lagna, k.signIndex)})` : `${karakaRole}: —`,
      arudhaEn: ar ? `${ar.label} in ${ar.d1PadaSignEn} (H${ar.d1HouseFromLagna}) · D9: ${ar.d9PadaSignEn} · D10: ${ar.d10PadaSignEn}` : '—',
      arudhaHi: ar ? `${ar.label}: ${ar.d1PadaSignHi} (भाव ${ar.d1HouseFromLagna}) · D9: ${ar.d9PadaSignHi} · D10: ${ar.d10PadaSignHi}` : '—',
      convergence,
      convergenceHi:
        convergence === 'Strong Agreement'
          ? 'मजबूत सहमति'
          : convergence === 'Mixed / Complementary'
            ? 'मिश्रित / पूरक'
            : 'भिन्न संकेत',
    };
  };

  return [
    evalDomain('Self & Public Image', 'स्वयं एवं सार्वजनिक छवि', 1, 'AK'),
    evalDomain('Wealth & Assets', 'धन एवं संचय', 2, 'AmK'),
    evalDomain('Progeny & Intellect', 'संतान एवं बुद्धि', 5, 'PK'),
    evalDomain('Marriage & Partnership', 'विवाह एवं साझेदारी', 7, 'DK'),
    evalDomain('Dharma & Fortune', 'धर्म एवं भाग्य', 9, 'PiK'),
    evalDomain('Career & Status', 'करियर एवं प्रतिष्ठा', 10, 'AmK'),
  ];
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. 120-Year Vimshottari Timeline Geometry
// ─────────────────────────────────────────────────────────────────────────────

export interface VimshottariTimelineSegment {
  lord: NineGrahaId;
  lordHi: string;
  startMs: number;
  endMs: number;
  years: number;
  leftPct: number;
  widthPct: number;
  startYear: number;
  endYear: number;
  isCurrent: boolean;
}

export function computeVimshottariTimelineSegments(
  chart: ChartData,
  nowMs: number = Date.now(),
): VimshottariTimelineSegment[] {
  const mds = chart.vimshottari;
  if (!mds || mds.length === 0) return [];
  const totalStart = mds[0].startMs;
  const totalEnd = mds[mds.length - 1].endMs;
  const span = Math.max(1, totalEnd - totalStart);

  return mds.map((md) => ({
    lord: md.lord as NineGrahaId,
    lordHi: PLANET_HI[md.lord as NineGrahaId] ?? md.lord,
    startMs: md.startMs,
    endMs: md.endMs,
    years: Number(((md.endMs - md.startMs) / (365.25 * MS_PER_DAY)).toFixed(1)),
    leftPct: ((md.startMs - totalStart) / span) * 100,
    widthPct: ((md.endMs - md.startMs) / span) * 100,
    startYear: new Date(md.startMs).getUTCFullYear(),
    endYear: new Date(md.endMs).getUTCFullYear(),
    isCurrent: nowMs >= md.startMs && nowMs < md.endMs,
  }));
}
