/**
 * transitIngressCalendar.ts — Ephemeris-based Future Transit Calendar
 * Computes real sidereal planetary sign ingresses and retrograde/direct stations
 * over a target calendar year using astronomy-engine + existing ephemeris ayanamsha.
 */

import * as Astronomy from 'astronomy-engine';
import { SIGNS } from './constants';
import { computeAyanamsaDeg, getTropicalPosition } from './ephemeris';
import { formatLocalDateTimeFromUtc, normalizeDeg } from './time';
import type { AyanamsaId, ChartData, NodeMode, PlanetId } from './types';

export type TransitEventType = 'ingress' | 'retrograde_station' | 'direct_station';

export interface TransitCalendarEvent {
  id: string;
  dateIso: string; // YYYY-MM-DD (local chart tz)
  timeLocal: string; // HH:MM
  timestampMs: number;
  planet: PlanetId;
  eventType: TransitEventType;
  fromSignIndex?: number;
  fromSignName?: string;
  toSignIndex: number;
  toSignName: string;
  degreeInSign: number;
  houseFromLagna: number;
  houseFromMoon: number;
}

const TRACKED_INGRESS_PLANETS: PlanetId[] = [
  'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Rahu', 'Ketu',
];

const STATION_PLANETS: PlanetId[] = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];

function houseBetween(fromSign: number, toSign: number): number {
  return ((toSign - fromSign + 12) % 12) + 1;
}

function getSiderealLon(
  planet: PlanetId,
  ms: number,
  ayanamsa: AyanamsaId,
  nodeMode: NodeMode,
): number {
  const time = new Astronomy.AstroTime(new Date(ms));
  const ayan = computeAyanamsaDeg(time, ayanamsa);
  if (planet === 'Ketu') {
    const rahu = getTropicalPosition('Rahu', time, nodeMode);
    return normalizeDeg(rahu.lon + 180 - ayan);
  }
  const pos = getTropicalPosition(planet, time, nodeMode);
  return normalizeDeg(pos.lon - ayan);
}

function signedSpeedDegPerDay(
  planet: PlanetId,
  ms: number,
  ayanamsa: AyanamsaId,
  nodeMode: NodeMode,
): number {
  const halfStepMs = 6 * 3_600_000; // 6 hours
  const l1 = getSiderealLon(planet, ms - halfStepMs, ayanamsa, nodeMode);
  const l2 = getSiderealLon(planet, ms + halfStepMs, ayanamsa, nodeMode);
  let diff = l2 - l1;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return diff * 2; // per day
}

function refineIngressMs(
  planet: PlanetId,
  loMs: number,
  hiMs: number,
  fromSign: number,
  ayanamsa: AyanamsaId,
  nodeMode: NodeMode,
): number {
  let lo = loMs;
  let hi = hiMs;
  for (let i = 0; i < 12; i += 1) {
    const mid = (lo + hi) / 2;
    const s = Math.floor(getSiderealLon(planet, mid, ayanamsa, nodeMode) / 30);
    if (s === fromSign) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function refineStationMs(
  planet: PlanetId,
  loMs: number,
  hiMs: number,
  loSpeedPositive: boolean,
  ayanamsa: AyanamsaId,
  nodeMode: NodeMode,
): number {
  let lo = loMs;
  let hi = hiMs;
  for (let i = 0; i < 12; i += 1) {
    const mid = (lo + hi) / 2;
    const sp = signedSpeedDegPerDay(planet, mid, ayanamsa, nodeMode);
    if ((sp >= 0) === loSpeedPositive) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export function computeFutureTransitIngressesAndStations(
  chart: ChartData,
  targetYear: number,
): TransitCalendarEvent[] {
  const ayanamsa = chart.settings.ayanamsa;
  const nodeMode = chart.settings.nodeMode;
  const tzOffset = chart.offsetMinutesUsed ?? 0;
  const lagnaSign = chart.ascendant.signIndex;
  const moonSign = chart.planets.find((p) => p.id === 'Moon')?.signIndex ?? lagnaSign;

  const startMs = Date.UTC(targetYear, 0, 1, 0, 0, 0);
  const endMs = Date.UTC(targetYear + 1, 0, 1, 0, 0, 0);
  const stepMs = 86_400_000; // 1 day step (refined by bisection to ~3 min)

  const events: TransitCalendarEvent[] = [];

  for (const planet of TRACKED_INGRESS_PLANETS) {
    let prevMs = startMs;
    let prevLon = getSiderealLon(planet, prevMs, ayanamsa, nodeMode);
    let prevSign = Math.floor(prevLon / 30);
    let prevSpeed = STATION_PLANETS.includes(planet)
      ? signedSpeedDegPerDay(planet, prevMs, ayanamsa, nodeMode)
      : 0;

    for (let curMs = startMs + stepMs; curMs <= endMs; curMs += stepMs) {
      const curLon = getSiderealLon(planet, curMs, ayanamsa, nodeMode);
      const curSign = Math.floor(curLon / 30);

      // 1. Sign Ingress
      if (curSign !== prevSign) {
        const exactMs = refineIngressMs(planet, prevMs, curMs, prevSign, ayanamsa, nodeMode);
        const localIso = formatLocalDateTimeFromUtc(exactMs, tzOffset);
        const exactLon = getSiderealLon(planet, exactMs + 60_000, ayanamsa, nodeMode);
        const newSign = Math.floor(exactLon / 30);
        events.push({
          id: `ing-${planet}-${Math.round(exactMs)}`,
          dateIso: localIso.slice(0, 10),
          timeLocal: localIso.slice(11, 16),
          timestampMs: exactMs,
          planet,
          eventType: 'ingress',
          fromSignIndex: prevSign,
          fromSignName: SIGNS[prevSign].name,
          toSignIndex: newSign,
          toSignName: SIGNS[newSign].name,
          degreeInSign: exactLon % 30,
          houseFromLagna: houseBetween(lagnaSign, newSign),
          houseFromMoon: houseBetween(moonSign, newSign),
        });
      }

      // 2. Retrograde / Direct Station
      if (STATION_PLANETS.includes(planet)) {
        const curSpeed = signedSpeedDegPerDay(planet, curMs, ayanamsa, nodeMode);
        if ((prevSpeed >= 0 && curSpeed < 0) || (prevSpeed < 0 && curSpeed >= 0)) {
          const isRetro = curSpeed < 0;
          const exactMs = refineStationMs(planet, prevMs, curMs, prevSpeed >= 0, ayanamsa, nodeMode);
          const localIso = formatLocalDateTimeFromUtc(exactMs, tzOffset);
          const exactLon = getSiderealLon(planet, exactMs, ayanamsa, nodeMode);
          const signIdx = Math.floor(exactLon / 30);
          events.push({
            id: `stn-${planet}-${Math.round(exactMs)}`,
            dateIso: localIso.slice(0, 10),
            timeLocal: localIso.slice(11, 16),
            timestampMs: exactMs,
            planet,
            eventType: isRetro ? 'retrograde_station' : 'direct_station',
            toSignIndex: signIdx,
            toSignName: SIGNS[signIdx].name,
            degreeInSign: exactLon % 30,
            houseFromLagna: houseBetween(lagnaSign, signIdx),
            houseFromMoon: houseBetween(moonSign, signIdx),
          });
        }
        prevSpeed = curSpeed;
      }

      prevMs = curMs;
      prevLon = curLon;
      prevSign = curSign;
    }
  }

  return events.sort((a, b) => a.timestampMs - b.timestampMs);
}
