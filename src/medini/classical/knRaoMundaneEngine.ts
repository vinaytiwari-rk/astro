import type { AyanamsaId, NodeMode } from '../../astro/types';
import {
  computeMediniSnapshot,
  type MediniMomentCalculation,
  type MediniPlanetaryBody,
} from '../astronomy/mediniCalculationEngine';

export interface CondensedDashaPeriod {
  lord: string;
  lordHi: string;
  vimshottariYears: number;
  durationDays: number;
  startIso: string;
  endIso: string;
}

export interface SanghattaChakraLink {
  planetA: string;
  planetB: string;
  signA: number;
  signB: number;
  signAName: string;
  signBName: string;
  linkType: 'conjunction' | 'parashara_opposition' | 'sanghatta_chakra_axis';
  severity: 'high' | 'moderate';
  noteEn: string;
  noteHi: string;
}

export interface SolarCycleContext {
  cycleNumber: number;
  cycleStartYear: number;
  cycleEndYear: number;
  isJunctionWindow: boolean;
  noteEn: string;
  noteHi: string;
}

export interface NewMoonDiwaliReport {
  year: number;
  amavasyaUtcIso: string;
  snapshot: MediniMomentCalculation;
  saturnMarsDegreeDiff: number;
  saturnMarsSameDegreeAlert: boolean;
  saturnMarsRelationEn: string;
  saturnMarsRelationHi: string;
  dusthanaPlanetCount: number;
  outlookEn: string;
  outlookHi: string;
  condensedDasha: CondensedDashaPeriod[];
  sanghattaLinks: SanghattaChakraLink[];
  solarCycle: SolarCycleContext;
}

const SIGN_NAMES_EN = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
];

const VIMSHOTTARI_ORDER: ReadonlyArray<{ lord: string; lordHi: string; years: number }> = [
  { lord: 'Ketu', lordHi: 'केतु', years: 7 },
  { lord: 'Venus', lordHi: 'शुक्र', years: 20 },
  { lord: 'Sun', lordHi: 'सूर्य', years: 6 },
  { lord: 'Moon', lordHi: 'चंद्र', years: 10 },
  { lord: 'Mars', lordHi: 'मंगल', years: 7 },
  { lord: 'Rahu', lordHi: 'राहु', years: 18 },
  { lord: 'Jupiter', lordHi: 'गुरु', years: 16 },
  { lord: 'Saturn', lordHi: 'शनि', years: 19 },
  { lord: 'Mercury', lordHi: 'बुध', years: 17 },
];

const SOLAR_CYCLES: ReadonlyArray<{ num: number; start: number; end: number }> = [
  { num: 22, start: 1986, end: 1996 },
  { num: 23, start: 1996, end: 2008 },
  { num: 24, start: 2008, end: 2019 },
  { num: 25, start: 2019, end: 2030 },
  { num: 26, start: 2030, end: 2041 },
];

function wrap180(diff: number): number {
  return ((diff + 180) % 360 + 360) % 360 - 180;
}

function getSunMoonDiff(utcMs: number, ayanamsha: AyanamsaId, nodeMode: NodeMode): number {
  const snap = computeMediniSnapshot({
    utcMs,
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
    utcOffsetMinutes: 330,
    ayanamsha,
    nodeMode,
  });
  const sun = snap.planets.find((p) => p.id === 'Sun');
  const moon = snap.planets.find((p) => p.id === 'Moon');
  if (!sun || !moon) return 180;
  return wrap180(moon.siderealLongitude - sun.siderealLongitude);
}

/**
 * Finds Kartik Amavasya (Diwali New Moon) UTC timestamp for a given year
 * by scanning Oct 10 - Nov 25 where Sun is in Libra (sign 6) or early Scorpio.
 */
export function findDiwaliNewMoonUtc(
  year: number,
  ayanamsha: AyanamsaId = 'lahiri',
  nodeMode: NodeMode = 'mean'
): string {
  const startMs = Date.UTC(year, 9, 10, 0, 0, 0);
  const endMs = Date.UTC(year, 10, 26, 0, 0, 0);
  const stepMs = 12 * 3600 * 1000;

  let prevMs = startMs;
  let prevDiff = getSunMoonDiff(prevMs, ayanamsha, nodeMode);
  const candidates: number[] = [];

  for (let ms = startMs + stepMs; ms <= endMs; ms += stepMs) {
    const diff = getSunMoonDiff(ms, ayanamsha, nodeMode);
    if (prevDiff < 0 && diff >= 0 && Math.abs(diff - prevDiff) < 90) {
      let lo = prevMs;
      let hi = ms;
      for (let i = 0; i < 16; i += 1) {
        const mid = Math.floor((lo + hi) / 2);
        const midDiff = getSunMoonDiff(mid, ayanamsha, nodeMode);
        if (midDiff < 0) lo = mid;
        else hi = mid;
      }
      candidates.push(Math.floor((lo + hi) / 2));
    }
    prevMs = ms;
    prevDiff = diff;
  }

  if (candidates.length === 0) {
    return new Date(Date.UTC(year, 10, 1, 6, 0, 0)).toISOString();
  }
  let bestMs = candidates[0];
  let bestDist = Infinity;
  for (const cMs of candidates) {
    const snap = computeMediniSnapshot({
      utcMs: cMs,
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      utcOffsetMinutes: 330,
      ayanamsha,
      nodeMode,
    });
    const sunLon = snap.planets.find((p) => p.id === 'Sun')?.siderealLongitude ?? 195;
    const dist = Math.abs(wrap180(sunLon - 195));
    if (dist < bestDist) {
      bestDist = dist;
      bestMs = cMs;
    }
  }
  return new Date(bestMs).toISOString();
}

/**
 * Computes 1-year Condensed Vimshottari Dasha (365.25 days) from Moon's longitude
 * at the annual mundane chart epoch (Diwali New Moon or Chaitra Shukla Pratipada).
 */
export function computeCondensedAnnualVimshottari(
  chartUtcIso: string,
  moonSiderealLonDeg: number
): CondensedDashaPeriod[] {
  const nakSpan = 360 / 27;
  const normLon = ((moonSiderealLonDeg % 360) + 360) % 360;
  const nakIdx = Math.floor(normLon / nakSpan);
  const posInNak = normLon - nakIdx * nakSpan;
  const remainingFraction = Math.max(0, 1 - posInNak / nakSpan);

  const startIdx = nakIdx % 9;
  const scaleDaysPerYear = 365.25 / 120;
  const baseMs = Date.parse(chartUtcIso);
  let cursorMs = Number.isFinite(baseMs) ? baseMs : Date.now();
  const periods: CondensedDashaPeriod[] = [];

  for (let i = 0; i < 9; i += 1) {
    const entry = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
    const effYears = i === 0 ? entry.years * remainingFraction : entry.years;
    const durationDays = Number((effYears * scaleDaysPerYear).toFixed(1));
    const nextMs = cursorMs + durationDays * 86400 * 1000;
    periods.push({
      lord: entry.lord,
      lordHi: entry.lordHi,
      vimshottariYears: entry.years,
      durationDays,
      startIso: new Date(cursorMs).toISOString().slice(0, 10),
      endIso: new Date(nextMs).toISOString().slice(0, 10),
    });
    cursorMs = nextMs;
  }

  return periods;
}

/**
 * Sanghatta Rashi Chakra (Shri K.N. Rao / Shiva-prokta Chakra):
 * Evaluates Parashara 1/7 aspects and Sanghatta Rashi Chakra cross-sign pairs
 * (signA + signB === 11 in 0-indexed signs) among Saturn, Mars, Rahu, Ketu, and Jupiter.
 */
export function computeSanghattaRashiChakra(
  planets: ReadonlyArray<Pick<MediniPlanetaryBody, 'id' | 'signIndex'>>
): SanghattaChakraLink[] {
  const focusIds = ['Saturn', 'Mars', 'Rahu', 'Ketu', 'Jupiter'];
  const focus = planets.filter((p) => focusIds.includes(p.id));
  const links: SanghattaChakraLink[] = [];

  for (let i = 0; i < focus.length; i += 1) {
    for (let j = i + 1; j < focus.length; j += 1) {
      const a = focus[i];
      const b = focus[j];
      if ((a.id === 'Rahu' && b.id === 'Ketu') || (a.id === 'Ketu' && b.id === 'Rahu')) continue;

      const sA = a.signIndex;
      const sB = b.signIndex;
      const isConjunct = sA === sB;
      const isOpp = (sA + 6) % 12 === sB;
      const isSanghattaAxis = (sA + sB) % 12 === 11;

      if (!isConjunct && !isOpp && !isSanghattaAxis) continue;

      const isMaleficPair =
        ['Saturn', 'Mars', 'Rahu', 'Ketu'].includes(a.id) &&
        ['Saturn', 'Mars', 'Rahu', 'Ketu'].includes(b.id);
      const isJupKetu = (a.id === 'Jupiter' && b.id === 'Ketu') || (a.id === 'Ketu' && b.id === 'Jupiter');

      if (!isMaleficPair && !isJupKetu) continue;

      const linkType: SanghattaChakraLink['linkType'] = isConjunct
        ? 'conjunction'
        : isOpp
          ? 'parashara_opposition'
          : 'sanghatta_chakra_axis';

      const severity: 'high' | 'moderate' =
        (a.id === 'Saturn' && b.id === 'Mars') ||
        (a.id === 'Mars' && b.id === 'Saturn') ||
        isConjunct ||
        isOpp
          ? 'high'
          : 'moderate';

      const noteEn = isJupKetu
        ? `${a.id}–${b.id} in ${linkType.replace(/_/g, ' ')}: BVB biological/public-health sensitivity & ideological churn.`
        : `${a.id}–${b.id} in ${linkType.replace(/_/g, ' ')} (${SIGN_NAMES_EN[sA]}–${SIGN_NAMES_EN[sB]}): heightened geopolitical, border, or weather tension.`;
      const noteHi = isJupKetu
        ? `${a.id}–${b.id} (${linkType === 'conjunction' ? 'युति' : 'चक्र संबंध'}): BVB सूत्रानुसार जन-स्वास्थ्य/संक्रमण संवेदनशीलता व वैचारिक मंथन।`
        : `${a.id}–${b.id} (${SIGN_NAMES_EN[sA]}–${SIGN_NAMES_EN[sB]}): सीमा तनाव, सैन्य सक्रियता या तीव्र मौसमी उथल-पुथल का संकेत।`;

      links.push({
        planetA: a.id,
        planetB: b.id,
        signA: sA,
        signB: sB,
        signAName: SIGN_NAMES_EN[sA],
        signBName: SIGN_NAMES_EN[sB],
        linkType,
        severity,
        noteEn,
        noteHi,
      });
    }
  }

  return links;
}

export function computeSolarCycleContext(year: number): SolarCycleContext {
  let found = SOLAR_CYCLES.find((c) => year >= c.start && year < c.end);
  if (!found && year >= 2041) {
    const offset = Math.floor((year - 2030) / 11);
    const start = 2030 + offset * 11;
    found = { num: 26 + offset, start, end: start + 11 };
  }
  if (found) {
    const nearStart = Math.abs(year - found.start) <= 1;
    const nearEnd = Math.abs(found.end - year) <= 1;
    const isJunctionWindow = nearStart || nearEnd;
    return {
      cycleNumber: found.num,
      cycleStartYear: found.start,
      cycleEndYear: found.end,
      isJunctionWindow,
      noteEn: isJunctionWindow
        ? `Solar Cycle ${found.num} (${found.start}–${found.end}) is in a transition junction window (±1 yr), historically linked with macro regime shifts.`
        : `Mid-phase of 11-year Solar Cycle ${found.num} (${found.start}–${found.end}).`,
      noteHi: isJunctionWindow
        ? `11-वर्षीय सौर चक्र ${found.num} (${found.start}–${found.end}) संधि काल (±1 वर्ष) में है — ऐतिहासिक रूप से बड़े वैश्विक व आर्थिक मोड़ का समय।`
        : `11-वर्षीय सौर चक्र ${found.num} (${found.start}–${found.end}) का मध्य चरण सक्रिय है।`,
    };
  }
  const estNum = Math.round(25 + (year - 2019) / 11);
  return {
    cycleNumber: estNum,
    cycleStartYear: year - 5,
    cycleEndYear: year + 6,
    isJunctionWindow: false,
    noteEn: `Estimated Solar Cycle ${estNum} window.`,
    noteHi: `अनुमानित सौर चक्र ${estNum} अवधि।`,
  };
}

export function computeNewMoonDiwaliReport(params: {
  year: number;
  ayanamsha?: AyanamsaId;
  nodeMode?: NodeMode;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  offsetMinutes?: number;
}): NewMoonDiwaliReport {
  const ayanamsha: AyanamsaId = params.ayanamsha || 'lahiri';
  const nodeMode: NodeMode = params.nodeMode || 'mean';
  const amavasyaUtcIso = findDiwaliNewMoonUtc(params.year, ayanamsha, nodeMode);
  const snapshot = computeMediniSnapshot({
    utcMs: Date.parse(amavasyaUtcIso),
    latitude: params.latitude ?? 28.6139,
    longitude: params.longitude ?? 77.209,
    timezone: params.timezone ?? 'Asia/Kolkata',
    utcOffsetMinutes: params.offsetMinutes ?? 330,
    ayanamsha,
    nodeMode,
  });

  const saturn = snapshot.planets.find((p) => p.id === 'Saturn');
  const mars = snapshot.planets.find((p) => p.id === 'Mars');
  const moon = snapshot.planets.find((p) => p.id === 'Moon');

  const satDegInSign = saturn ? saturn.degreeInSign : 0;
  const marDegInSign = mars ? mars.degreeInSign : 15;
  const saturnMarsDegreeDiff = Number(Math.abs(satDegInSign - marDegInSign).toFixed(2));
  const houseDiff = saturn && mars ? ((mars.signIndex - saturn.signIndex + 12) % 12) : -1;
  const saturnMarsMutuallyRelated =
    houseDiff === 0 || houseDiff === 6 || houseDiff === 3 || houseDiff === 9 || houseDiff === 2 || houseDiff === 7;
  const saturnMarsSameDegreeAlert = saturnMarsMutuallyRelated && saturnMarsDegreeDiff <= 3;

  const saturnMarsRelationEn = saturnMarsSameDegreeAlert
    ? `ALERT: Saturn (${SIGN_NAMES_EN[saturn?.signIndex ?? 0]} ${satDegInSign.toFixed(1)}°) & Mars (${SIGN_NAMES_EN[mars?.signIndex ?? 0]} ${marDegInSign.toFixed(1)}°) are in close degree orb (Δ${saturnMarsDegreeDiff}°) — high volatility in trade, weather & geopolitics.`
    : `Saturn in ${SIGN_NAMES_EN[saturn?.signIndex ?? 0]} (${satDegInSign.toFixed(1)}°) and Mars in ${SIGN_NAMES_EN[mars?.signIndex ?? 0]} (${marDegInSign.toFixed(1)}°), degree gap ${saturnMarsDegreeDiff}°.`;

  const saturnMarsRelationHi = saturnMarsSameDegreeAlert
    ? `चेतावनी: शनि (${SIGN_NAMES_EN[saturn?.signIndex ?? 0]} ${satDegInSign.toFixed(1)}°) व मंगल (${SIGN_NAMES_EN[mars?.signIndex ?? 0]} ${marDegInSign.toFixed(1)}°) अत्यंत निकट अंश (Δ${saturnMarsDegreeDiff}°) में हैं — व्यापार, मौसम व भू-राजनीति में तीव्र उतार-चढ़ाव संभव।`
    : `शनि ${SIGN_NAMES_EN[saturn?.signIndex ?? 0]} (${satDegInSign.toFixed(1)}°) व मंगल ${SIGN_NAMES_EN[mars?.signIndex ?? 0]} (${marDegInSign.toFixed(1)}°) में, अंशात्मक अंतर ${saturnMarsDegreeDiff}° है।`;

  const dusthanaPlanetCount = snapshot.planets.filter((p) => {
    const house = ((p.signIndex - snapshot.ascendantSignIndex + 12) % 12) + 1;
    return house === 6 || house === 8 || house === 12;
  }).length;

  const outlookEn = dusthanaPlanetCount >= 4 || saturnMarsSameDegreeAlert
    ? `Elevated caution for the Diwali-to-Diwali commercial year (${dusthanaPlanetCount} planets in 6/8/12 houses): monitor commodity inflation, weather extremes, and border/trade friction.`
    : `Balanced Diwali-to-Diwali trade & economic outlook (${dusthanaPlanetCount} planets in 6/8/12 houses) with steady capital flow.`;

  const outlookHi = dusthanaPlanetCount >= 4 || saturnMarsSameDegreeAlert
    ? `दीपावली से दीपावली वार्षिक व्यापार व अर्थव्यवस्था में सावधानी अपेक्षित (${dusthanaPlanetCount} ग्रह 6/8/12 भाव में): महंगाई, मौसम की चरम घटनाओं व व्यापारिक उतार-चढ़ाव पर नज़र रखें।`
    : `दीपावली से दीपावली वार्षिक व्यापार व आर्थिक परिदृश्य अपेक्षाकृत संतुलित (${dusthanaPlanetCount} ग्रह 6/8/12 भाव में)।`;

  const condensedDasha = computeCondensedAnnualVimshottari(amavasyaUtcIso, moon?.siderealLongitude ?? 195);
  const sanghattaLinks = computeSanghattaRashiChakra(snapshot.planets);
  const solarCycle = computeSolarCycleContext(params.year);

  return {
    year: params.year,
    amavasyaUtcIso,
    snapshot,
    saturnMarsDegreeDiff,
    saturnMarsSameDegreeAlert,
    saturnMarsRelationEn,
    saturnMarsRelationHi,
    dusthanaPlanetCount,
    outlookEn,
    outlookHi,
    condensedDasha,
    sanghattaLinks,
    solarCycle,
  };
}
