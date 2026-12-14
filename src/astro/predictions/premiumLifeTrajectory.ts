import * as Astronomy from 'astronomy-engine';
import { SIGNS } from '../constants';
import { findActiveDashaPath } from '../dasha';
import { computeAyanamsaDeg } from '../ephemeris';
import { normalizeDeg } from '../time';
import type { ChartData, NineGrahaId } from '../types';
import { computeUnifiedDomainScore } from './domainStrengthCore';

export interface LifeTrajectoryPoint {
  age: number;
  year: number;
  dashaLabel: string;
  career: number;
  wealth: number;
  relationships: number;
  health: number;
  peace: number;
  composite: number;
  sadeSatiActive: boolean;
  munthaHouse: number;
}

export interface LifeTrajectoryReport {
  points: LifeTrajectoryPoint[];
  peakYears: LifeTrajectoryPoint[];
  cautionYears: LifeTrajectoryPoint[];
}

export interface MonthlyEventProbRow {
  monthIso: string;
  pdLabel: string;
  eclipseProximity: string | null;
  career: number;
  wealth: number;
  love: number;
  health: number;
  travel: number;
  legal: number;
  driverEn: string;
  driverHi: string;
}

function clamp(n: number): number {
  return Math.max(20, Math.min(98, Math.round(n)));
}

function getLordHouses(chart: ChartData, lord: NineGrahaId): number[] {
  const houses: number[] = [];
  for (let h = 1; h <= 12; h += 1) {
    const signIdx = (chart.ascendant.signIndex + h - 1) % 12;
    if (SIGNS[signIdx].lord === lord) houses.push(h);
  }
  return houses;
}

function planetDashaBias(chart: ChartData, lord: NineGrahaId): number {
  const p = chart.planets.find((x) => x.id === lord);
  if (!p) return 0;
  let bias = 0;
  if (['Exalted', 'Moolatrikona', 'Own Sign'].includes(p.dignity)) bias += 10;
  else if (['Great Friend', 'Friend'].includes(p.dignity)) bias += 5;
  else if (['Debilitated', 'Great Enemy'].includes(p.dignity)) bias -= 9;
  if ([1, 4, 5, 7, 9, 10, 11].includes(p.rasiHouseNumber)) bias += 6;
  if ([6, 8, 12].includes(p.rasiHouseNumber)) bias -= 6;
  if (p.isCombust) bias -= 4;
  return bias;
}

function siderealSignAtMs(utcMs: number, body: Astronomy.Body, ayanMode: ChartData['settings']['ayanamsa']): number {
  const t = Astronomy.MakeTime(new Date(utcMs));
  const ayan = computeAyanamsaDeg(t, ayanMode);
  const trop = Astronomy.Ecliptic(Astronomy.GeoVector(body, t, true)).elon;
  return Math.floor(normalizeDeg(trop - ayan) / 30) % 12;
}

export function computeLifeTrajectoryCurve(chart: ChartData, maxAge: number = 85): LifeTrajectoryReport {
  const birthMs = Date.parse(chart.utcIso);
  const birthYear = parseInt(chart.input.date.slice(0, 4), 10) || 1990;
  const moonSign = chart.planets.find((p) => p.id === 'Moon')!.signIndex;

  const baseCareer = computeUnifiedDomainScore(chart, [10], ['Sun', 'Saturn', 'Mercury'], 'D10').score;
  const baseWealth = computeUnifiedDomainScore(chart, [2, 11], ['Jupiter'], 'D2').score;
  const baseRel = computeUnifiedDomainScore(chart, [7], ['Venus', 'Jupiter'], 'D9').score;
  const baseHealth = computeUnifiedDomainScore(chart, [1, 6, 8], ['Sun', 'Moon'], 'D9').score;

  const points: LifeTrajectoryPoint[] = [];

  for (let age = 0; age <= maxAge; age += 1) {
    const tMs = birthMs + age * 365.2422 * 86_400_000 + 180 * 86_400_000;
    const path = findActiveDashaPath(chart.vimshottari, tMs);
    const md = (path[0]?.lord ?? 'Sun') as NineGrahaId;
    const ad = (path[1]?.lord ?? md) as NineGrahaId;

    const mdBias = planetDashaBias(chart, md) * 0.7;
    const adBias = planetDashaBias(chart, ad) * 0.5;
    const mdHouses = getLordHouses(chart, md);
    const adHouses = getLordHouses(chart, ad);
    const activeHouses = new Set([...mdHouses, ...adHouses]);

    const satSign = siderealSignAtMs(tMs, Astronomy.Body.Saturn, chart.settings.ayanamsa);
    const jupSign = siderealSignAtMs(tMs, Astronomy.Body.Jupiter, chart.settings.ayanamsa);
    const satFromMoon = ((satSign - moonSign + 12) % 12) + 1;
    const sadeSatiActive = [12, 1, 2].includes(satFromMoon);

    const satSav = chart.ashtakavarga.bhinna.Saturn?.[satSign] ?? 4;
    const jupSav = chart.ashtakavarga.bhinna.Jupiter?.[jupSign] ?? 4;
    const transitMod = (jupSav - 4) * 2.5 + (satSav - 4) * 1.8 - (sadeSatiActive ? 6 : 0);
    const munthaHouse = (age % 12) + 1;
    const munthaBonus = [1, 4, 5, 9, 10, 11].includes(munthaHouse) ? 5 : [6, 8, 12].includes(munthaHouse) ? -4 : 0;

    const career = clamp(baseCareer * 0.55 + 25 + mdBias + adBias + transitMod + munthaBonus + (activeHouses.has(10) || activeHouses.has(6) ? 7 : 0));
    const wealth = clamp(baseWealth * 0.55 + 25 + mdBias + adBias + transitMod + (activeHouses.has(2) || activeHouses.has(11) ? 8 : 0));
    const relationships = clamp(baseRel * 0.55 + 25 + mdBias * 0.8 + adBias + (activeHouses.has(7) || activeHouses.has(5) ? 8 : 0) - (sadeSatiActive ? 3 : 0));
    const health = clamp(baseHealth * 0.55 + 28 + mdBias * 0.6 + (sadeSatiActive ? -7 : 3) - (activeHouses.has(6) || activeHouses.has(8) ? 5 : 0));
    const peace = clamp((career + wealth + relationships + health) / 4 + (jupSav >= 5 ? 6 : -3) - (sadeSatiActive ? 6 : 0));
    const composite = Math.round((career + wealth + relationships + health + peace) / 5);

    points.push({
      age,
      year: birthYear + age,
      dashaLabel: `${md} → ${ad}`,
      career,
      wealth,
      relationships,
      health,
      peace,
      composite,
      sadeSatiActive,
      munthaHouse,
    });
  }

  const sorted = [...points].sort((a, b) => b.composite - a.composite);
  return {
    points,
    peakYears: sorted.slice(0, 5),
    cautionYears: sorted.slice(-5).reverse(),
  };
}

export function compute24MonthEventCalendar(chart: ChartData, startUtcMs: number = Date.now()): MonthlyEventProbRow[] {
  const rows: MonthlyEventProbRow[] = [];
  const startDt = new Date(startUtcMs);

  // Precompute next 24 months' solar/lunar eclipses
  const eclipseMonths = new Map<string, string>();
  let tEc = Astronomy.MakeTime(startDt);
  for (let i = 0; i < 6; i += 1) {
    const se = Astronomy.SearchGlobalSolarEclipse(tEc);
    eclipseMonths.set(se.peak.date.toISOString().slice(0, 7), `Solar Eclipse (${se.peak.date.toISOString().slice(0, 10)})`);
    const le = Astronomy.SearchLunarEclipse(tEc);
    eclipseMonths.set(le.peak.date.toISOString().slice(0, 7), `Lunar Eclipse (${le.peak.date.toISOString().slice(0, 10)})`);
    tEc = Astronomy.MakeTime(new Date(se.peak.date.getTime() + 35 * 86_400_000));
  }

  for (let m = 0; m < 24; m += 1) {
    const dt = new Date(Date.UTC(startDt.getUTCFullYear(), startDt.getUTCMonth() + m, 15, 12, 0, 0));
    const tMs = dt.getTime();
    const monthIso = dt.toISOString().slice(0, 7);
    const path = findActiveDashaPath(chart.vimshottari, tMs);
    const md = (path[0]?.lord ?? 'Sun') as NineGrahaId;
    const ad = (path[1]?.lord ?? md) as NineGrahaId;
    const pd = (path[2]?.lord ?? ad) as NineGrahaId;

    const pdHouses = new Set(getLordHouses(chart, pd));
    const adHouses = new Set(getLordHouses(chart, ad));
    const jupSign = siderealSignAtMs(tMs, Astronomy.Body.Jupiter, chart.settings.ayanamsa);
    const jupHouse = ((jupSign - chart.ascendant.signIndex + 12) % 12) + 1;
    const satSign = siderealSignAtMs(tMs, Astronomy.Body.Saturn, chart.settings.ayanamsa);
    const satHouse = ((satSign - chart.ascendant.signIndex + 12) % 12) + 1;

    const eclipseProximity = eclipseMonths.get(monthIso) ?? null;
    const ecPenalty = eclipseProximity ? -6 : 0;
    const baseBias = planetDashaBias(chart, pd) + planetDashaBias(chart, ad) * 0.5;

    const career = clamp(62 + baseBias + (pdHouses.has(10) || jupHouse === 10 ? 14 : 0) + (satHouse === 10 ? 6 : 0));
    const wealth = clamp(60 + baseBias + (pdHouses.has(2) || pdHouses.has(11) || jupHouse === 2 || jupHouse === 11 ? 15 : 0));
    const love = clamp(58 + baseBias + (pdHouses.has(7) || pdHouses.has(5) || jupHouse === 7 ? 15 : 0) + ecPenalty);
    const health = clamp(64 + baseBias * 0.5 - (pdHouses.has(6) || pdHouses.has(8) ? 12 : 0) + ecPenalty);
    const travel = clamp(56 + baseBias * 0.4 + (pdHouses.has(9) || pdHouses.has(12) || pdHouses.has(3) ? 16 : 0));
    const legal = clamp(50 + (pdHouses.has(6) || satHouse === 6 ? 12 : 0) + (eclipseProximity ? 10 : 0));

    rows.push({
      monthIso,
      pdLabel: `${md} → ${ad} → ${pd}`,
      eclipseProximity,
      career,
      wealth,
      love,
      health,
      travel,
      legal,
      driverEn: `PD ${pd} activates H${Array.from(pdHouses).join('/') || '—'}; Jupiter in H${jupHouse}, Saturn in H${satHouse}${eclipseProximity ? ` · ${eclipseProximity}` : ''}.`,
      driverHi: `प्रत्यंतर ${pd} (भाव ${Array.from(pdHouses).join('/') || '—'}); गुरु भाव ${jupHouse}, शनि भाव ${satHouse}${eclipseProximity ? ` · ${eclipseProximity}` : ''}।`,
    });
  }

  return rows;
}
