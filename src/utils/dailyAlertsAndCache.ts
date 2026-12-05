import { NAKSHATRAS, SIGNS, VARA_INFO } from '../astro/constants';
import type { AyanamsaId, ChartData, NodeMode } from '../astro/types';
import { computeMediniSnapshot } from '../medini/astronomy/mediniCalculationEngine';
import { computePanchakam } from '../medini/classical/mundaneChartDiagnostics';

export interface DailyPanchangQuickCardData {
  dateIso: string;
  varaEn: string;
  varaHi: string;
  tithiNumber: number;
  pakshaEn: 'Shukla' | 'Krishna';
  pakshaHi: 'शुक्ल' | 'कृष्ण';
  moonSign: string;
  moonNakshatra: string;
  panchakamNameEn: string;
  panchakamNameHi: string;
  isTravelCaution: boolean;
}

export function computeDailyPanchangQuickCard(params?: {
  utcMs?: number;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  offsetMinutes?: number;
  ayanamsa?: AyanamsaId;
  nodeMode?: NodeMode;
}): DailyPanchangQuickCardData {
  const utcMs = params?.utcMs ?? Date.now();
  const snap = computeMediniSnapshot({
    utcMs,
    latitude: params?.latitude ?? 28.6139,
    longitude: params?.longitude ?? 77.209,
    timezone: params?.timezone ?? 'Asia/Kolkata',
    utcOffsetMinutes: params?.offsetMinutes ?? 330,
    ayanamsha: params?.ayanamsa ?? 'lahiri',
    nodeMode: params?.nodeMode ?? 'true',
  });

  const sun = snap.planets.find((p) => p.id === 'Sun');
  const moon = snap.planets.find((p) => p.id === 'Moon');
  const diff = sun && moon ? ((moon.siderealLongitude - sun.siderealLongitude) % 360 + 360) % 360 : 0;
  const tithi30 = Math.floor(diff / 12) + 1;
  const isShukla = tithi30 <= 15;
  const tithiNumber = isShukla ? tithi30 : tithi30 - 15;
  const vara = VARA_INFO[new Date(utcMs).getUTCDay()];
  const panchakam = computePanchakam(snap, utcMs);

  return {
    dateIso: new Date(utcMs).toISOString().slice(0, 10),
    varaEn: vara.name,
    varaHi: vara.sanskrit,
    tithiNumber,
    pakshaEn: isShukla ? 'Shukla' : 'Krishna',
    pakshaHi: isShukla ? 'शुक्ल' : 'कृष्ण',
    moonSign: moon ? SIGNS[moon.signIndex].name : '—',
    moonNakshatra: moon ? NAKSHATRAS[moon.nakshatraIndex].name : '—',
    panchakamNameEn: panchakam.nameEn,
    panchakamNameHi: panchakam.nameHi,
    isTravelCaution: panchakam.isTravelRisk,
  };
}

export function saveOfflineSnapshot<T>(key: string, payload: T): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(
      `av_offline_${key}`,
      JSON.stringify({ savedAtUtc: new Date().toISOString(), payload }),
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function loadOfflineSnapshot<T>(key: string): { savedAtUtc: string; payload: T } | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(`av_offline_${key}`);
    return raw ? (JSON.parse(raw) as { savedAtUtc: string; payload: T }) : null;
  } catch {
    return null;
  }
}

export interface AstrologerBrandConfig {
  studioName: string;
  tagline: string;
}

const BRAND_KEY = 'av_astrologer_brand_v1';

export function loadAstrologerBrand(): AstrologerBrandConfig {
  try {
    if (typeof localStorage === 'undefined') return { studioName: 'AV Astro Vibe', tagline: 'Vedic & Medini Jyotish' };
    const raw = localStorage.getItem(BRAND_KEY);
    return raw ? (JSON.parse(raw) as AstrologerBrandConfig) : { studioName: 'AV Astro Vibe', tagline: 'Vedic & Medini Jyotish' };
  } catch {
    return { studioName: 'AV Astro Vibe', tagline: 'Vedic & Medini Jyotish' };
  }
}

export function saveAstrologerBrand(brand: AstrologerBrandConfig): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(BRAND_KEY, JSON.stringify(brand));
  } catch {
    // Ignore
  }
}

export interface PersonalTransitAlertSummary {
  panchangLineEn: string;
  panchangLineHi: string;
  alertsEn: string[];
  alertsHi: string[];
  overallTone: 'Supportive' | 'Watch' | 'Caution';
}

export function computePersonalTransitAlertBanner(
  chart: ChartData,
  utcMs: number = Date.now(),
): PersonalTransitAlertSummary {
  const quick = computeDailyPanchangQuickCard({
    utcMs,
    latitude: chart.input?.latitude ?? 28.6139,
    longitude: chart.input?.longitude ?? 77.209,
    timezone: chart.input?.timezone ?? 'Asia/Kolkata',
    offsetMinutes: chart.offsetMinutesUsed ?? 330,
  });

  const transitSnap = computeMediniSnapshot({
    utcMs,
    latitude: chart.input?.latitude ?? 28.6139,
    longitude: chart.input?.longitude ?? 77.209,
    timezone: chart.input?.timezone ?? 'Asia/Kolkata',
    utcOffsetMinutes: chart.offsetMinutesUsed ?? 330,
    ayanamsha: 'lahiri',
    nodeMode: 'true',
  });

  const natalMoon = chart.planets.find((p) => p.id === 'Moon');
  const transitMoon = transitSnap.planets.find((p) => p.id === 'Moon');
  const transitSaturn = transitSnap.planets.find((p) => p.id === 'Saturn');

  const alertsEn: string[] = [];
  const alertsHi: string[] = [];
  let cautionCount = 0;

  if (natalMoon && transitMoon) {
    const chandraHouse = ((transitMoon.signIndex - natalMoon.signIndex) % 12 + 12) % 12 + 1;
    if ([4, 8, 12].includes(chandraHouse)) {
      cautionCount += 1;
      alertsEn.push(`Chandra Gochar in ${chandraHouse}H from Natal Moon (${chandraHouse === 8 ? 'Ashtama Chandra — avoid major risk' : 'keep calm & steady'})`);
      alertsHi.push(`जन्म चंद्र से ${chandraHouse}वें भाव में चंद्र गोचर (${chandraHouse === 8 ? 'अष्टम चंद्र — बड़े जोखिम से बचें' : 'संयम रखें'})`);
    } else {
      alertsEn.push(`Chandra Gochar in ${chandraHouse}H from Natal Moon (Favorable)`);
      alertsHi.push(`जन्म चंद्र से ${chandraHouse}वें भाव में शुभ चंद्र गोचर`);
    }
  }

  if (natalMoon && transitSaturn) {
    const satHouse = ((transitSaturn.signIndex - natalMoon.signIndex) % 12 + 12) % 12 + 1;
    if ([12, 1, 2].includes(satHouse)) {
      cautionCount += 1;
      alertsEn.push(`Sade Sati Phase (${satHouse}H from Natal Moon)`);
      alertsHi.push(`साढ़ेसाती चरण (जन्म चंद्र से ${satHouse}वां भाव)`);
    } else if (satHouse === 4 || satHouse === 8) {
      cautionCount += 1;
      alertsEn.push(`Saturn ${satHouse === 8 ? 'Ashtama' : 'Kantaka'} Shani (${satHouse}H from Moon)`);
      alertsHi.push(`${satHouse === 8 ? 'अष्टम' : 'कंटक'} शनि गोचर`);
    }
  }

  if (quick.isTravelCaution) {
    cautionCount += 1;
    alertsEn.push(`${quick.panchakamNameEn} active`);
    alertsHi.push(`${quick.panchakamNameHi} सक्रिय`);
  }

  const overallTone: PersonalTransitAlertSummary['overallTone'] =
    cautionCount >= 2 ? 'Caution' : cautionCount === 1 ? 'Watch' : 'Supportive';

  return {
    panchangLineEn: `${quick.varaEn} · ${quick.pakshaEn} Tithi ${quick.tithiNumber} · Moon ${quick.moonSign} (${quick.moonNakshatra})`,
    panchangLineHi: `${quick.varaHi} · ${quick.pakshaHi} तिथि ${quick.tithiNumber} · चंद्र ${quick.moonSign} (${quick.moonNakshatra})`,
    alertsEn,
    alertsHi,
    overallTone,
  };
}

export interface TejiMandiDayRow {
  dateIso: string;
  weekdayName: string;
  moonNakshatra: string;
  mercuryRetro: boolean;
  grahaYuddha: boolean;
  bias: 'TEJI (Bullish)' | 'MANDI (Bearish)' | 'MIXED';
  sectorsNoteEn: string;
}

export function compute7DayTejiMandiCalendar(params: {
  startUtcMs: number;
  latitude: number;
  longitude: number;
  timezone: string;
  offsetMinutes: number;
  ayanamsa: AyanamsaId;
  nodeMode: NodeMode;
}): TejiMandiDayRow[] {
  const rows: TejiMandiDayRow[] = [];
  for (let i = 0; i < 7; i++) {
    const ms = params.startUtcMs + i * 86_400_000;
    const snap = computeMediniSnapshot({
      utcMs: ms,
      latitude: params.latitude,
      longitude: params.longitude,
      timezone: params.timezone,
      utcOffsetMinutes: params.offsetMinutes,
      ayanamsha: params.ayanamsa,
      nodeMode: params.nodeMode,
    });
    const moon = snap.planets.find((p) => p.id === 'Moon');
    const merc = snap.planets.find((p) => p.id === 'Mercury');
    const mars = snap.planets.find((p) => p.id === 'Mars');
    const weekday = VARA_INFO[new Date(ms).getUTCDay()].name;
    const hasWar = snap.grahaYuddhaActive.length > 0;
    const mercRetro = Boolean(merc?.isRetrograde);

    const bias: TejiMandiDayRow['bias'] =
      hasWar || (mars && [1, 4, 7, 10].includes(mars.houseNumber))
        ? 'TEJI (Bullish)'
        : mercRetro
          ? 'MANDI (Bearish)'
          : 'MIXED';

    rows.push({
      dateIso: new Date(ms).toISOString().slice(0, 10),
      weekdayName: weekday,
      moonNakshatra: moon?.nakshatraName || '—',
      mercuryRetro: mercRetro,
      grahaYuddha: hasWar,
      bias,
      sectorsNoteEn:
        bias === 'TEJI (Bullish)'
          ? 'Bullion, Energy, Defence & Metals firm'
          : bias === 'MANDI (Bearish)'
            ? 'IT, Banking & Grains range-bound / soft'
            : 'Balanced two-way liquidity across commodities',
    });
  }
  return rows;
}
