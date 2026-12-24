import * as Astronomy from 'astronomy-engine';
import { NAKSHATRAS, SEVEN_PLANETS, SIGNS, VARA_INFO } from '../../astro/constants';
import {
  computeAscendantAndMcTropical,
  computeAyanamsaDeg,
  computeHouses,
  getPlanetIds,
  getTropicalPosition,
  getTropicalSpeedDegPerDay,
} from '../../astro/ephemeris';
import {
  formatDateDmy,
  formatDms,
  formatLocalTimeFromUtc,
  normalizeDeg,
  resolveUtcFromBirth,
} from '../../astro/time';
import type { AyanamsaId, HouseSystem, NineGrahaId, NodeMode, PlanetId, SevenPlanetId } from '../../astro/types';

export const MEDINI_CALC_ENGINE_VERSION = 'av-medini-calc-1.0.0';
export const MEDINI_EPHEMERIS_SOURCE = 'astronomy-engine (VSOP87 / ELP2000-82 / JPL DE-compatible)';

export interface MediniCalculationProvenance {
  eventUtcIso: string;
  eventLocalDateDmy: string;
  eventLocalTimeHms: string;
  timezone: string;
  utcOffsetMinutes: number;
  latitude: number;
  longitude: number;
  ayanamsha: AyanamsaId;
  ayanamshaDeg: number;
  ayanamshaDms: string;
  zodiacConvention: 'sidereal' | 'tropical';
  ephemerisSource: string;
  calculationVersion: string;
  computedAtIso: string;
  validationStatus: 'computed_verified_math' | 'external_cross_checked' | 'approximate_historical';
}

export interface MediniPlanetaryBody {
  id: PlanetId;
  tropicalLongitude: number;
  siderealLongitude: number;
  eclipticLatitude: number;
  signIndex: number;
  signName: string;
  degreeInSign: number;
  dms: string;
  nakshatraIndex: number;
  nakshatraName: string;
  pada: number;
  speedDegPerDay: number;
  isRetrograde: boolean;
  houseNumber: number;
}

export interface MediniGrahaYuddhaEvent {
  eventId: string;
  peakUtcIso: string;
  peakLocalDateDmy: string;
  peakLocalTimeHms: string;
  planetA: SevenPlanetId;
  planetB: SevenPlanetId;
  angularSeparationDeg: number;
  signIndex: number;
  signName: string;
  nakshatraName: string;
  latADeg: number;
  latBDeg: number;
  northernPlanet: SevenPlanetId;
  classicalVictorNoteEn: string;
  classicalVictorNoteHi: string;
  provenanceNote: string;
}

export interface MediniRiseSetRecord {
  id: PlanetId;
  riseUtcIso: string | null;
  riseLocalTime: string;
  setUtcIso: string | null;
  setLocalTime: string;
}

export interface MediniSankrantiRecord {
  signIndex: number;
  signName: string;
  sankrantiNameEn: string;
  sankrantiNameHi: string;
  ingressUtcIso: string;
  ingressMs: number;
  localDateDmy: string;
  localTimeHms: string;
  weekdayLord: SevenPlanetId;
}

export interface MediniEclipseRecord {
  eclipseId: string;
  kind: 'solar_eclipse' | 'lunar_eclipse';
  eclipseClass: string;
  peakUtcIso: string;
  peakMs: number;
  localDateDmy: string;
  localTimeHms: string;
  sunSiderealLon: number;
  moonSiderealLon: number;
  signIndex: number;
  signName: string;
  nakshatraName: string;
  durationMinutes: number | null;
  locallyVisibleForCoords: boolean | null;
  localVisibilityNote: string;
}

export interface MediniPlanetaryIngressEvent {
  planet: PlanetId;
  fromSignIndex: number;
  fromSignName: string;
  toSignIndex: number;
  toSignName: string;
  ingressUtcIso: string;
  ingressMs: number;
  localDateDmy: string;
  localTimeHms: string;
  isRetrogradeEntry: boolean;
}

export interface MediniConjunctionEvent {
  conjunctionId: string;
  planetA: PlanetId;
  planetB: PlanetId;
  peakUtcIso: string;
  peakMs: number;
  localDateDmy: string;
  localTimeHms: string;
  minSeparationDeg: number;
  signIndex: number;
  signName: string;
  nakshatraName: string;
}

export interface MediniSamvatsaraInfo {
  sakaYear: number;
  vikramaYear: number;
  samvatsaraIndex: number; // 0..59
  samvatsaraNameEn: string;
  samvatsaraNameHi: string;
  rajaLord: SevenPlanetId;
  mantriLord: SevenPlanetId;
  pratipadaUtcIso: string;
  pratipadaLocalDateDmy: string;
  meshaSankrantiUtcIso: string;
  meshaSankrantiLocalDateDmy: string;
}

export interface MediniPlanetaryCycleRecord {
  cycleNameEn: string;
  cycleNameHi: string;
  periodYears: string;
  currentPhaseSummaryEn: string;
  currentPhaseSummaryHi: string;
  primaryBodySign: string;
  secondaryBodySign?: string;
  angularSeparationDeg?: number;
}

const SIXTY_SAMVATSARAS: Array<{ en: string; hi: string }> = [
  { en: 'Prabhava', hi: 'प्रभव' }, { en: 'Vibhava', hi: 'विभव' }, { en: 'Shukla', hi: 'शुक्ल' },
  { en: 'Pramodoota', hi: 'प्रमोदूत' }, { en: 'Prajothpatti', hi: 'प्रजोत्पत्ति' }, { en: 'Angirasa', hi: 'अंगिरस' },
  { en: 'Shrimukha', hi: 'श्रीमुख' }, { en: 'Bhava', hi: 'भाव' }, { en: 'Yuva', hi: 'युवा' },
  { en: 'Dhatu', hi: 'धातु' }, { en: 'Ishvara', hi: 'ईश्वर' }, { en: 'Bahudhanya', hi: 'बहुधान्य' },
  { en: 'Pramathi', hi: 'प्रमाथी' }, { en: 'Vikrama', hi: 'विक्रम' }, { en: 'Vrisha', hi: 'वृष' },
  { en: 'Chitrabhanu', hi: 'चित्रभानु' }, { en: 'Svabhanu', hi: 'स्वभानु' }, { en: 'Tarana', hi: 'तारण' },
  { en: 'Parthiva', hi: 'पार्थिव' }, { en: 'Vyaya', hi: 'व्यय' }, { en: 'Sarvajit', hi: 'सर्वजीत' },
  { en: 'Sarvadhari', hi: 'सर्वधारी' }, { en: 'Virodhi', hi: 'विरोधी' }, { en: 'Vikriti', hi: 'विकृति' },
  { en: 'Khara', hi: 'खर' }, { en: 'Nandana', hi: 'नंदन' }, { en: 'Vijaya', hi: 'विजय' },
  { en: 'Jaya', hi: 'जय' }, { en: 'Manmatha', hi: 'मन्मथ' }, { en: 'Durmukhi', hi: 'दुर्मुखी' },
  { en: 'Hevilambi', hi: 'हेविलंबी' }, { en: 'Vilambi', hi: 'विलंबी' }, { en: 'Vikari', hi: 'विकारी' },
  { en: 'Sharvari', hi: 'शार्वरी' }, { en: 'Plava', hi: 'प्लव' }, { en: 'Shubhakrit', hi: 'शुभकृत' },
  { en: 'Shobhakrit', hi: 'शोभकृत' }, { en: 'Krodhi', hi: 'क्रोधी' }, { en: 'Vishvavasu', hi: 'विश्वावसु' },
  { en: 'Parabhava', hi: 'पराभव' }, { en: 'Plavanga', hi: 'प्लवंग' }, { en: 'Kilaka', hi: 'कीलक' },
  { en: 'Saumya', hi: 'सौम्य' }, { en: 'Sadharana', hi: 'साधारण' }, { en: 'Virodhikrit', hi: 'विरोधिकृत' },
  { en: 'Paridhavi', hi: 'परिधावी' }, { en: 'Pramadicha', hi: 'प्रमादीच' }, { en: 'Ananda', hi: 'आनंद' },
  { en: 'Rakshasa', hi: 'राक्षस' }, { en: 'Nala', hi: 'नल' }, { en: 'Pingala', hi: 'पिंगल' },
  { en: 'Kalayukti', hi: 'कालयुक्ति' }, { en: 'Siddharthi', hi: 'सिद्धार्थी' }, { en: 'Raudri', hi: 'रौद्री' },
  { en: 'Durmati', hi: 'दुर्मति' }, { en: 'Dundubhi', hi: 'दुंदुभि' }, { en: 'Rudhirodgari', hi: 'रुधिरोद्गारी' },
  { en: 'Raktakshi', hi: 'रक्ताक्षी' }, { en: 'Krodhana', hi: 'क्रोधन' }, { en: 'Kshaya', hi: 'क्षय' },
];

const SANKRANTI_LABELS: Array<{ en: string; hi: string }> = [
  { en: 'Mesha Sankranti (Solar New Year)', hi: 'मेष संक्रांति (सौर नववर्ष)' },
  { en: 'Vrishabha Sankranti', hi: 'वृषभ संक्रांति' },
  { en: 'Mithuna Sankranti', hi: 'मिथुन संक्रांति' },
  { en: 'Karka Sankranti (Dakshinayana)', hi: 'कर्क संक्रांति (दक्षिणायन)' },
  { en: 'Simha Sankranti', hi: 'सिंह संक्रांति' },
  { en: 'Kanya Sankranti', hi: 'कन्या संक्रांति' },
  { en: 'Tula Sankranti', hi: 'तुला संक्रांति' },
  { en: 'Vrishchika Sankranti', hi: 'वृश्चिक संक्रांति' },
  { en: 'Dhanu Sankranti', hi: 'धनु संक्रांति' },
  { en: 'Makara Sankranti (Uttarayana)', hi: 'मकर संक्रांति (उत्तरायण)' },
  { en: 'Kumbha Sankranti', hi: 'कुंभ संक्रांति' },
  { en: 'Meena Sankranti', hi: 'मीन संक्रांति' },
];

const GRAHA_YUDDHA_BODIES: SevenPlanetId[] = ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];

function circularDistanceDeg(a: number, b: number): number {
  const diff = Math.abs(normalizeDeg(a - b));
  return diff > 180 ? 360 - diff : diff;
}

function getSiderealAndTropicalBody(
  id: PlanetId,
  utcMs: number,
  ayanamsha: AyanamsaId,
  nodeMode: NodeMode
): {
  tropicalLon: number;
  siderealLon: number;
  eclipticLat: number;
  ayanamshaDeg: number;
  speedDegPerDay: number;
} {
  const time = new Astronomy.AstroTime(new Date(utcMs));
  const ayanDeg = computeAyanamsaDeg(time, ayanamsha);
  const pos = getTropicalPosition(id, time, nodeMode, null);
  const siderealLon = ayanamsha === 'tropical' ? pos.lon : normalizeDeg(pos.lon - ayanDeg);
  const speed = getTropicalSpeedDegPerDay(id, time, nodeMode, null);
  return {
    tropicalLon: pos.lon,
    siderealLon,
    eclipticLat: pos.lat,
    ayanamshaDeg: ayanDeg,
    speedDegPerDay: speed,
  };
}

export function formatLocalIsoParts(utcMs: number, offsetMinutes: number): {
  localDateIso: string;
  localDateDmy: string;
  localTimeHms: string;
  weekdayIndex: number;
} {
  const d = new Date(utcMs + offsetMinutes * 60_000);
  const pad = (n: number) => String(n).padStart(2, '0');
  const y = d.getUTCFullYear();
  const m = pad(d.getUTCMonth() + 1);
  const day = pad(d.getUTCDate());
  const localDateIso = `${y}-${m}-${day}`;
  const localTimeHms = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
  return {
    localDateIso,
    localDateDmy: formatDateDmy(localDateIso),
    localTimeHms,
    weekdayIndex: d.getUTCDay(),
  };
}

export interface MediniMomentCalculation {
  provenance: MediniCalculationProvenance;
  ascendantSidereal: number;
  ascendantSignIndex: number;
  ascendantSignName: string;
  ascendantDms: string;
  mcSidereal: number;
  planets: MediniPlanetaryBody[];
  grahaYuddhaActive: MediniGrahaYuddhaEvent[];
}

/**
 * Pure astronomical & sidereal calculation engine for any UTC moment & global coordinates.
 * Completely independent from Personal Natal chart state.
 */
export function computeMediniSnapshot(params: {
  utcMs: number;
  latitude: number;
  longitude: number;
  timezone: string;
  utcOffsetMinutes?: number;
  ayanamsha: AyanamsaId;
  nodeMode: NodeMode;
  houseSystem?: HouseSystem;
  includeOuterPlanets?: boolean;
  validationStatus?: MediniCalculationProvenance['validationStatus'];
}): MediniMomentCalculation {
  const {
    utcMs,
    latitude,
    longitude,
    timezone,
    ayanamsha,
    nodeMode,
    houseSystem = 'whole_sign',
    includeOuterPlanets = false,
    validationStatus = 'computed_verified_math',
  } = params;

  const localProbe = new Date(utcMs);
  const resolvedOffset =
    params.utcOffsetMinutes ??
    resolveUtcFromBirth(
      localProbe.toISOString().slice(0, 10),
      localProbe.toISOString().slice(11, 19),
      timezone
    ).offsetMinutes;

  const time = new Astronomy.AstroTime(new Date(utcMs));
  const ayanDeg = computeAyanamsaDeg(time, ayanamsha);
  const ascMc = computeAscendantAndMcTropical(time, latitude, longitude);
  const ascSid = ayanamsha === 'tropical' ? ascMc.asc : normalizeDeg(ascMc.asc - ayanDeg);
  const mcSid = ayanamsha === 'tropical' ? ascMc.mc : normalizeDeg(ascMc.mc - ayanDeg);
  const ascSignIdx = Math.floor(ascSid / 30) % 12;
  const houses = computeHouses(ascSid, mcSid, houseSystem);

  const ids = getPlanetIds(includeOuterPlanets);
  const planets: MediniPlanetaryBody[] = ids.map((id) => {
    const info = getSiderealAndTropicalBody(id, utcMs, ayanamsha, nodeMode);
    const signIndex = Math.floor(info.siderealLon / 30) % 12;
    const degInSign = info.siderealLon % 30;
    const nakSpan = 360 / 27;
    const nakIdx = Math.floor(info.siderealLon / nakSpan) % 27;
    const pada = (Math.floor((info.siderealLon % nakSpan) / (nakSpan / 4)) % 4) + 1;

    let houseNumber = ((signIndex - ascSignIdx + 12) % 12) + 1;
    if (houseSystem !== 'whole_sign' && houses.length === 12) {
      houseNumber = 12;
      for (let h = 0; h < 12; h++) {
        const start = houses[h].start;
        const end = houses[(h + 1) % 12].start;
        const lon = info.siderealLon;
        const inside = start < end ? lon >= start && lon < end : lon >= start || lon < end;
        if (inside) {
          houseNumber = h + 1;
          break;
        }
      }
    }

    return {
      id,
      tropicalLongitude: info.tropicalLon,
      siderealLongitude: info.siderealLon,
      eclipticLatitude: info.eclipticLat,
      signIndex,
      signName: SIGNS[signIndex].name,
      degreeInSign: degInSign,
      dms: formatDms(degInSign),
      nakshatraIndex: nakIdx,
      nakshatraName: NAKSHATRAS[nakIdx].name,
      pada,
      speedDegPerDay: info.speedDegPerDay,
      isRetrograde: id !== 'Sun' && id !== 'Moon' && info.speedDegPerDay < 0,
      houseNumber,
    };
  });

  const localParts = formatLocalIsoParts(utcMs, resolvedOffset);

  // Classical Graha Yuddha Check (< 1 deg among 5 star-planets only)
  const grahaYuddhaActive: MediniGrahaYuddhaEvent[] = [];
  for (let i = 0; i < GRAHA_YUDDHA_BODIES.length; i++) {
    for (let j = i + 1; j < GRAHA_YUDDHA_BODIES.length; j++) {
      const a = planets.find((p) => p.id === GRAHA_YUDDHA_BODIES[i]);
      const b = planets.find((p) => p.id === GRAHA_YUDDHA_BODIES[j]);
      if (!a || !b) continue;
      const sep = circularDistanceDeg(a.siderealLongitude, b.siderealLongitude);
      if (sep <= 1.0) {
        const northern = a.eclipticLatitude >= b.eclipticLatitude ? (a.id as SevenPlanetId) : (b.id as SevenPlanetId);
        grahaYuddhaActive.push({
          eventId: `yuddha_${a.id}_${b.id}_${utcMs}`,
          peakUtcIso: new Date(utcMs).toISOString(),
          peakLocalDateDmy: localParts.localDateDmy,
          peakLocalTimeHms: localParts.localTimeHms,
          planetA: a.id as SevenPlanetId,
          planetB: b.id as SevenPlanetId,
          angularSeparationDeg: Number(sep.toFixed(4)),
          signIndex: a.signIndex,
          signName: a.signName,
          nakshatraName: a.nakshatraName,
          latADeg: Number(a.eclipticLatitude.toFixed(4)),
          latBDeg: Number(b.eclipticLatitude.toFixed(4)),
          northernPlanet: northern,
          classicalVictorNoteEn: `${northern} holds higher northern ecliptic latitude (Surya Siddhanta / Brihat Samhita Ch. 17 criterion, alongside visual brightness).`,
          classicalVictorNoteHi: `उत्तर क्रांति-विक्षेप (ecliptic latitude) के आधार पर ${northern} अधिक उत्तरी स्थिति में हैं (बृहत् संहिता अ. 17 / सूर्य सिद्धांत नियम)।`,
          provenanceNote: 'Computed from VSOP87 sidereal longitudes and ecliptic latitudes.',
        });
      }
    }
  }

  return {
    provenance: {
      eventUtcIso: new Date(utcMs).toISOString(),
      eventLocalDateDmy: localParts.localDateDmy,
      eventLocalTimeHms: localParts.localTimeHms,
      timezone,
      utcOffsetMinutes: resolvedOffset,
      latitude,
      longitude,
      ayanamsha,
      ayanamshaDeg: ayanDeg,
      ayanamshaDms: formatDms(ayanDeg),
      zodiacConvention: ayanamsha === 'tropical' ? 'tropical' : 'sidereal',
      ephemerisSource: MEDINI_EPHEMERIS_SOURCE,
      calculationVersion: MEDINI_CALC_ENGINE_VERSION,
      computedAtIso: new Date().toISOString(),
      validationStatus,
    },
    ascendantSidereal: ascSid,
    ascendantSignIndex: ascSignIdx,
    ascendantSignName: SIGNS[ascSignIdx].name,
    ascendantDms: formatDms(ascSid % 30),
    mcSidereal: mcSid,
    planets,
    grahaYuddhaActive,
  };
}

/**
 * Computes exact planetary & solar rise and set times for a given UTC date start & observer location.
 */
export function computeMediniPlanetaryRiseSet(params: {
  dateIso: string;
  latitude: number;
  longitude: number;
  timezone: string;
  utcOffsetMinutes?: number;
}): MediniRiseSetRecord[] {
  const { utcMs, offsetMinutes } = resolveUtcFromBirth(params.dateIso, '00:00:00', params.timezone, params.utcOffsetMinutes);
  const observer = new Astronomy.Observer(params.latitude, params.longitude, 0);
  const startTime = new Astronomy.AstroTime(new Date(utcMs));

  const targets: Array<{ id: PlanetId; body: Astronomy.Body }> = [
    { id: 'Sun', body: Astronomy.Body.Sun },
    { id: 'Moon', body: Astronomy.Body.Moon },
    { id: 'Mars', body: Astronomy.Body.Mars },
    { id: 'Mercury', body: Astronomy.Body.Mercury },
    { id: 'Jupiter', body: Astronomy.Body.Jupiter },
    { id: 'Venus', body: Astronomy.Body.Venus },
    { id: 'Saturn', body: Astronomy.Body.Saturn },
  ];

  return targets.map(({ id, body }) => {
    const rise = Astronomy.SearchRiseSet(body, observer, 1, startTime, 1.1);
    const set = Astronomy.SearchRiseSet(body, observer, -1, startTime, 1.1);
    const riseMs = rise ? rise.date.getTime() : null;
    const setMs = set ? set.date.getTime() : null;
    return {
      id,
      riseUtcIso: rise ? rise.date.toISOString() : null,
      riseLocalTime: riseMs !== null ? formatLocalTimeFromUtc(riseMs, offsetMinutes, false) : 'No rise in window',
      setUtcIso: set ? set.date.toISOString() : null,
      setLocalTime: setMs !== null ? formatLocalTimeFromUtc(setMs, offsetMinutes, false) : 'No set in window',
    };
  });
}

function bisectSolarIngressMs(tLow: number, tHigh: number, ayanamsa: AyanamsaId, targetSign: number): number {
  let lo = tLow;
  let hi = tHigh;
  for (let i = 0; i < 24; i++) {
    const mid = Math.floor((lo + hi) / 2);
    const s = Math.floor(getSiderealAndTropicalBody('Sun', mid, ayanamsa, 'mean').siderealLon / 30) % 12;
    if (s === targetSign) {
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return hi;
}

/**
 * Computes all 12 exact Solar Sankrantis (Mesha Sankranti through Meena Sankranti)
 * across a Gregorian calendar year using 6-hour scan + binary bisection (~1s accuracy).
 */
export function computeYearlySankrantis(params: {
  year: number;
  ayanamsha: AyanamsaId;
  offsetMinutes: number;
}): MediniSankrantiRecord[] {
  const startMs = Date.UTC(params.year, 0, 1, 0, 0, 0);
  const endMs = Date.UTC(params.year, 11, 31, 23, 59, 59);
  const stepMs = 6 * 3600_000;

  const out: MediniSankrantiRecord[] = [];
  let prevMs = startMs;
  let prevSign = Math.floor(getSiderealAndTropicalBody('Sun', prevMs, params.ayanamsha, 'mean').siderealLon / 30) % 12;

  for (let t = startMs + stepMs; t <= endMs; t += stepMs) {
    const curSign = Math.floor(getSiderealAndTropicalBody('Sun', t, params.ayanamsha, 'mean').siderealLon / 30) % 12;
    if (curSign !== prevSign) {
      const exactMs = bisectSolarIngressMs(prevMs, t, params.ayanamsha, curSign);
      const local = formatLocalIsoParts(exactMs, params.offsetMinutes);
      out.push({
        signIndex: curSign,
        signName: SIGNS[curSign].name,
        sankrantiNameEn: SANKRANTI_LABELS[curSign].en,
        sankrantiNameHi: SANKRANTI_LABELS[curSign].hi,
        ingressUtcIso: new Date(exactMs).toISOString(),
        ingressMs: exactMs,
        localDateDmy: local.localDateDmy,
        localTimeHms: local.localTimeHms,
        weekdayLord: VARA_INFO[local.weekdayIndex].lord,
      });
    }
    prevSign = curSign;
    prevMs = t;
  }
  return out;
}

/**
 * Finds the exact UTC timestamp of the first local sunrise after `afterMs`
 * using `astronomy-engine`. Falls back to +14h only in polar day/night edge cases.
 */
export function findLocalSunriseAfterMs(
  afterMs: number,
  latitude = 28.6139,
  longitude = 77.209
): number {
  try {
    const observer = new Astronomy.Observer(latitude, longitude, 0);
    const rise = Astronomy.SearchRiseSet(
      Astronomy.Body.Sun,
      observer,
      +1,
      new Astronomy.AstroTime(new Date(afterMs)),
      2
    );
    if (rise) {
      return rise.date.getTime();
    }
  } catch {
    // Polar edge case fallback below
  }
  return afterMs + 14 * 3600_000;
}

/**
 * Solves for the exact Solar Return UTC timestamp in `targetYear` where the
 * sidereal Sun returns to `targetSunSiderealLon`.
 */
export function findSolarReturnMs(
  targetSunSiderealLon: number,
  targetYear: number,
  ayanamsha: AyanamsaId,
  approxMonth = 0,
  approxDay = 1
): number {
  const target = normalizeDeg(targetSunSiderealLon);
  const signedDiff = (tMs: number) => {
    const sunLon = getSiderealAndTropicalBody('Sun', tMs, ayanamsha, 'mean').siderealLon;
    return ((sunLon - target + 540) % 360) - 180;
  };
  const centerMs = Date.UTC(targetYear, approxMonth, approxDay, 12, 0, 0);
  const dayMs = 86_400_000;
  let lo = centerMs - 15 * dayMs;
  let hi = centerMs + 15 * dayMs;
  let prevT = lo;
  let prevD = signedDiff(prevT);
  for (let t = lo + dayMs; t <= hi; t += dayMs) {
    const d = signedDiff(t);
    if (prevD <= 0 && d >= 0 && Math.abs(d - prevD) < 180) {
      lo = prevT;
      hi = t;
      break;
    }
    prevT = t;
    prevD = d;
  }
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (signedDiff(mid) < 0) lo = mid;
    else hi = mid;
  }
  return Math.round((lo + hi) / 2);
}

/**
 * Computes traditional 60-year Samvatsara & Year-Lord (Chaitra Shukla Pratipada + Mesha Sankranti)
 * for a given year, ayanamsha, and observer timezone offset.
 */
export function computeMediniSamvatsara(params: {
  year: number;
  ayanamsha: AyanamsaId;
  offsetMinutes: number;
  latitude?: number;
  longitude?: number;
}): MediniSamvatsaraInfo {
  const sankrantis = computeYearlySankrantis(params);
  const mesha = sankrantis.find((s) => s.signIndex === 0) ?? sankrantis[0];
  const meshaMs = mesha ? mesha.ingressMs : Date.UTC(params.year, 3, 14, 0, 0, 0);

  // Locate New Moon immediately preceding Mesha Sankranti (Chaitra Shukla Pratipada starts at sunrise after Amavasya)
  const meshaEndSearch = new Astronomy.AstroTime(new Date(meshaMs + 86_400_000));
  const searchStart = new Astronomy.AstroTime(new Date(meshaMs - 32 * 86_400_000));
  let nm = Astronomy.SearchMoonPhase(0, searchStart, 35);
  let lastNewMoonMs = meshaMs - 15 * 86_400_000;
  while (nm && nm.date.getTime() <= meshaEndSearch.date.getTime()) {
    lastNewMoonMs = nm.date.getTime();
    nm = Astronomy.SearchMoonPhase(0, nm.AddDays(1), 35);
  }
  // Pratipada Sunrise following Amavasya:
  const pratipadaMs = findLocalSunriseAfterMs(
    lastNewMoonMs,
    params.latitude ?? 28.6139,
    params.longitude ?? 77.209
  );

  const sakaYear = params.year - 78;
  const vikramaYear = params.year + 57;
  // Standard South-Indian Saka Prabhava alignment (Saka 1948 = 2026 CE -> index 39 Parabhava; (saka + 11) % 60 -> (1948+11)%60 = 39)
  const samvatsaraIdx = (((sakaYear + 11) % 60) + 60) % 60;
  const pratipadaLocal = formatLocalIsoParts(pratipadaMs, params.offsetMinutes);
  const rajaLord = VARA_INFO[pratipadaLocal.weekdayIndex].lord;
  const mantriLord = mesha ? mesha.weekdayLord : rajaLord;

  return {
    sakaYear,
    vikramaYear,
    samvatsaraIndex: samvatsaraIdx,
    samvatsaraNameEn: SIXTY_SAMVATSARAS[samvatsaraIdx].en,
    samvatsaraNameHi: SIXTY_SAMVATSARAS[samvatsaraIdx].hi,
    rajaLord,
    mantriLord,
    pratipadaUtcIso: new Date(pratipadaMs).toISOString(),
    pratipadaLocalDateDmy: pratipadaLocal.localDateDmy,
    meshaSankrantiUtcIso: mesha ? mesha.ingressUtcIso : new Date(meshaMs).toISOString(),
    meshaSankrantiLocalDateDmy: mesha ? mesha.localDateDmy : pratipadaLocal.localDateDmy,
  };
}

/**
 * Searches all global Solar & Lunar eclipses in a Gregorian year and evaluates local visibility
 * at the given observer coordinates using Astronomy-Engine.
 */
export function computeMediniEclipsesForYear(params: {
  year: number;
  latitude: number;
  longitude: number;
  ayanamsha: AyanamsaId;
  nodeMode: NodeMode;
  offsetMinutes: number;
}): MediniEclipseRecord[] {
  const startMs = Date.UTC(params.year, 0, 1, 0, 0, 0);
  const endMs = Date.UTC(params.year, 11, 31, 23, 59, 59);
  const observer = new Astronomy.Observer(params.latitude, params.longitude, 0);
  const eclipses: MediniEclipseRecord[] = [];

  let sol = Astronomy.SearchGlobalSolarEclipse(new Date(startMs));
  while (sol && sol.peak.date.getTime() <= endMs) {
    const peakMs = sol.peak.date.getTime();
    const sunInfo = getSiderealAndTropicalBody('Sun', peakMs, params.ayanamsha, params.nodeMode);
    const moonInfo = getSiderealAndTropicalBody('Moon', peakMs, params.ayanamsha, params.nodeMode);
    const signIndex = Math.floor(sunInfo.siderealLon / 30) % 12;
    const nakIdx = Math.floor(sunInfo.siderealLon / (360 / 27)) % 27;
    const local = formatLocalIsoParts(peakMs, params.offsetMinutes);

    let locallyVisible = false;
    let visNote = 'Outside direct local solar eclipse central/partial path.';
    try {
      const localSol = Astronomy.SearchLocalSolarEclipse(new Date(peakMs - 86_400_000), observer);
      if (localSol && Math.abs(localSol.peak.time.date.getTime() - peakMs) < 12 * 3600_000) {
        locallyVisible = localSol.obscuration > 0.001;
        visNote = locallyVisible
          ? `Visible locally (obscuration ${(localSol.obscuration * 100).toFixed(1)}%).`
          : 'Shadow misses selected coordinates.';
      }
    } catch {
      visNote = 'Local visibility check unavailable for coordinates.';
    }

    eclipses.push({
      eclipseId: `sol_${peakMs}`,
      kind: 'solar_eclipse',
      eclipseClass: String(sol.kind || 'solar'),
      peakUtcIso: sol.peak.date.toISOString(),
      peakMs,
      localDateDmy: local.localDateDmy,
      localTimeHms: local.localTimeHms,
      sunSiderealLon: sunInfo.siderealLon,
      moonSiderealLon: moonInfo.siderealLon,
      signIndex,
      signName: SIGNS[signIndex].name,
      nakshatraName: NAKSHATRAS[nakIdx].name,
      durationMinutes: null,
      locallyVisibleForCoords: locallyVisible,
      localVisibilityNote: visNote,
    });

    sol = Astronomy.NextGlobalSolarEclipse(sol.peak);
  }

  let lun = Astronomy.SearchLunarEclipse(new Date(startMs));
  while (lun && lun.peak.date.getTime() <= endMs) {
    const peakMs = lun.peak.date.getTime();
    const sunInfo = getSiderealAndTropicalBody('Sun', peakMs, params.ayanamsha, params.nodeMode);
    const moonInfo = getSiderealAndTropicalBody('Moon', peakMs, params.ayanamsha, params.nodeMode);
    const signIndex = Math.floor(moonInfo.siderealLon / 30) % 12;
    const nakIdx = Math.floor(moonInfo.siderealLon / (360 / 27)) % 27;
    const local = formatLocalIsoParts(peakMs, params.offsetMinutes);

    // Check Moon altitude above horizon at selected coordinates during peak
    let moonUp = false;
    try {
      const equ = Astronomy.Equator(Astronomy.Body.Moon, lun.peak, observer, true, true);
      const hor = Astronomy.Horizon(lun.peak, observer, equ.ra, equ.dec, 'normal');
      moonUp = hor.altitude > 0;
    } catch {
      moonUp = false;
    }

    eclipses.push({
      eclipseId: `lun_${peakMs}`,
      kind: 'lunar_eclipse',
      eclipseClass: String(lun.kind || 'lunar'),
      peakUtcIso: lun.peak.date.toISOString(),
      peakMs,
      localDateDmy: local.localDateDmy,
      localTimeHms: local.localTimeHms,
      sunSiderealLon: sunInfo.siderealLon,
      moonSiderealLon: moonInfo.siderealLon,
      signIndex,
      signName: SIGNS[signIndex].name,
      nakshatraName: NAKSHATRAS[nakIdx].name,
      durationMinutes: typeof lun.sd_total === 'number' && lun.sd_total > 0 ? Number((lun.sd_total * 2).toFixed(1)) : typeof lun.sd_partial === 'number' ? Number((lun.sd_partial * 2).toFixed(1)) : null,
      locallyVisibleForCoords: moonUp,
      localVisibilityNote: moonUp
        ? 'Moon above horizon at peak for selected coordinates.'
        : 'Moon below horizon at peak for selected coordinates.',
    });

    lun = Astronomy.NextLunarEclipse(lun.peak);
  }

  return eclipses.sort((a, b) => a.peakMs - b.peakMs);
}

/**
 * Scans major Planetary Sign Ingresses (Mars, Jupiter, Saturn, Rahu, Venus, Mercury) over a target year.
 */
export function computePlanetaryIngressesForYear(params: {
  year: number;
  ayanamsha: AyanamsaId;
  nodeMode: NodeMode;
  offsetMinutes: number;
}): MediniPlanetaryIngressEvent[] {
  const planets: PlanetId[] = ['Jupiter', 'Saturn', 'Mars', 'Venus', 'Mercury', 'Rahu'];
  const startMs = Date.UTC(params.year, 0, 1, 0, 0, 0);
  const endMs = Date.UTC(params.year, 11, 31, 23, 59, 59);
  const stepMs = 24 * 3600_000;
  const events: MediniPlanetaryIngressEvent[] = [];

  for (const pl of planets) {
    let prevMs = startMs;
    let prevInfo = getSiderealAndTropicalBody(pl, prevMs, params.ayanamsha, params.nodeMode);
    let prevSign = Math.floor(prevInfo.siderealLon / 30) % 12;

    for (let t = startMs + stepMs; t <= endMs; t += stepMs) {
      const curInfo = getSiderealAndTropicalBody(pl, t, params.ayanamsha, params.nodeMode);
      const curSign = Math.floor(curInfo.siderealLon / 30) % 12;
      if (curSign !== prevSign) {
        let lo = prevMs;
        let hi = t;
        for (let b = 0; b < 18; b++) {
          const mid = Math.floor((lo + hi) / 2);
          const s = Math.floor(getSiderealAndTropicalBody(pl, mid, params.ayanamsha, params.nodeMode).siderealLon / 30) % 12;
          if (s === curSign) hi = mid;
          else lo = mid;
        }
        const exactInfo = getSiderealAndTropicalBody(pl, hi, params.ayanamsha, params.nodeMode);
        const local = formatLocalIsoParts(hi, params.offsetMinutes);
        events.push({
          planet: pl,
          fromSignIndex: prevSign,
          fromSignName: SIGNS[prevSign].name,
          toSignIndex: curSign,
          toSignName: SIGNS[curSign].name,
          ingressUtcIso: new Date(hi).toISOString(),
          ingressMs: hi,
          localDateDmy: local.localDateDmy,
          localTimeHms: local.localTimeHms,
          isRetrogradeEntry: pl !== 'Rahu' && exactInfo.speedDegPerDay < 0,
        });
      }
      prevSign = curSign;
      prevMs = t;
    }
  }

  return events.sort((a, b) => a.ingressMs - b.ingressMs);
}

/**
 * Scans exact longitudinal conjunctions & classical 5-planet Graha Yuddha events over a year.
 */
export function computeConjunctionsAndWarsForYear(params: {
  year: number;
  ayanamsha: AyanamsaId;
  nodeMode: NodeMode;
  offsetMinutes: number;
  maxThresholdDeg?: number;
}): { conjunctions: MediniConjunctionEvent[]; wars: MediniGrahaYuddhaEvent[] } {
  const pairs: Array<[PlanetId, PlanetId]> = [
    ['Jupiter', 'Saturn'],
    ['Mars', 'Saturn'],
    ['Mars', 'Jupiter'],
    ['Mars', 'Rahu'],
    ['Saturn', 'Rahu'],
    ['Venus', 'Jupiter'],
    ['Venus', 'Saturn'],
    ['Mercury', 'Venus'],
    ['Mercury', 'Mars'],
  ];

  const threshold = params.maxThresholdDeg ?? 2.0;
  const startMs = Date.UTC(params.year, 0, 1, 0, 0, 0);
  const endMs = Date.UTC(params.year, 11, 31, 23, 59, 59);
  const stepMs = 12 * 3600_000;

  const conjunctions: MediniConjunctionEvent[] = [];
  const wars: MediniGrahaYuddhaEvent[] = [];

  for (const [pA, pB] of pairs) {
    let bestLocalSep = 999;
    let bestLocalMs = 0;

    for (let t = startMs; t <= endMs + stepMs; t += stepMs) {
      const inBounds = t <= endMs;
      const posA = inBounds ? getSiderealAndTropicalBody(pA, t, params.ayanamsha, params.nodeMode) : null;
      const posB = inBounds ? getSiderealAndTropicalBody(pB, t, params.ayanamsha, params.nodeMode) : null;
      const sep = posA && posB ? circularDistanceDeg(posA.siderealLon, posB.siderealLon) : 999;

      if (inBounds && sep <= threshold) {
        if (sep < bestLocalSep) {
          bestLocalSep = sep;
          bestLocalMs = t;
        }
      } else if (bestLocalSep <= threshold) {
        // Refine local minimum inside [bestLocalMs - step, bestLocalMs + step]
        let fineBestSep = bestLocalSep;
        let fineBestMs = bestLocalMs;
        for (let ft = bestLocalMs - stepMs; ft <= bestLocalMs + stepMs; ft += 3600_000) {
          const fa = getSiderealAndTropicalBody(pA, ft, params.ayanamsha, params.nodeMode);
          const fb = getSiderealAndTropicalBody(pB, ft, params.ayanamsha, params.nodeMode);
          const fsep = circularDistanceDeg(fa.siderealLon, fb.siderealLon);
          if (fsep < fineBestSep) {
            fineBestSep = fsep;
            fineBestMs = ft;
          }
        }

        const fa = getSiderealAndTropicalBody(pA, fineBestMs, params.ayanamsha, params.nodeMode);
        const fb = getSiderealAndTropicalBody(pB, fineBestMs, params.ayanamsha, params.nodeMode);
        const signIndex = Math.floor(fa.siderealLon / 30) % 12;
        const nakIdx = Math.floor(fa.siderealLon / (360 / 27)) % 27;
        const local = formatLocalIsoParts(fineBestMs, params.offsetMinutes);

        conjunctions.push({
          conjunctionId: `conj_${pA}_${pB}_${fineBestMs}`,
          planetA: pA,
          planetB: pB,
          peakUtcIso: new Date(fineBestMs).toISOString(),
          peakMs: fineBestMs,
          localDateDmy: local.localDateDmy,
          localTimeHms: local.localTimeHms,
          minSeparationDeg: Number(fineBestSep.toFixed(3)),
          signIndex,
          signName: SIGNS[signIndex].name,
          nakshatraName: NAKSHATRAS[nakIdx].name,
        });

        if (
          fineBestSep <= 1.0 &&
          GRAHA_YUDDHA_BODIES.includes(pA as SevenPlanetId) &&
          GRAHA_YUDDHA_BODIES.includes(pB as SevenPlanetId)
        ) {
          const northern = fa.eclipticLat >= fb.eclipticLat ? (pA as SevenPlanetId) : (pB as SevenPlanetId);
          wars.push({
            eventId: `war_${pA}_${pB}_${fineBestMs}`,
            peakUtcIso: new Date(fineBestMs).toISOString(),
            peakLocalDateDmy: local.localDateDmy,
            peakLocalTimeHms: local.localTimeHms,
            planetA: pA as SevenPlanetId,
            planetB: pB as SevenPlanetId,
            angularSeparationDeg: Number(fineBestSep.toFixed(3)),
            signIndex,
            signName: SIGNS[signIndex].name,
            nakshatraName: NAKSHATRAS[nakIdx].name,
            latADeg: Number(fa.eclipticLat.toFixed(4)),
            latBDeg: Number(fb.eclipticLat.toFixed(4)),
            northernPlanet: northern,
            classicalVictorNoteEn: `${northern} is farther north in ecliptic latitude during close conjunction.`,
            classicalVictorNoteHi: `उत्तर क्रांति-विक्षेप के आधार पर ${northern} उत्तरी स्थिति में हैं।`,
            provenanceNote: 'Astronomical fact: VSOP87 conjunction <1.0 deg.',
          });
        }

        bestLocalSep = 999;
        bestLocalMs = 0;
      }
    }
  }

  return {
    conjunctions: conjunctions.sort((a, b) => a.peakMs - b.peakMs),
    wars: wars.sort((a, b) => a.peakUtcIso.localeCompare(b.peakUtcIso)),
  };
}

/**
 * Summarizes Jupiter (~11.86 yr), Saturn (~29.46 yr), and Jupiter-Saturn (20 yr) mundane cycles.
 */
export function computeMediniPlanetaryCycles(params: {
  utcMs: number;
  ayanamsha: AyanamsaId;
  nodeMode: NodeMode;
}): MediniPlanetaryCycleRecord[] {
  const jup = getSiderealAndTropicalBody('Jupiter', params.utcMs, params.ayanamsha, params.nodeMode);
  const sat = getSiderealAndTropicalBody('Saturn', params.utcMs, params.ayanamsha, params.nodeMode);
  const jupSign = Math.floor(jup.siderealLon / 30) % 12;
  const satSign = Math.floor(sat.siderealLon / 30) % 12;
  const jupNak = NAKSHATRAS[Math.floor(jup.siderealLon / (360 / 27)) % 27].name;
  const satNak = NAKSHATRAS[Math.floor(sat.siderealLon / (360 / 27)) % 27].name;
  const jsSep = circularDistanceDeg(jup.siderealLon, sat.siderealLon);

  return [
    {
      cycleNameEn: 'Brihaspati (Jupiter) 12-Year Sidereal Cycle',
      cycleNameHi: 'बृहस्पति 12-वर्षीय राशि चक्र',
      periodYears: '~11.86 Years',
      currentPhaseSummaryEn: `Jupiter in ${SIGNS[jupSign].name} (${(jup.siderealLon % 30).toFixed(2)}° · Nakshatra ${jupNak})${jup.speedDegPerDay < 0 ? ' [Retrograde]' : ' [Direct]'}.`,
      currentPhaseSummaryHi: `गुरु ${SIGNS[jupSign].name} राशि (${(jup.siderealLon % 30).toFixed(2)}° · नक्षत्र ${jupNak}) में${jup.speedDegPerDay < 0 ? ' [वक्री]' : ' [मार्गी]'}।`,
      primaryBodySign: SIGNS[jupSign].name,
    },
    {
      cycleNameEn: 'Shanaishchara (Saturn) 29.5-Year Sidereal Cycle',
      cycleNameHi: 'शनि 29.5-वर्षीय राशि चक्र',
      periodYears: '~29.46 Years',
      currentPhaseSummaryEn: `Saturn in ${SIGNS[satSign].name} (${(sat.siderealLon % 30).toFixed(2)}° · Nakshatra ${satNak})${sat.speedDegPerDay < 0 ? ' [Retrograde]' : ' [Direct]'}.`,
      currentPhaseSummaryHi: `शनि ${SIGNS[satSign].name} राशि (${(sat.siderealLon % 30).toFixed(2)}° · नक्षत्र ${satNak}) में${sat.speedDegPerDay < 0 ? ' [वक्री]' : ' [मार्गी]'}।`,
      primaryBodySign: SIGNS[satSign].name,
    },
    {
      cycleNameEn: 'Guru–Shani Synodic Mutation Cycle',
      cycleNameHi: 'गुरु–शनि 20-वर्षीय युति चक्र',
      periodYears: '~19.86 Years',
      currentPhaseSummaryEn: `Current angular separation: ${jsSep.toFixed(2)}° (${SIGNS[jupSign].name} vs ${SIGNS[satSign].name}).`,
      currentPhaseSummaryHi: `वर्तमान कोणीय अंतर: ${jsSep.toFixed(2)}° (${SIGNS[jupSign].name} बनाम ${SIGNS[satSign].name})।`,
      primaryBodySign: SIGNS[jupSign].name,
      secondaryBodySign: SIGNS[satSign].name,
      angularSeparationDeg: Number(jsSep.toFixed(2)),
    },
  ];
}
