/**
 * astroSeekSuite.ts — High-value Astro-Seek-parity tools using astronomy-engine:
 * 1. ChatGPT / AI Plain-Text Chart Data Export
 * 2. Digital iCal (.ics) Export for planetary ingresses & retrograde/direct stations
 * 3. Dispositor Tree & Final Dispositor / Mutual Reception detector
 * 4. Composite (Midpoint) & Davison Relationship helpers + Lunar / Saturn Return finder
 * 5. Void-of-Course (VOC) Moon detector
 * 6. Solar & Lunar Eclipse calendar (astronomy-engine) mapped to natal houses
 * 7. Mean Black Moon Lilith & 16 Major Fixed Stars conjunction checker
 */

import * as Astronomy from 'astronomy-engine';
import { NINE_GRAHAS, SEVEN_PLANETS, SIGNS } from './constants';
import { findActiveDashaPath } from './dasha';
import { computeAyanamsaDeg, getTropicalPosition } from './ephemeris';
import { formatLocalDateTimeFromUtc, normalizeDeg } from './time';
import { computeFutureTransitIngressesAndStations } from './transitIngressCalendar';
import type { ChartData, NineGrahaId, PlanetId, SevenPlanetId } from './types';

function mod12(n: number): number {
  return ((n % 12) + 12) % 12;
}

function houseBetween(fromSign: number, toSign: number): number {
  return ((toSign - fromSign + 12) % 12) + 1;
}

function shortestAngleDiff(a: number, b: number): number {
  let d = ((b - a) % 360 + 360) % 360;
  if (d > 180) d -= 360;
  return d;
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. ChatGPT / AI Plain-Text Chart Data Export
// ─────────────────────────────────────────────────────────────────────────────

export function buildAiChartExportText(chart: ChartData): string {
  const lines: string[] = [];
  const tz = chart.input.timezone;
  const asc = chart.ascendant;
  const activeDasha = findActiveDashaPath(chart.vimshottari, Date.now());

  lines.push(`# AV Astro Vibe — Chart Data Export`);
  lines.push(`Name: ${chart.input.name}`);
  lines.push(`Birth: ${chart.input.date} ${chart.input.time} (${tz})`);
  lines.push(`Place: ${chart.input.city} (${chart.input.latitude.toFixed(4)}, ${chart.input.longitude.toFixed(4)})`);
  lines.push(`Ayanamsa: ${chart.settings.ayanamsa} (${chart.ayanamsaDeg.toFixed(4)}°) | Node: ${chart.settings.nodeMode}`);
  lines.push('');
  lines.push(`## Ascendant (Lagna)`);
  lines.push(`- ${asc.signName} ${asc.degreeInSign.toFixed(2)}° | Nakshatra: ${asc.nakshatraName} Pada ${asc.pada}`);
  lines.push('');
  lines.push(`## D1 Planetary Positions`);
  for (const p of chart.planets) {
    const h = houseBetween(asc.signIndex, p.signIndex);
    const flags = [
      p.isRetrograde ? 'R' : '',
      p.isCombust ? 'C' : '',
      p.dignity || '',
    ].filter(Boolean).join(', ');
    lines.push(`- ${p.id}: ${p.signName} ${p.degreeInSign.toFixed(2)}° (H${h}) | ${p.nakshatraName} P${p.pada}${flags ? ` [${flags}]` : ''}`);
  }
  lines.push('');
  lines.push(`## D9 (Navamsha) Positions`);
  const d9 = chart.divisionalCharts.D9;
  if (d9) {
    lines.push(`- D9 Lagna: ${SIGNS[d9.lagnaSignIndex].name}`);
    for (const pl of d9.placements) {
      if (pl.id === 'Asc') continue;
      lines.push(`- ${pl.id}: ${SIGNS[pl.signIndex].name} (H${houseBetween(d9.lagnaSignIndex, pl.signIndex)})`);
    }
  }
  lines.push('');
  if (activeDasha.length > 0) {
    lines.push(`## Active Vimshottari Dasha (Today)`);
    lines.push(`- ${activeDasha.map((d) => d.lord).join(' → ')}`);
    lines.push('');
  }
  if (chart.shadbala?.length > 0) {
    lines.push(`## Shadbala Ratios`);
    for (const s of chart.shadbala) {
      lines.push(`- ${s.planet}: ${s.totalRupas.toFixed(2)} Rupas (ratio ${s.ratio.toFixed(2)}x)`);
    }
    lines.push('');
  }
  if (chart.yogas?.length > 0) {
    lines.push(`## Active Classical Yogas (${chart.yogas.length})`);
    for (const y of chart.yogas.slice(0, 25)) {
      lines.push(`- ${y.name} (${y.category}, ${y.strength}): ${y.description}`);
    }
  }
  return lines.join('\n');
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. Digital iCal (.ics) Export
// ─────────────────────────────────────────────────────────────────────────────

function toIcsUtcStamp(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
}

export function buildTransitIcal(chart: ChartData, targetYear: number): string {
  const events = computeFutureTransitIngressesAndStations(chart, targetYear);
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AV Astro Vibe//Transit Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:AV Astro Vibe Transits ${targetYear} (${chart.input.name})`,
  ];

  for (const ev of events) {
    const start = toIcsUtcStamp(ev.timestampMs);
    const end = toIcsUtcStamp(ev.timestampMs + 3600_000);
    const summary =
      ev.eventType === 'ingress'
        ? `${ev.planet} enters ${ev.toSignName} (H${ev.houseFromLagna} Lagna / H${ev.houseFromMoon} Moon)`
        : ev.eventType === 'retrograde_station'
          ? `${ev.planet} turns Retrograde (R) in ${ev.toSignName}`
          : `${ev.planet} turns Direct (D) in ${ev.toSignName}`;
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${ev.id}@avastrovibe.app`);
    lines.push(`DTSTAMP:${start}`);
    lines.push(`DTSTART:${start}`);
    lines.push(`DTEND:${end}`);
    lines.push(`SUMMARY:${summary}`);
    lines.push(`DESCRIPTION:AV Astro Vibe (${chart.settings.ayanamsa}) — ${ev.dateIso} ${ev.timeLocal}`);
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. Dispositor Tree & Final Dispositor
// ─────────────────────────────────────────────────────────────────────────────

export interface DispositorNode {
  planet: SevenPlanetId;
  signName: string;
  dispositor: SevenPlanetId;
  chain: SevenPlanetId[];
  terminalType: 'final_dispositor' | 'mutual_reception' | 'cycle';
  terminalPlanets: SevenPlanetId[];
}

export interface DispositorTreeReport {
  nodes: DispositorNode[];
  finalDispositors: SevenPlanetId[];
  mutualReceptions: Array<[SevenPlanetId, SevenPlanetId]>;
}

export function computeDispositorTree(chart: ChartData): DispositorTreeReport {
  const dispMap = new Map<SevenPlanetId, SevenPlanetId>();
  const signNameMap = new Map<SevenPlanetId, string>();

  for (const pid of SEVEN_PLANETS) {
    const p = chart.planets.find((x) => x.id === pid);
    if (!p) continue;
    signNameMap.set(pid, p.signName);
    dispMap.set(pid, SIGNS[p.signIndex].lord);
  }

  const finalSet = new Set<SevenPlanetId>();
  const mutualKeys = new Set<string>();
  const mutualReceptions: Array<[SevenPlanetId, SevenPlanetId]> = [];
  const nodes: DispositorNode[] = [];

  for (const pid of SEVEN_PLANETS) {
    if (!dispMap.has(pid)) continue;
    const chain: SevenPlanetId[] = [pid];
    let cur = pid;
    let terminalType: DispositorNode['terminalType'] = 'cycle';
    let terminalPlanets: SevenPlanetId[] = [];

    for (let step = 0; step < 10; step += 1) {
      const next = dispMap.get(cur);
      if (!next) break;
      if (next === cur) {
        terminalType = 'final_dispositor';
        terminalPlanets = [cur];
        finalSet.add(cur);
        break;
      }
      const prevIdx = chain.indexOf(next);
      if (prevIdx !== -1) {
        const loop = chain.slice(prevIdx);
        terminalPlanets = loop;
        if (loop.length === 2) {
          terminalType = 'mutual_reception';
          const sorted = [...loop].sort() as [SevenPlanetId, SevenPlanetId];
          const key = sorted.join('-');
          if (!mutualKeys.has(key)) {
            mutualKeys.add(key);
            mutualReceptions.push(sorted);
          }
        } else {
          terminalType = 'cycle';
        }
        break;
      }
      chain.push(next);
      cur = next;
    }

    nodes.push({
      planet: pid,
      signName: signNameMap.get(pid) ?? '',
      dispositor: dispMap.get(pid)!,
      chain,
      terminalType,
      terminalPlanets,
    });
  }

  return {
    nodes,
    finalDispositors: Array.from(finalSet),
    mutualReceptions,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. Composite (Midpoint) & Davison Helpers + Lunar / Saturn Return
// ─────────────────────────────────────────────────────────────────────────────

export interface CompositeMidpointRow {
  body: 'Ascendant' | NineGrahaId;
  lonA: number;
  lonB: number;
  midpointLon: number;
  signIndex: number;
  signName: string;
  degreeInSign: number;
}

export function computeCompositeMidpoints(chartA: ChartData, chartB: ChartData): CompositeMidpointRow[] {
  const rows: CompositeMidpointRow[] = [];
  const add = (body: 'Ascendant' | NineGrahaId, a: number, b: number) => {
    const diff = shortestAngleDiff(a, b);
    const mid = normalizeDeg(a + diff / 2);
    const si = Math.floor(mid / 30);
    rows.push({
      body,
      lonA: a,
      lonB: b,
      midpointLon: mid,
      signIndex: si,
      signName: SIGNS[si].name,
      degreeInSign: mid % 30,
    });
  };

  add('Ascendant', chartA.ascendant.longitude, chartB.ascendant.longitude);
  for (const id of NINE_GRAHAS) {
    const pa = chartA.planets.find((p) => p.id === id);
    const pb = chartB.planets.find((p) => p.id === id);
    if (pa && pb) add(id, pa.longitude, pb.longitude);
  }
  return rows;
}

export function computeDavisonMidpointDetails(chartA: ChartData, chartB: ChartData): {
  utcIso: string;
  latitude: number;
  longitude: number;
} {
  const msA = Date.parse(chartA.utcIso);
  const msB = Date.parse(chartB.utcIso);
  const midMs = (msA + msB) / 2;
  const lat = (chartA.input.latitude + chartB.input.latitude) / 2;
  let dLon = chartB.input.longitude - chartA.input.longitude;
  if (dLon > 180) dLon -= 360;
  if (dLon < -180) dLon += 360;
  let lon = chartA.input.longitude + dLon / 2;
  if (lon > 180) lon -= 360;
  if (lon < -180) lon += 360;
  return { utcIso: new Date(midMs).toISOString(), latitude: lat, longitude: lon };
}

export interface PlanetaryReturnResult {
  planet: 'Moon' | 'Saturn' | 'Sun' | 'Jupiter';
  natalLongitude: number;
  returnTimestampMs: number;
  returnDateIso: string;
  returnTimeLocal: string;
}

export function findNextPlanetaryReturn(
  chart: ChartData,
  planet: 'Moon' | 'Saturn' | 'Sun' | 'Jupiter',
  fromMs: number = Date.now(),
): PlanetaryReturnResult | null {
  const natal = chart.planets.find((p) => p.id === planet);
  if (!natal) return null;
  const target = natal.longitude;
  const ayan = chart.settings.ayanamsa;
  const nodeMode = chart.settings.nodeMode;
  const tzOffset = chart.offsetMinutesUsed ?? 0;

  const lonAt = (ms: number) => {
    const t = new Astronomy.AstroTime(new Date(ms));
    const a = computeAyanamsaDeg(t, ayan);
    return normalizeDeg(getTropicalPosition(planet, t, nodeMode).lon - a);
  };

  const stepDays = planet === 'Moon' ? 1 : planet === 'Sun' ? 5 : 15;
  const maxDays = planet === 'Moon' ? 35 : planet === 'Sun' ? 380 : planet === 'Jupiter' ? 4800 : 11500;
  const stepMs = stepDays * 86_400_000;

  let prevMs = fromMs;
  let prevDiff = shortestAngleDiff(target, lonAt(prevMs));

  for (let d = stepDays; d <= maxDays; d += stepDays) {
    const curMs = fromMs + d * 86_400_000;
    const curDiff = shortestAngleDiff(target, lonAt(curMs));
    if (prevDiff < 0 && curDiff >= 0 && Math.abs(curDiff - prevDiff) < 120) {
      let lo = prevMs;
      let hi = curMs;
      for (let i = 0; i < 16; i += 1) {
        const mid = (lo + hi) / 2;
        if (shortestAngleDiff(target, lonAt(mid)) < 0) lo = mid;
        else hi = mid;
      }
      const exactMs = (lo + hi) / 2;
      const iso = formatLocalDateTimeFromUtc(exactMs, tzOffset);
      return {
        planet,
        natalLongitude: target,
        returnTimestampMs: exactMs,
        returnDateIso: iso.slice(0, 10),
        returnTimeLocal: iso.slice(11, 16),
      };
    }
    prevMs = curMs;
    prevDiff = curDiff;
  }
  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. Void-of-Course (VOC) Moon
// ─────────────────────────────────────────────────────────────────────────────

export interface VocMoonStatus {
  isVoidOfCourse: boolean;
  moonSignName: string;
  moonDegree: number;
  ingressDateIso: string;
  ingressTimeLocal: string;
  nextExactAspect: string | null;
}

export function computeVoidOfCourseMoon(
  chart: ChartData,
  atMs: number = Date.now(),
): VocMoonStatus {
  const ayan = chart.settings.ayanamsa;
  const nodeMode = chart.settings.nodeMode;
  const tzOffset = chart.offsetMinutesUsed ?? 0;
  const majors = [0, 60, 90, 120, 180];
  const others: PlanetId[] = ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];

  const lonAt = (id: PlanetId, ms: number) => {
    const t = new Astronomy.AstroTime(new Date(ms));
    const a = computeAyanamsaDeg(t, ayan);
    return normalizeDeg(getTropicalPosition(id, t, nodeMode).lon - a);
  };

  const moonStart = lonAt('Moon', atMs);
  const startSign = Math.floor(moonStart / 30);

  // Find Moon sign ingress (within next 60 hours)
  let ingressMs = atMs + 60 * 3600_000;
  const stepMs = 3600_000; // 1 hour
  for (let m = atMs + stepMs; m <= atMs + 62 * 3600_000; m += stepMs) {
    if (Math.floor(lonAt('Moon', m) / 30) !== startSign) {
      ingressMs = m;
      break;
    }
  }

  let nextExactAspect: string | null = null;
  for (let m = atMs; m < ingressMs; m += stepMs) {
    const m1 = lonAt('Moon', m);
    const m2 = lonAt('Moon', Math.min(m + stepMs, ingressMs));
    for (const op of others) {
      const p1 = lonAt(op, m);
      const p2 = lonAt(op, Math.min(m + stepMs, ingressMs));
      for (const ang of majors) {
        const d1 = shortestAngleDiff(m1, normalizeDeg(p1 + ang));
        const d2 = shortestAngleDiff(m2, normalizeDeg(p2 + ang));
        if ((d1 <= 0 && d2 >= 0) || (d1 >= 0 && d2 <= 0)) {
          if (Math.abs(d2 - d1) < 30) {
            const label = ang === 0 ? 'Conjunction' : ang === 60 ? 'Sextile' : ang === 90 ? 'Square' : ang === 120 ? 'Trine' : 'Opposition';
            nextExactAspect = `${label} (${ang}°) with ${op} at ${formatLocalDateTimeFromUtc(m, tzOffset).slice(11, 16)}`;
            break;
          }
        }
      }
      if (nextExactAspect) break;
    }
    if (nextExactAspect) break;
  }

  const ingIso = formatLocalDateTimeFromUtc(ingressMs, tzOffset);
  return {
    isVoidOfCourse: nextExactAspect === null,
    moonSignName: SIGNS[startSign].name,
    moonDegree: moonStart % 30,
    ingressDateIso: ingIso.slice(0, 10),
    ingressTimeLocal: ingIso.slice(11, 16),
    nextExactAspect,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. Solar & Lunar Eclipses (astronomy-engine) mapped to natal houses
// ─────────────────────────────────────────────────────────────────────────────

export interface UpcomingEclipse {
  type: 'Solar' | 'Lunar';
  kind: string;
  dateIso: string;
  timeLocal: string;
  timestampMs: number;
  signIndex: number;
  signName: string;
  degreeInSign: number;
  houseFromLagna: number;
  houseFromMoon: number;
}

export function computeUpcomingEclipses(
  chart: ChartData,
  fromMs: number = Date.now(),
  count: number = 6,
): UpcomingEclipse[] {
  const ayan = chart.settings.ayanamsa;
  const tzOffset = chart.offsetMinutesUsed ?? 0;
  const lagnaSign = chart.ascendant.signIndex;
  const moonSign = chart.planets.find((p) => p.id === 'Moon')?.signIndex ?? lagnaSign;
  const out: UpcomingEclipse[] = [];

  try {
    let sEc = Astronomy.SearchGlobalSolarEclipse(new Date(fromMs));
    for (let i = 0; i < count; i += 1) {
      const peakMs = sEc.peak.date.getTime();
      const a = computeAyanamsaDeg(sEc.peak, ayan);
      const sunLon = normalizeDeg(Astronomy.SunPosition(sEc.peak).elon - a);
      const si = Math.floor(sunLon / 30);
      const iso = formatLocalDateTimeFromUtc(peakMs, tzOffset);
      out.push({
        type: 'Solar',
        kind: String(sEc.kind),
        dateIso: iso.slice(0, 10),
        timeLocal: iso.slice(11, 16),
        timestampMs: peakMs,
        signIndex: si,
        signName: SIGNS[si].name,
        degreeInSign: sunLon % 30,
        houseFromLagna: houseBetween(lagnaSign, si),
        houseFromMoon: houseBetween(moonSign, si),
      });
      sEc = Astronomy.NextGlobalSolarEclipse(sEc.peak);
    }
  } catch {
    // ignore
  }

  try {
    let lEc = Astronomy.SearchLunarEclipse(new Date(fromMs));
    for (let i = 0; i < count; i += 1) {
      const peakMs = lEc.peak.date.getTime();
      const a = computeAyanamsaDeg(lEc.peak, ayan);
      const moonLon = normalizeDeg(Astronomy.EclipticGeoMoon(lEc.peak).lon - a);
      const si = Math.floor(moonLon / 30);
      const iso = formatLocalDateTimeFromUtc(peakMs, tzOffset);
      out.push({
        type: 'Lunar',
        kind: String(lEc.kind),
        dateIso: iso.slice(0, 10),
        timeLocal: iso.slice(11, 16),
        timestampMs: peakMs,
        signIndex: si,
        signName: SIGNS[si].name,
        degreeInSign: moonLon % 30,
        houseFromLagna: houseBetween(lagnaSign, si),
        houseFromMoon: houseBetween(moonSign, si),
      });
      lEc = Astronomy.NextLunarEclipse(lEc.peak);
    }
  } catch {
    // ignore
  }

  return out.sort((a, b) => a.timestampMs - b.timestampMs).slice(0, count * 2);
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. Mean Black Moon Lilith & 16 Major Fixed Stars
// ─────────────────────────────────────────────────────────────────────────────

const FIXED_STARS_J2000: Array<{ name: string; tropicalLonJ2000: number; magnitude: string; tradition: string }> = [
  { name: 'Alcyone (Pleiades)', tropicalLonJ2000: 60.0, magnitude: '2.9', tradition: 'Vision, grief & deep perception' },
  { name: 'Aldebaran', tropicalLonJ2000: 69.79, magnitude: '0.9', tradition: 'Royal Star of the East — integrity & leadership' },
  { name: 'Capella', tropicalLonJ2000: 81.86, magnitude: '0.1', tradition: 'Curiosity, honor & independence' },
  { name: 'Betelgeuse', tropicalLonJ2000: 88.75, magnitude: '0.5', tradition: 'Martial honor & sudden rise' },
  { name: 'Sirius', tropicalLonJ2000: 104.08, magnitude: '-1.5', tradition: 'Fame, guardianship & high ambition' },
  { name: 'Castor', tropicalLonJ2000: 110.24, magnitude: '1.6', tradition: 'Intellect, writing & dual mastery' },
  { name: 'Pollux', tropicalLonJ2000: 113.22, magnitude: '1.1', tradition: 'Boldness & strategic struggle' },
  { name: 'Procyon', tropicalLonJ2000: 115.79, magnitude: '0.4', tradition: 'Quick success & activity' },
  { name: 'Regulus', tropicalLonJ2000: 149.83, magnitude: '1.4', tradition: 'Royal Star of the North — authority & nobility' },
  { name: 'Denebola', tropicalLonJ2000: 171.62, magnitude: '2.1', tradition: 'Unconventional thought & critical insight' },
  { name: 'Spica (Chitra)', tropicalLonJ2000: 203.84, magnitude: '1.0', tradition: 'Brilliance, gifts, harmony & prosperity' },
  { name: 'Arcturus (Swati)', tropicalLonJ2000: 204.23, magnitude: '0.0', tradition: 'Pathfinder, innovation & wealth' },
  { name: 'Antares (Jyeshtha)', tropicalLonJ2000: 249.76, magnitude: '1.0', tradition: 'Royal Star of the West — intensity & courage' },
  { name: 'Vega', tropicalLonJ2000: 285.32, magnitude: '0.0', tradition: 'Charisma, artistry & idealism' },
  { name: 'Altair (Shravana)', tropicalLonJ2000: 301.78, magnitude: '0.8', tradition: 'Daring, ambition & swift ascent' },
  { name: 'Fomalhaut', tropicalLonJ2000: 333.86, magnitude: '1.2', tradition: 'Royal Star of the South — ideals & mysticism' },
];

export interface FixedStarReport {
  lilithSiderealLon: number;
  lilithSignName: string;
  lilithDegree: number;
  lilithHouse: number;
  stars: Array<{
    name: string;
    lon: number;
    signName: string;
    degreeInSign: number;
    magnitude: string;
    tradition: string;
    conjunctNatal: Array<{ planet: string; orb: number }>;
  }>;
}

export function computeFixedStarsAndLilith(chart: ChartData): FixedStarReport {
  const t = new Astronomy.AstroTime(new Date(chart.utcIso));
  const ayan = computeAyanamsaDeg(t, chart.settings.ayanamsa);
  const T = t.tt / 36525.0;

  // Mean Black Moon Lilith (mean lunar apogee, Meeus Ch. 47)
  const lilithTrop = normalizeDeg(
    83.3532465 + 4069.0137287 * T - 0.0103200 * T * T - (T * T * T) / 80053.0
  );
  const lilithSid = normalizeDeg(lilithTrop - ayan);
  const lilithSignIdx = Math.floor(lilithSid / 30);

  // Precession from J2000 to chart date (~50.29"/yr)
  const precessionDeg = (50.290966 * (t.tt / 365.25)) / 3600.0;

  const stars = FIXED_STARS_J2000.map((s) => {
    const tropNow = normalizeDeg(s.tropicalLonJ2000 + precessionDeg);
    const sidNow = normalizeDeg(tropNow - ayan);
    const si = Math.floor(sidNow / 30);
    const conjunctNatal: Array<{ planet: string; orb: number }> = [];

    for (const p of chart.planets) {
      const orb = Math.abs(shortestAngleDiff(sidNow, p.longitude));
      if (orb <= 1.5) conjunctNatal.push({ planet: p.id, orb: Number(orb.toFixed(2)) });
    }
    const ascOrb = Math.abs(shortestAngleDiff(sidNow, chart.ascendant.longitude));
    if (ascOrb <= 1.5) conjunctNatal.push({ planet: 'Ascendant', orb: Number(ascOrb.toFixed(2)) });

    return {
      name: s.name,
      lon: sidNow,
      signName: SIGNS[si].name,
      degreeInSign: sidNow % 30,
      magnitude: s.magnitude,
      tradition: s.tradition,
      conjunctNatal,
    };
  });

  return {
    lilithSiderealLon: lilithSid,
    lilithSignName: SIGNS[lilithSignIdx].name,
    lilithDegree: lilithSid % 30,
    lilithHouse: houseBetween(chart.ascendant.signIndex, lilithSignIdx),
    stars,
  };
}
