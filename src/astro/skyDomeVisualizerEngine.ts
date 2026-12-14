import * as Astronomy from 'astronomy-engine';
import { computeAdvancedChakrasAndYuddha } from './advancedChakrasAndYuddha';
import { angularDiffDeg } from './time';
import type { ChartData, SevenPlanetId } from './types';

export interface SkyDomeBody {
  planet: SevenPlanetId;
  azimuthDeg: number;
  altitudeDeg: number;
  aboveHorizon: boolean;
  isCombust: boolean;
  distFromSunDeg: number;
  isRetrograde: boolean;
}

export interface SkyDomeReport {
  bodies: SkyDomeBody[];
  nearestSolarEclipseIso: string;
  nearestLunarEclipseIso: string;
  grahaYuddhaCount: number;
}

const BODIES: Array<{ id: SevenPlanetId; body: Astronomy.Body }> = [
  { id: 'Sun', body: Astronomy.Body.Sun },
  { id: 'Moon', body: Astronomy.Body.Moon },
  { id: 'Mars', body: Astronomy.Body.Mars },
  { id: 'Mercury', body: Astronomy.Body.Mercury },
  { id: 'Jupiter', body: Astronomy.Body.Jupiter },
  { id: 'Venus', body: Astronomy.Body.Venus },
  { id: 'Saturn', body: Astronomy.Body.Saturn },
];

export function computeSkyDomeData(chart: ChartData): SkyDomeReport {
  const time = Astronomy.MakeTime(new Date(chart.utcIso));
  const observer = new Astronomy.Observer(chart.input.latitude, chart.input.longitude, 0);
  const sun = chart.planets.find((p) => p.id === 'Sun')!;

  const bodies: SkyDomeBody[] = BODIES.map((b) => {
    const eq = Astronomy.Equator(b.body, time, observer, true, true);
    const hor = Astronomy.Horizon(time, observer, eq.ra, eq.dec, 'normal');
    const p = chart.planets.find((x) => x.id === b.id);
    const dist = p ? angularDiffDeg(p.longitude, sun.longitude) : 0;

    return {
      planet: b.id,
      azimuthDeg: Number(hor.azimuth.toFixed(1)),
      altitudeDeg: Number(hor.altitude.toFixed(1)),
      aboveHorizon: hor.altitude >= 0,
      isCombust: Boolean(p?.isCombust),
      distFromSunDeg: Number(dist.toFixed(1)),
      isRetrograde: Boolean(p?.isRetrograde),
    };
  });

  const solarEc = Astronomy.SearchGlobalSolarEclipse(time);
  const lunarEc = Astronomy.SearchLunarEclipse(time);
  const gy = computeAdvancedChakrasAndYuddha(chart);

  return {
    bodies,
    nearestSolarEclipseIso: solarEc.peak.date.toISOString().slice(0, 10),
    nearestLunarEclipseIso: lunarEc.peak.date.toISOString().slice(0, 10),
    grahaYuddhaCount: gy.grahaYuddha.length,
  };
}
