import * as Astronomy from 'astronomy-engine';
import { computeAyanamsaDeg } from './ephemeris';
import { normalizeDeg } from './time';
import type { ChartData, NineGrahaId, SevenPlanetId } from './types';
import { buildSignPlacement } from './vargas';

export interface RulingPlanetsSnapshot {
  queryUtcIso: string;
  dayLord: SevenPlanetId;
  lagnaSignLord: SevenPlanetId;
  lagnaStarLord: NineGrahaId;
  lagnaSubLord: NineGrahaId;
  moonSignLord: SevenPlanetId;
  moonStarLord: NineGrahaId;
  moonSubLord: NineGrahaId;
  activeRulingPlanets: NineGrahaId[];
  filteredOutRetrograde: NineGrahaId[];
}

export interface RpTriggerWindow {
  startUtcIso: string;
  localDate: string;
  localTime: string;
  moonSign: string;
  moonNakshatra: string;
  moonSignLord: SevenPlanetId;
  moonStarLord: NineGrahaId;
  moonSubLord: NineGrahaId;
  matchedTier: 'Triple RP (Sign+Star+Sub)' | 'Strong RP (Star+Sub)';
  score: number;
}

export interface KpRulingPlanetsTriggerReport {
  snapshot: RulingPlanetsSnapshot;
  windows: RpTriggerWindow[];
  summaryEn: string;
  summaryHi: string;
}

const WEEKDAY_LORDS: SevenPlanetId[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];

function computeSiderealAscLon(time: Astronomy.AstroTime, latitude: number, longitude: number, ayanamsaDeg: number): number {
  const gmstHours = Astronomy.SiderealTime(time);
  const lmstHours = ((gmstHours + longitude / 15) % 24 + 24) % 24;
  const th = lmstHours * 15 * Astronomy.DEG2RAD;
  const eps = Astronomy.e_tilt(time).tobl * Astronomy.DEG2RAD;
  const phi = Math.max(-89.9, Math.min(89.9, latitude)) * Astronomy.DEG2RAD;
  const ascY = Math.cos(th);
  const ascX = -(Math.sin(th) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps));
  const tropAsc = normalizeDeg(Math.atan2(ascY, ascX) * Astronomy.RAD2DEG);
  return normalizeDeg(tropAsc - ayanamsaDeg);
}

function getSiderealMoonPlacement(utcMs: number, chart: ChartData) {
  const time = Astronomy.MakeTime(new Date(utcMs));
  const ayan = computeAyanamsaDeg(time, chart.settings.ayanamsa);
  const moonVec = Astronomy.GeoVector(Astronomy.Body.Moon, time, true);
  const moonTrop = Astronomy.Ecliptic(moonVec).elon;
  return buildSignPlacement(normalizeDeg(moonTrop - ayan));
}

export function computeKpRulingPlanetsTrigger(
  chart: ChartData,
  queryUtcMs: number = Date.now(),
  scanDays: number = 14,
  excludeRetrograde: boolean = true,
): KpRulingPlanetsTriggerReport {
  const time = Astronomy.MakeTime(new Date(queryUtcMs));
  const ayan = computeAyanamsaDeg(time, chart.settings.ayanamsa);
  const ascSid = computeSiderealAscLon(time, chart.input.latitude, chart.input.longitude, ayan);
  const ascPlace = buildSignPlacement(ascSid);
  const moonPlace = getSiderealMoonPlacement(queryUtcMs, chart);

  const localDt = new Date(queryUtcMs + chart.offsetMinutesUsed * 60_000);
  const dayLord = WEEKDAY_LORDS[localDt.getUTCDay()];

  const rawRps: NineGrahaId[] = [
    ascPlace.subLord,
    ascPlace.nakshatraLord,
    ascPlace.signLord,
    moonPlace.subLord,
    moonPlace.nakshatraLord,
    moonPlace.signLord,
    dayLord,
  ];

  const retroSet = new Set(
    chart.planets
      .filter((p) => p.isRetrograde && p.id !== 'Rahu' && p.id !== 'Ketu')
      .map((p) => p.id as NineGrahaId),
  );

  const uniqueRps = Array.from(new Set(rawRps));
  const filteredOutRetrograde = excludeRetrograde ? uniqueRps.filter((rp) => retroSet.has(rp)) : [];
  const activeRulingPlanets = excludeRetrograde ? uniqueRps.filter((rp) => !retroSet.has(rp)) : uniqueRps;
  const rpSet = new Set(activeRulingPlanets.length > 0 ? activeRulingPlanets : uniqueRps);

  const windows: RpTriggerWindow[] = [];
  const stepMs = 2 * 3600_000; // 2-hour intervals across scanDays
  const totalSteps = Math.max(12, Math.min(360, Math.floor((scanDays * 24) / 2)));

  for (let i = 0; i <= totalSteps; i += 1) {
    const tMs = queryUtcMs + i * stepMs;
    const mp = getSiderealMoonPlacement(tMs, chart);
    const hasSign = rpSet.has(mp.signLord);
    const hasStar = rpSet.has(mp.nakshatraLord);
    const hasSub = rpSet.has(mp.subLord);

    if (hasStar && hasSub) {
      const loc = new Date(tMs + chart.offsetMinutesUsed * 60_000);
      const pad = (n: number) => String(n).padStart(2, '0');
      const localDate = `${loc.getUTCFullYear()}-${pad(loc.getUTCMonth() + 1)}-${pad(loc.getUTCDate())}`;
      const localTime = `${pad(loc.getUTCHours())}:${pad(loc.getUTCMinutes())}`;
      const matchedTier: RpTriggerWindow['matchedTier'] = hasSign
        ? 'Triple RP (Sign+Star+Sub)'
        : 'Strong RP (Star+Sub)';

      // Avoid duplicate consecutive entries within 4 hours with identical sub-lord
      const prev = windows[windows.length - 1];
      if (!prev || prev.moonSubLord !== mp.subLord || prev.moonNakshatra !== mp.nakshatraName) {
        windows.push({
          startUtcIso: new Date(tMs).toISOString(),
          localDate,
          localTime,
          moonSign: mp.signName,
          moonNakshatra: mp.nakshatraName,
          moonSignLord: mp.signLord,
          moonStarLord: mp.nakshatraLord,
          moonSubLord: mp.subLord,
          matchedTier,
          score: hasSign ? 95 : 82,
        });
      }
    }
  }

  const snapshot: RulingPlanetsSnapshot = {
    queryUtcIso: new Date(queryUtcMs).toISOString(),
    dayLord,
    lagnaSignLord: ascPlace.signLord,
    lagnaStarLord: ascPlace.nakshatraLord,
    lagnaSubLord: ascPlace.subLord,
    moonSignLord: moonPlace.signLord,
    moonStarLord: moonPlace.nakshatraLord,
    moonSubLord: moonPlace.subLord,
    activeRulingPlanets: Array.from(rpSet),
    filteredOutRetrograde,
  };

  const summaryEn = `Active Ruling Planets: ${snapshot.activeRulingPlanets.join(', ')} (Day Lord: ${dayLord}). Found ${windows.length} Moon Sign-Star-Sub trigger windows in the next ${scanDays} days.`;
  const summaryHi = `सक्रिय रूलिंग ग्रह (RP): ${snapshot.activeRulingPlanets.join(', ')} (वारेश: ${dayLord})। आगामी ${scanDays} दिनों में ${windows.length} सटीक चंद्र नक्षत्र-उपस्वामी ट्रिगर मुहूर्त मिले।`;

  return {
    snapshot,
    windows: windows.slice(0, 24),
    summaryEn,
    summaryHi,
  };
}
