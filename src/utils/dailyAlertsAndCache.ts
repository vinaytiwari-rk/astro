import { NAKSHATRAS, SIGNS, VARA_INFO } from '../astro/constants';
import type { AyanamsaId, NodeMode } from '../astro/types';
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
