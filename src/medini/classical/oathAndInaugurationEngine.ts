import {
  DEBILITATION_SIGN,
  EXALTATION_SIGN,
  NAKSHATRAS,
  SIGNS,
  VIMSHOTTARI_ORDER,
  VIMSHOTTARI_YEARS,
} from '../../astro/constants';
import { getDivisionalSignIndex } from '../../astro/vargas';
import type { AyanamsaId, NineGrahaId, NodeMode, SevenPlanetId } from '../../astro/types';
import {
  computeMediniSnapshot,
  computeYearlySankrantis,
  type MediniMomentCalculation,
} from '../astronomy/mediniCalculationEngine';
import {
  evaluateMundaneChartDiagnostics,
  type MundaneChartDiagnosticsReport,
} from './mundaneChartDiagnostics';

export interface OathPresetRecord {
  id: string;
  countryId: string;
  roleTitleEn: string;
  roleTitleHi: string;
  eventDateIso: string;
  localTimeHms: string;
  utcOffsetMinutes: number;
  timezone: string;
  latitude: number;
  longitude: number;
  locationName: string;
  sourceReliability: 'official_gazette_recorded' | 'ceremonial_standard' | 'estimated';
  notesEn: string;
}

export const OATH_INAUGURATION_PRESETS: ReadonlyArray<OathPresetRecord> = [
  {
    id: 'in-pm-oath-2024',
    countryId: 'IN',
    roleTitleEn: 'India Union Cabinet & PM Swearing-In (2024)',
    roleTitleHi: 'भारत प्रधानमंत्री व मंत्रिमंडल शपथ ग्रहण (2024)',
    eventDateIso: '2024-06-09',
    localTimeHms: '19:23:00',
    utcOffsetMinutes: 330,
    timezone: 'Asia/Kolkata',
    latitude: 28.6139,
    longitude: 77.209,
    locationName: 'Rashtrapati Bhavan, New Delhi',
    sourceReliability: 'official_gazette_recorded',
    notesEn: 'Prime Minister swearing-in start (19:23 IST, Godhuli Bela).',
  },
  {
    id: 'in-up-yogi-2022',
    countryId: 'IN',
    roleTitleEn: 'Uttar Pradesh CM Yogi Adityanath Oath (2022)',
    roleTitleHi: 'उत्तर प्रदेश मुख्यमंत्री योगी आदित्यनाथ शपथ (2022)',
    eventDateIso: '2022-03-25',
    localTimeHms: '16:21:00',
    utcOffsetMinutes: 330,
    timezone: 'Asia/Kolkata',
    latitude: 26.8467,
    longitude: 80.9462,
    locationName: 'Ekana Stadium, Lucknow',
    sourceReliability: 'official_gazette_recorded',
    notesEn: 'Recorded second-term oath timestamp (16:21 IST).',
  },
  {
    id: 'in-rss-1925',
    countryId: 'IN',
    roleTitleEn: 'Rashtriya Swayamsevak Sangh (RSS) Founding (1925)',
    roleTitleHi: 'राष्ट्रीय स्वयंसेवक संघ (RSS) स्थापना (1925)',
    eventDateIso: '1925-09-27',
    localTimeHms: '10:10:00',
    utcOffsetMinutes: 330,
    timezone: 'Asia/Kolkata',
    latitude: 21.1458,
    longitude: 79.0882,
    locationName: 'Nagpur, Maharashtra',
    sourceReliability: 'ceremonial_standard',
    notesEn: 'Vijayadashami 1925 Nagpur founding benchmark (10:10 IST).',
  },
  {
    id: 'in-parliament-2023',
    countryId: 'IN',
    roleTitleEn: 'New Parliament House (Sansad Bhavan) Inauguration (2023)',
    roleTitleHi: 'नया संसद भवन उद्घाटन (2023)',
    eventDateIso: '2023-05-28',
    localTimeHms: '12:00:00',
    utcOffsetMinutes: 330,
    timezone: 'Asia/Kolkata',
    latitude: 28.61722,
    longitude: 77.21,
    locationName: '118 Rafi Marg, Central Vista, New Delhi',
    sourceReliability: 'official_gazette_recorded',
    notesEn: 'Abhijit Muhurta inauguration (28.61722°N, 77.21000°E, Sunday Shukla Ashtami).',
  },
  {
    id: 'in-pm-oath-2019',
    countryId: 'IN',
    roleTitleEn: 'India Union Cabinet & PM Swearing-In (2019)',
    roleTitleHi: 'भारत प्रधानमंत्री व मंत्रिमंडल शपथ ग्रहण (2019)',
    eventDateIso: '2019-05-30',
    localTimeHms: '19:00:00',
    utcOffsetMinutes: 330,
    timezone: 'Asia/Kolkata',
    latitude: 28.6139,
    longitude: 77.209,
    locationName: 'Rashtrapati Bhavan, New Delhi',
    sourceReliability: 'official_gazette_recorded',
    notesEn: 'Official 19:00 IST swearing-in ceremony record.',
  },
  {
    id: 'in-republic-1950',
    countryId: 'IN',
    roleTitleEn: 'India Constitution & Republic Inauguration (1950)',
    roleTitleHi: 'भारतीय संविधान व गणतंत्र स्थापना (1950)',
    eventDateIso: '1950-01-26',
    localTimeHms: '10:18:00',
    utcOffsetMinutes: 330,
    timezone: 'Asia/Kolkata',
    latitude: 28.6139,
    longitude: 77.209,
    locationName: 'Durbar Hall, Government House, New Delhi',
    sourceReliability: 'official_gazette_recorded',
    notesEn: 'First President proclamation & Republic of India constitutional commencement.',
  },
  {
    id: 'in-rbi-1935',
    countryId: 'IN',
    roleTitleEn: 'Reserve Bank of India Institutional Founding (1935)',
    roleTitleHi: 'भारतीय रिज़र्व बैंक स्थापना (1935)',
    eventDateIso: '1935-04-01',
    localTimeHms: '10:00:00',
    utcOffsetMinutes: 330,
    timezone: 'Asia/Kolkata',
    latitude: 22.5726,
    longitude: 88.3639,
    locationName: 'Calcutta (Initial RBI HQ)',
    sourceReliability: 'estimated',
    notesEn: 'RBI commenced operations April 1, 1935 under the RBI Act 1934 (morning business opening benchmark).',
  },
  {
    id: 'us-inauguration-2025',
    countryId: 'US',
    roleTitleEn: 'US Constitutional Presidential Inauguration (2025)',
    roleTitleHi: 'अमेरिकी राष्ट्रपति संवैधानिक शपथ (2025)',
    eventDateIso: '2025-01-20',
    localTimeHms: '12:00:00',
    utcOffsetMinutes: -300,
    timezone: 'America/New_York',
    latitude: 38.8899,
    longitude: -77.0091,
    locationName: 'US Capitol, Washington D.C.',
    sourceReliability: 'ceremonial_standard',
    notesEn: '20th Amendment constitutional term start at 12:00 EST.',
  },
];

const OATH_OVERRIDES_KEY = 'av_medini_oath_presets_v1';
const OATH_DELETED_KEY = 'av_medini_oath_deleted_v1';

function safeGetOathJson<T>(key: string, fallback: T): T {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeSetOathJson(key: string, value: unknown): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

export function loadAllOathPresets(): OathPresetRecord[] {
  const overrides = safeGetOathJson<OathPresetRecord[]>(OATH_OVERRIDES_KEY, []);
  const deleted = new Set(safeGetOathJson<string[]>(OATH_DELETED_KEY, []));
  const byId = new Map<string, OathPresetRecord>();
  for (const p of OATH_INAUGURATION_PRESETS) {
    if (!deleted.has(p.id)) byId.set(p.id, p);
  }
  for (const ov of overrides) {
    if (!deleted.has(ov.id)) byId.set(ov.id, ov);
  }
  return Array.from(byId.values());
}

export function upsertOathPreset(preset: OathPresetRecord): OathPresetRecord[] {
  const overrides = safeGetOathJson<OathPresetRecord[]>(OATH_OVERRIDES_KEY, []);
  const deleted = safeGetOathJson<string[]>(OATH_DELETED_KEY, []).filter((id) => id !== preset.id);
  const next = [preset, ...overrides.filter((p) => p.id !== preset.id)];
  safeSetOathJson(OATH_OVERRIDES_KEY, next);
  safeSetOathJson(OATH_DELETED_KEY, deleted);
  return loadAllOathPresets();
}

export function deleteOathPreset(presetId: string): OathPresetRecord[] {
  const overrides = safeGetOathJson<OathPresetRecord[]>(OATH_OVERRIDES_KEY, []).filter(
    (p) => p.id !== presetId,
  );
  const deleted = Array.from(new Set([...safeGetOathJson<string[]>(OATH_DELETED_KEY, []), presetId]));
  safeSetOathJson(OATH_OVERRIDES_KEY, overrides);
  safeSetOathJson(OATH_DELETED_KEY, deleted);
  return loadAllOathPresets();
}

export interface OathHouseEvaluation {
  houseNumber: number;
  labelEn: string;
  labelHi: string;
  signName: string;
  lord: string;
  occupants: string[];
  assessmentEn: string;
  assessmentHi: string;
}

export interface OathAnalysisReport {
  oathUtcIso: string;
  chart: MediniMomentCalculation;
  moonNakshatra: string;
  houseEvaluations: OathHouseEvaluation[];
  nationalOverlaySummaryEn: string;
  nationalOverlaySummaryHi: string;
  activeSankrantiSummaryEn: string;
  activeSankrantiSummaryHi: string;
  natalHitAlerts: string[];
  muhurtaObservations: string[];
  diagnostics: MundaneChartDiagnosticsReport;
  disclaimerEn: string;
}

function localToUtcMs(dateIso: string, timeHms: string, offsetMinutes: number): number {
  const [y, m, d] = dateIso.split('-').map((v) => Number(v));
  const [hh, mm, ss] = timeHms.split(':').map((v) => Number(v));
  const localAsUtc = Date.UTC(y || 2024, (m || 1) - 1, d || 1, hh || 12, mm || 0, ss || 0);
  return localAsUtc - offsetMinutes * 60_000;
}

export function evaluateOathOrInaugurationChart(params: {
  eventDateIso: string;
  localTimeHms: string;
  utcOffsetMinutes: number;
  timezone: string;
  latitude: number;
  longitude: number;
  ayanamsha: AyanamsaId;
  nodeMode: NodeMode;
  nationalFoundationUtcIso?: string;
  nationalLatitude?: number;
  nationalLongitude?: number;
  nationalTimezone?: string;
  nationalUtcOffsetMinutes?: number;
}): OathAnalysisReport {
  const utcMs = localToUtcMs(params.eventDateIso, params.localTimeHms, params.utcOffsetMinutes);
  const chart = computeMediniSnapshot({
    utcMs,
    latitude: params.latitude,
    longitude: params.longitude,
    timezone: params.timezone,
    utcOffsetMinutes: params.utcOffsetMinutes,
    ayanamsha: params.ayanamsha,
    nodeMode: params.nodeMode,
  });

  const moon = chart.planets.find((p) => p.id === 'Moon');
  const HOUSE_FOCUS: Array<{ h: number; en: string; hi: string }> = [
    { h: 1, en: '1H Administration & Public Mandate', hi: 'प्रथम भाव: सरकार व जनादेश' },
    { h: 4, en: '4H Public Peace, Domestic Stability & Land', hi: 'चतुर्थ भाव: जन-शांति व आंतरिक स्थिरता' },
    { h: 6, en: '6H Opposition, Litigation, Debt & Friction', hi: 'षष्ठ भाव: विपक्ष, ऋण व प्रशासनिक संघर्ष' },
    { h: 7, en: '7H Allies, Coalition Partners & Diplomacy', hi: 'सप्तम भाव: गठबंधन, विदेश व साझेदारी' },
    { h: 10, en: '10H Executive Authority, PM/Head Action', hi: 'दशम भाव: कार्यपालिका शक्ति व निर्णय' },
    { h: 11, en: '11H Treasury Gains & Legislative Support', hi: 'एकादश भाव: राजस्व व विधायी समर्थन' },
  ];

  const houseEvaluations: OathHouseEvaluation[] = HOUSE_FOCUS.map((hf) => {
    const signIdx = (chart.ascendantSignIndex + hf.h - 1) % 12;
    const signInfo = SIGNS[signIdx];
    const occupants = chart.planets.filter((p) => p.signIndex === signIdx).map((p) => p.id);
    const hasBenefic = occupants.some((o) => o === 'Jupiter' || o === 'Venus' || o === 'Mercury');
    const hasHardMalefic = occupants.some((o) => o === 'Saturn' || o === 'Mars' || o === 'Rahu' || o === 'Ketu');

    let assessmentEn = 'Unoccupied — judged primarily through lord placement.';
    let assessmentHi = 'ग्रह-रहित — फल स्वामी की स्थिति से देखा जाता है।';
    if (hasBenefic && !hasHardMalefic) {
      assessmentEn = `Supported by benefic placement (${occupants.join(', ')}).`;
      assessmentHi = `शुभ ग्रह स्थिति (${occupants.join(', ')}) द्वारा समर्थित।`;
    } else if (hasHardMalefic && !hasBenefic) {
      assessmentEn = `Requires disciplined management due to ${occupants.join(', ')} stress.`;
      assessmentHi = `${occupants.join(', ')} के प्रभाव से संतुलित प्रबंधन आवश्यक।`;
    } else if (occupants.length > 0) {
      assessmentEn = `Mixed planetary influences (${occupants.join(', ')}).`;
      assessmentHi = `मिश्रित ग्रह प्रभाव (${occupants.join(', ')})।`;
    }

    return {
      houseNumber: hf.h,
      labelEn: hf.en,
      labelHi: hf.hi,
      signName: signInfo.name,
      lord: signInfo.lord,
      occupants,
      assessmentEn,
      assessmentHi,
    };
  });

  const muhurtaObservations: string[] = [];
  const ascMod = chart.ascendantSignIndex % 3; // 0 Movable, 1 Fixed, 2 Dual
  if (ascMod === 1) {
    muhurtaObservations.push('Sthira (Fixed) Lagna rising — classically favored for institutional stability and continuity.');
  } else if (ascMod === 2) {
    muhurtaObservations.push('Dviswabhava (Dual) Lagna rising — reflects coalition negotiation & policy adaptability.');
  } else {
    muhurtaObservations.push('Chara (Movable) Lagna rising — reflects rapid reforms, policy churn & dynamic shifts.');
  }

  const sun = chart.planets.find((p) => p.id === 'Sun');
  if (sun && [1, 4, 7, 10, 11].includes(sun.houseNumber)) {
    muhurtaObservations.push(`Sun in ${sun.houseNumber}H (Kendra/Upachaya) strengthens executive visibility.`);
  }
  const lagnaLord = SIGNS[chart.ascendantSignIndex].lord as SevenPlanetId;
  const lagnaLordBody = chart.planets.find((p) => p.id === lagnaLord);
  if (lagnaLordBody) {
    if (lagnaLordBody.signIndex === EXALTATION_SIGN[lagnaLord]) {
      muhurtaObservations.push(`Lagna lord ${lagnaLord} is exalted in ${lagnaLordBody.signName}.`);
    } else if (lagnaLordBody.signIndex === DEBILITATION_SIGN[lagnaLord]) {
      muhurtaObservations.push(`Lagna lord ${lagnaLord} in debilitation sign ${lagnaLordBody.signName} — urges institutional guardrails.`);
    }
  }
  if (chart.grahaYuddhaActive.length > 0) {
    muhurtaObservations.push(`Active Graha Yuddha in chart: ${chart.grahaYuddhaActive.map((g) => `${g.planetA}-${g.planetB}`).join(', ')}.`);
  }

  let nationalOverlaySummaryEn = 'No national base chart provided for angular overlay.';
  let nationalOverlaySummaryHi = 'राष्ट्रीय आधार कुंडली तुलना चयनित नहीं है।';
  const natalHitAlerts: string[] = [];
  if (params.nationalFoundationUtcIso && Number.isFinite(Date.parse(params.nationalFoundationUtcIso))) {
    const natChart = computeMediniSnapshot({
      utcMs: Date.parse(params.nationalFoundationUtcIso),
      latitude: params.nationalLatitude ?? params.latitude,
      longitude: params.nationalLongitude ?? params.longitude,
      timezone: params.nationalTimezone ?? params.timezone,
      utcOffsetMinutes: params.nationalUtcOffsetMinutes ?? params.utcOffsetMinutes,
      ayanamsha: params.ayanamsha,
      nodeMode: params.nodeMode,
    });
    const relHouse = ((chart.ascendantSignIndex - natChart.ascendantSignIndex) % 12 + 12) % 12 + 1;
    nationalOverlaySummaryEn = `Oath Lagna (${chart.ascendantSignName}) falls in the ${relHouse}th sign from the National Chart Lagna (${natChart.ascendantSignName}).`;
    nationalOverlaySummaryHi = `शपथ लग्न (${SIGNS[chart.ascendantSignIndex].sanskrit}) राष्ट्र कुंडली लग्न (${SIGNS[natChart.ascendantSignIndex].sanskrit}) से ${relHouse}वें भाव में स्थित है।`;

    // Check <= 1.0 deg hits against National Sun, Mars, Moon, and Lagna
    const natAnchors: Array<{ label: string; lon: number }> = [
      { label: 'National Lagna', lon: natChart.ascendantSidereal },
      ...natChart.planets
        .filter((p) => p.id === 'Sun' || p.id === 'Moon' || p.id === 'Mars')
        .map((p) => ({ label: `National ${p.id}`, lon: p.siderealLongitude })),
    ];
    for (const tp of chart.planets) {
      for (const anchor of natAnchors) {
        const rawDiff = Math.abs(tp.siderealLongitude - anchor.lon) % 360;
        const orb = rawDiff > 180 ? 360 - rawDiff : rawDiff;
        if (orb <= 1.0) {
          natalHitAlerts.push(`${tp.id} within ${orb.toFixed(2)}° of ${anchor.label}`);
        }
      }
    }
  }

  // Compute active monthly Surya Sankranti chart
  const eventYear = new Date(utcMs).getUTCFullYear();
  const sankrantis = computeYearlySankrantis({
    year: eventYear,
    ayanamsha: params.ayanamsha,
    offsetMinutes: params.utcOffsetMinutes,
  });
  const activeSankranti =
    [...sankrantis].reverse().find((s) => s.ingressMs <= utcMs) || sankrantis[0];
  let activeSankrantiSummaryEn = 'Solar Ingress benchmark unavailable.';
  let activeSankrantiSummaryHi = 'सूर्य संक्रांति तुलना उपलब्ध नहीं।';
  if (activeSankranti) {
    const sankChart = computeMediniSnapshot({
      utcMs: activeSankranti.ingressMs,
      latitude: params.latitude,
      longitude: params.longitude,
      timezone: params.timezone,
      utcOffsetMinutes: params.utcOffsetMinutes,
      ayanamsha: params.ayanamsha,
      nodeMode: params.nodeMode,
    });
    const tenthOccupants = sankChart.planets.filter((p) => p.houseNumber === 10).map((p) => p.id);
    activeSankrantiSummaryEn = `${activeSankranti.sankrantiNameEn} (${activeSankranti.localDateDmy}): ${sankChart.ascendantSignName} Lagna · 10H: ${tenthOccupants.length > 0 ? tenthOccupants.join(', ') : 'Empty'}`;
    activeSankrantiSummaryHi = `${activeSankranti.sankrantiNameHi} (${activeSankranti.localDateDmy}): ${SIGNS[sankChart.ascendantSignIndex].sanskrit} लग्न · दशम भाव: ${tenthOccupants.length > 0 ? tenthOccupants.join(', ') : 'रिक्त'}`;
  }

  const diagnostics = evaluateMundaneChartDiagnostics(chart, utcMs);

  return {
    oathUtcIso: new Date(utcMs).toISOString(),
    chart,
    moonNakshatra: moon?.nakshatraName || '—',
    houseEvaluations,
    nationalOverlaySummaryEn,
    nationalOverlaySummaryHi,
    activeSankrantiSummaryEn,
    activeSankrantiSummaryHi,
    natalHitAlerts,
    muhurtaObservations,
    diagnostics,
    disclaimerEn:
      'Methodological Note: Oath/inauguration astrology evaluates classical Muhurta & Kendra/Upachaya structure; electoral outcomes and governance performance remain determined by constitutional processes and verified civic metrics.',
  };
}

export interface NationalVimshottariPeriod {
  lord: NineGrahaId;
  startYear: number;
  endYear: number;
  durationYears: number;
  isActiveNow: boolean;
  isDashaChiddra: boolean;
}

/**
 * Computes the 120-year Vimshottari Mahadasha cycle from a Nation's Foundation Chart Moon longitude.
 */
export function computeNationalVimshottariTimeline(params: {
  foundationUtcIso: string;
  latitude: number;
  longitude: number;
  timezone: string;
  offsetMinutes: number;
  ayanamsha: AyanamsaId;
  nodeMode: NodeMode;
  referenceYear: number;
}): {
  moonNakshatraName: string;
  startingLord: NineGrahaId;
  periods: NationalVimshottariPeriod[];
  activeMahadasha: NationalVimshottariPeriod | null;
  activeAntardasha: { lord: NineGrahaId; startYear: number; endYear: number } | null;
  activePratyantardasha: { lord: NineGrahaId; startYear: number; endYear: number } | null;
} {
  const ms = Date.parse(params.foundationUtcIso);
  const safeMs = Number.isFinite(ms) ? ms : Date.UTC(1947, 7, 14, 18, 30, 0);
  const baseYear = new Date(safeMs).getUTCFullYear() + new Date(safeMs).getUTCMonth() / 12;

  const snap = computeMediniSnapshot({
    utcMs: safeMs,
    latitude: params.latitude,
    longitude: params.longitude,
    timezone: params.timezone,
    utcOffsetMinutes: params.offsetMinutes,
    ayanamsha: params.ayanamsha,
    nodeMode: params.nodeMode,
  });

  const moon = snap.planets.find((p) => p.id === 'Moon');
  const moonLon = moon?.siderealLongitude ?? 0;
  const nakSpan = 360 / 27;
  const nakIdx = Math.floor(moonLon / nakSpan) % 27;
  const fracUsed = (moonLon - nakIdx * nakSpan) / nakSpan;
  const startLord = NAKSHATRAS[nakIdx].lord;
  const startOrderIdx = VIMSHOTTARI_ORDER.indexOf(startLord);

  const periods: NationalVimshottariPeriod[] = [];
  let cursor = baseYear;
  const balance = (1 - fracUsed) * VIMSHOTTARI_YEARS[startLord];

  for (let i = 0; i < 9; i++) {
    const lord = VIMSHOTTARI_ORDER[(startOrderIdx + i) % 9];
    const dur = i === 0 ? balance : VIMSHOTTARI_YEARS[lord];
    const end = cursor + dur;
    const isActiveNow = params.referenceYear >= cursor && params.referenceYear < end;
    const chiddraWindow = Math.max(0.5, Math.min(1.5, dur * 0.12));
    const isDashaChiddra = isActiveNow && end - params.referenceYear <= chiddraWindow;
    periods.push({
      lord,
      startYear: Number(cursor.toFixed(1)),
      endYear: Number(end.toFixed(1)),
      durationYears: Number(dur.toFixed(1)),
      isActiveNow,
      isDashaChiddra,
    });
    cursor = end;
  }

  const activeMahadasha = periods.find((p) => p.isActiveNow) || null;
  let activeAntardasha: { lord: NineGrahaId; startYear: number; endYear: number } | null = null;
  let activePratyantardasha: { lord: NineGrahaId; startYear: number; endYear: number } | null = null;

  if (activeMahadasha) {
    const mdIdx = VIMSHOTTARI_ORDER.indexOf(activeMahadasha.lord);
    const mdSpan = activeMahadasha.endYear - activeMahadasha.startYear;
    let adCursor = activeMahadasha.startYear;
    for (let j = 0; j < 9; j++) {
      const adLord = VIMSHOTTARI_ORDER[(mdIdx + j) % 9];
      const adDur = mdSpan * (VIMSHOTTARI_YEARS[adLord] / 120);
      const adEnd = adCursor + adDur;
      if (params.referenceYear >= adCursor && params.referenceYear < adEnd) {
        activeAntardasha = {
          lord: adLord,
          startYear: Number(adCursor.toFixed(2)),
          endYear: Number(adEnd.toFixed(2)),
        };
        const pdIdx = VIMSHOTTARI_ORDER.indexOf(adLord);
        let pdCursor = adCursor;
        for (let k = 0; k < 9; k++) {
          const pdLord = VIMSHOTTARI_ORDER[(pdIdx + k) % 9];
          const pdDur = adDur * (VIMSHOTTARI_YEARS[pdLord] / 120);
          const pdEnd = pdCursor + pdDur;
          if (params.referenceYear >= pdCursor && params.referenceYear < pdEnd) {
            activePratyantardasha = {
              lord: pdLord,
              startYear: Number(pdCursor.toFixed(2)),
              endYear: Number(pdEnd.toFixed(2)),
            };
            break;
          }
          pdCursor = pdEnd;
        }
        break;
      }
      adCursor = adEnd;
    }
  }

  return {
    moonNakshatraName: NAKSHATRAS[nakIdx].name,
    startingLord: startLord,
    periods,
    activeMahadasha,
    activeAntardasha,
    activePratyantardasha,
  };
}

export interface TransitOverlayRow {
  planetId: string;
  transitSign: string;
  houseFromBaseLagna: number;
  d9Sign: string;
  d10Sign: string;
  isRetrograde: boolean;
  natalHitNote: string | null;
}

export interface TransitOverlayReport {
  transitDateIso: string;
  transitLagna: string;
  exactHits: string[];
  rows: TransitOverlayRow[];
}

export function computeTransitOverlayReport(params: {
  baseChart: MediniMomentCalculation;
  transitDateIso: string;
  latitude: number;
  longitude: number;
  timezone: string;
  utcOffsetMinutes: number;
  ayanamsha: AyanamsaId;
  nodeMode: NodeMode;
}): TransitOverlayReport {
  const transitMs = localToUtcMs(params.transitDateIso, '12:00:00', params.utcOffsetMinutes);
  const tSnap = computeMediniSnapshot({
    utcMs: transitMs,
    latitude: params.latitude,
    longitude: params.longitude,
    timezone: params.timezone,
    utcOffsetMinutes: params.utcOffsetMinutes,
    ayanamsha: params.ayanamsha,
    nodeMode: params.nodeMode,
  });

  const baseAnchors: Array<{ label: string; lon: number }> = [
    { label: 'Base Lagna', lon: params.baseChart.ascendantSidereal },
    ...params.baseChart.planets.map((p) => ({ label: `Base ${p.id}`, lon: p.siderealLongitude })),
  ];

  const exactHits: string[] = [];
  const rows: TransitOverlayRow[] = tSnap.planets.map((tp) => {
    const houseFromBaseLagna = ((tp.signIndex - params.baseChart.ascendantSignIndex) % 12 + 12) % 12 + 1;
    const d9Sign = SIGNS[getDivisionalSignIndex(tp.siderealLongitude, 'D9')].name;
    const d10Sign = SIGNS[getDivisionalSignIndex(tp.siderealLongitude, 'D10')].name;

    let hitNote: string | null = null;
    for (const anchor of baseAnchors) {
      const raw = Math.abs(tp.siderealLongitude - anchor.lon) % 360;
      const orb = raw > 180 ? 360 - raw : raw;
      if (orb <= 1.0) {
        hitNote = `Within ${orb.toFixed(2)}° of ${anchor.label}`;
        exactHits.push(`${tp.id} (${tp.signName}) -> ${hitNote}`);
        break;
      }
    }

    return {
      planetId: tp.id,
      transitSign: tp.signName,
      houseFromBaseLagna,
      d9Sign,
      d10Sign,
      isRetrograde: tp.isRetrograde,
      natalHitNote: hitNote,
    };
  });

  return {
    transitDateIso: params.transitDateIso,
    transitLagna: tSnap.ascendantSignName,
    exactHits,
    rows,
  };
}
