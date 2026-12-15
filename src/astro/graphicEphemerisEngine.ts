import * as Astronomy from 'astronomy-engine';
import { computeAyanamsaDeg } from './ephemeris';
import { angularDiffDeg, normalizeDeg } from './time';
import type { ChartData } from './types';

export type EphemerisModulus = 30 | 45 | 90;

export type EphemerisPlanet = 'Sun' | 'Mars' | 'Jupiter' | 'Saturn' | 'Rahu';

export interface GraphicEphemerisPoint {
  dateIso: string;
  modDeg: number;
}

export interface GraphicEphemerisSeries {
  planet: EphemerisPlanet;
  color: string;
  points: GraphicEphemerisPoint[];
}

export interface GraphicEphemerisHit {
  dateIso: string;
  transitPlanet: EphemerisPlanet;
  natalTarget: string;
  modDeg: number;
  orbDeg: number;
  aspectNoteEn: string;
  aspectNoteHi: string;
}

export interface GraphicEphemerisReport {
  modulus: EphemerisModulus;
  startDateIso: string;
  years: number;
  natalLines: Array<{ label: string; modDeg: number }>;
  series: GraphicEphemerisSeries[];
  hits: GraphicEphemerisHit[];
}

const TRACKED: Array<{ planet: EphemerisPlanet; color: string }> = [
  { planet: 'Saturn', color: '#475569' },
  { planet: 'Jupiter', color: '#ca8a04' },
  { planet: 'Rahu', color: '#7c3aed' },
  { planet: 'Mars', color: '#dc2626' },
  { planet: 'Sun', color: '#f59e0b' },
];

function getSiderealLon(planet: EphemerisPlanet, tMs: number, ayanamsaMode: ChartData['settings']['ayanamsa']): number {
  const date = new Date(tMs);
  const astroTime = Astronomy.MakeTime(date);
  const jdUt = astroTime.ut + 2451545.0;
  const ayan = computeAyanamsaDeg(astroTime, ayanamsaMode);

  if (planet === 'Rahu') {
    const T = (jdUt - 2451545.0) / 36525;
    const meanNode = normalizeDeg(
      125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000,
    );
    return normalizeDeg(meanNode - ayan);
  }

  const bodyMap: Record<Exclude<EphemerisPlanet, 'Rahu'>, Astronomy.Body> = {
    Sun: Astronomy.Body.Sun,
    Mars: Astronomy.Body.Mars,
    Jupiter: Astronomy.Body.Jupiter,
    Saturn: Astronomy.Body.Saturn,
  };
  const vec = Astronomy.GeoVector(bodyMap[planet], astroTime, true);
  const ecl = Astronomy.Ecliptic(vec);
  return normalizeDeg(ecl.elon - ayan);
}

/**
 * Generates a 30° / 45° / 90° modulus Graphic Ephemeris (Solar Fire / Shri Jyoti Star style)
 * over 1–5 years and detects exact crossings over natal planets & Ascendant.
 */
export function computeGraphicEphemeris(
  chart: ChartData,
  startDateIso: string = new Date().toISOString().slice(0, 10),
  years = 2,
  modulus: EphemerisModulus = 90,
): GraphicEphemerisReport {
  const startMs = Date.parse(`${startDateIso}T12:00:00.000Z`);
  const clampedYears = Math.max(1, Math.min(5, years));
  const stepDays = 15;
  const totalSteps = Math.round((clampedYears * 365.25) / stepDays);

  const natalTargets: Array<{ label: string; modDeg: number }> = [
    { label: 'Lagna', modDeg: Math.round((chart.ascendant.longitude % modulus) * 100) / 100 },
    ...chart.planets
      .filter((p) => ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu'].includes(p.id))
      .map((p) => ({
        label: p.id,
        modDeg: Math.round((p.longitude % modulus) * 100) / 100,
      })),
  ];

  const series: GraphicEphemerisSeries[] = TRACKED.map((t) => ({
    planet: t.planet,
    color: t.color,
    points: [],
  }));

  const hits: GraphicEphemerisHit[] = [];
  const hitDedup = new Set<string>();

  for (let i = 0; i <= totalSteps; i += 1) {
    const tMs = startMs + i * stepDays * 86_400_000;
    const dateIso = new Date(tMs).toISOString().slice(0, 10);

    for (let sIdx = 0; sIdx < TRACKED.length; sIdx += 1) {
      const tr = TRACKED[sIdx];
      const lon = getSiderealLon(tr.planet, tMs, chart.settings.ayanamsa);
      const modDeg = Math.round((lon % modulus) * 100) / 100;
      series[sIdx].points.push({ dateIso, modDeg });

      if (tr.planet === 'Sun' || tr.planet === 'Mars') continue; // Focus hit list on major slow planets

      for (const nt of natalTargets) {
        const diff = Math.min(
          Math.abs(modDeg - nt.modDeg),
          modulus - Math.abs(modDeg - nt.modDeg),
        );
        if (diff <= 1.6) {
          const monthKey = `${tr.planet}-${nt.label}-${dateIso.slice(0, 7)}`;
          if (!hitDedup.has(monthKey)) {
            hitDedup.add(monthKey);
            const rawDiff = Math.round(angularDiffDeg(lon, chart.planets.find((p) => p.id === nt.label)?.longitude ?? chart.ascendant.longitude));
            hits.push({
              dateIso,
              transitPlanet: tr.planet,
              natalTarget: nt.label,
              modDeg,
              orbDeg: Math.round(diff * 100) / 100,
              aspectNoteEn: `${tr.planet} crosses natal ${nt.label} on ${modulus}° dial (~${rawDiff}° ecliptic separation).`,
              aspectNoteHi: `${tr.planet} ने ${modulus}° डायल पर जन्म ${nt.label} को स्पर्श किया (~${rawDiff}° अंतर)।`,
            });
          }
        }
      }
    }
  }

  return {
    modulus,
    startDateIso,
    years: clampedYears,
    natalLines: natalTargets,
    series,
    hits: hits.slice(0, 60),
  };
}
