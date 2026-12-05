import { resolveMediniApiUrl } from '../mediniApiBase';
import type { MediniPlanetaryBody } from './mediniCalculationEngine';

export interface HorizonsVerificationResult {
  status: 'verified' | 'mismatch' | 'unavailable';
  provider: 'NASA/JPL Horizons';
  checkedUtcIso: string;
  bodyChecked: string;
  localTropicalLonDeg: number;
  horizonsEclipticLonDeg: number | null;
  deltaArcSeconds: number | null;
  message: string;
}

/**
 * Independent verification against NASA/JPL Horizons via `/api/medini/horizons`
 * when running online, returning explicit `unavailable` on offline mobile/static builds.
 */
export async function verifyPlanetWithNasaHorizons(params: {
  planet: MediniPlanetaryBody;
  utcIso: string;
}): Promise<HorizonsVerificationResult> {
  const { planet, utcIso } = params;
  const offlineRes: HorizonsVerificationResult = {
    status: 'unavailable',
    provider: 'NASA/JPL Horizons',
    checkedUtcIso: new Date().toISOString(),
    bodyChecked: planet.id,
    localTropicalLonDeg: Number(planet.tropicalLongitude.toFixed(5)),
    horizonsEclipticLonDeg: null,
    deltaArcSeconds: null,
    message:
      'NASA/JPL Horizons verification requires live network access to /api/medini/horizons (unavailable in offline mode).',
  };

  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    return offlineRes;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const url = resolveMediniApiUrl(`/api/medini/horizons?body=${encodeURIComponent(planet.id)}&utc=${encodeURIComponent(utcIso)}`);
    const res = await fetch(url, { cache: 'no-store', signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return offlineRes;

    const json = (await res.json()) as {
      ok?: boolean;
      eclipticLonDeg?: number | null;
      message?: string;
    };
    if (!json.ok || typeof json.eclipticLonDeg !== 'number') {
      return { ...offlineRes, message: json.message || offlineRes.message };
    }

    let diff = Math.abs(json.eclipticLonDeg - planet.tropicalLongitude);
    if (diff > 180) diff = 360 - diff;
    const arcsec = Number((diff * 3600).toFixed(2));
    return {
      status: arcsec < 60 ? 'verified' : 'mismatch',
      provider: 'NASA/JPL Horizons',
      checkedUtcIso: new Date().toISOString(),
      bodyChecked: planet.id,
      localTropicalLonDeg: Number(planet.tropicalLongitude.toFixed(5)),
      horizonsEclipticLonDeg: Number(json.eclipticLonDeg.toFixed(5)),
      deltaArcSeconds: arcsec,
      message:
        arcsec < 60
          ? `Verified against JPL Horizons (delta ${arcsec} arcsec in tropical ecliptic longitude).`
          : `Deviation detected (${arcsec} arcsec); review coordinate frame (geocentric vs apparent equinox).`,
    };
  } catch {
    return offlineRes;
  }
}
