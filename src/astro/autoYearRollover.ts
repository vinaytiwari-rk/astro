import * as Astronomy from 'astronomy-engine';
import { SIGNS } from './constants';
import { computeAyanamsaDeg } from './ephemeris';
import { formatDateDmy, normalizeDeg } from './time';

export interface RollingTransitEvent {
  dateIso: string;
  dateDmy: string;
  planet: string;
  eventEn: string;
  eventHi: string;
  year: number;
}

export interface RollingEclipseSummary {
  dateIso: string;
  dateDmy: string;
  kind: 'Solar Eclipse' | 'Lunar Eclipse';
  signName: string;
  year: number;
}

export interface AutoYearRolloverContext {
  currentYear: number;
  nextYear: number;
  activeHeadlineYearsLabel: string; // e.g. "2026–2027" when near year-end, else "2026"
  isNearYearTransition: boolean; // true in Oct–Dec (within ~92 days of next year) or Jan (first 15 days)
  daysUntilNextYear: number;
  featuredYear: number; // nextYear when in Q4 transition, else currentYear
  upcomingYearEvents: RollingTransitEvent[];
  upcomingEclipses: RollingEclipseSummary[];
  makarSankrantiNextYearDmy: string;
  meshaSankrantiNextYearDmy: string;
}

function findNextSolarLongitudeDate(targetSiderealDeg: number, startDate: Date): Date {
  let cursorMs = startDate.getTime();
  // Coarse 2-day scan up to 400 days
  let prevDiff = 999;
  for (let i = 0; i <= 200; i += 1) {
    const t = Astronomy.MakeTime(new Date(cursorMs));
    const ayan = computeAyanamsaDeg(t, 'lahiri');
    const sunLon = normalizeDeg(Astronomy.SunPosition(t).elon - ayan);
    const diff = normalizeDeg(sunLon - targetSiderealDeg);
    if (i > 0 && prevDiff > 300 && diff < 60) {
      // Refine in 2-hour steps backward
      for (let h = 0; h <= 48; h += 2) {
        const probe = new Date(cursorMs - h * 3_600_000);
        const pt = Astronomy.MakeTime(probe);
        const pAyan = computeAyanamsaDeg(pt, 'lahiri');
        const pLon = normalizeDeg(Astronomy.SunPosition(pt).elon - pAyan);
        if (normalizeDeg(pLon - targetSiderealDeg) > 300) {
          return new Date(probe.getTime() + 3_600_000);
        }
      }
      return new Date(cursorMs);
    }
    prevDiff = diff;
    cursorMs += 2 * 86_400_000;
  }
  return startDate;
}

function scanSlowPlanetIngresses(startMs: number, endMs: number): RollingTransitEvent[] {
  const events: RollingTransitEvent[] = [];
  const bodies: Array<{ name: string; body: Astronomy.Body }> = [
    { name: 'Jupiter', body: Astronomy.Body.Jupiter },
    { name: 'Saturn', body: Astronomy.Body.Saturn },
  ];

  for (const b of bodies) {
    let prevSign = -1;
    for (let tMs = startMs; tMs <= endMs; tMs += 7 * 86_400_000) {
      const dt = new Date(tMs);
      const t = Astronomy.MakeTime(dt);
      const ayan = computeAyanamsaDeg(t, 'lahiri');
      const vec = Astronomy.GeoVector(b.body, t, true);
      const ecl = Astronomy.Ecliptic(vec);
      const sidLon = normalizeDeg(ecl.elon - ayan);
      const signIdx = Math.floor(sidLon / 30) % 12;
      if (prevSign !== -1 && signIdx !== prevSign) {
        const iso = dt.toISOString().slice(0, 10);
        const yr = dt.getUTCFullYear();
        events.push({
          dateIso: iso,
          dateDmy: formatDateDmy(iso),
          planet: b.name,
          eventEn: `${b.name} enters ${SIGNS[signIdx].name} (${SIGNS[signIdx].sanskrit})`,
          eventHi: `${b.name === 'Jupiter' ? 'गुरु' : 'शनि'} का ${SIGNS[signIdx].name} (${SIGNS[signIdx].sanskrit}) राशि में प्रवेश`,
          year: yr,
        });
      }
      prevSign = signIdx;
    }
  }
  return events.sort((a, b) => a.dateIso.localeCompare(b.dateIso));
}

function scanEclipsesInRange(startMs: number, endMs: number): RollingEclipseSummary[] {
  const out: RollingEclipseSummary[] = [];
  try {
    let se = Astronomy.SearchGlobalSolarEclipse(new Date(startMs));
    for (let i = 0; i < 6; i += 1) {
      const ms = se.peak.date.getTime();
      if (ms > endMs) break;
      const ayan = computeAyanamsaDeg(se.peak, 'lahiri');
      const sunLon = normalizeDeg(Astronomy.SunPosition(se.peak).elon - ayan);
      const iso = se.peak.date.toISOString().slice(0, 10);
      out.push({
        dateIso: iso,
        dateDmy: formatDateDmy(iso),
        kind: 'Solar Eclipse',
        signName: SIGNS[Math.floor(sunLon / 30) % 12].name,
        year: se.peak.date.getUTCFullYear(),
      });
      se = Astronomy.NextGlobalSolarEclipse(se.peak);
    }

    let le = Astronomy.SearchLunarEclipse(new Date(startMs));
    for (let i = 0; i < 6; i += 1) {
      const ms = le.peak.date.getTime();
      if (ms > endMs) break;
      const ayan = computeAyanamsaDeg(le.peak, 'lahiri');
      const sunLon = normalizeDeg(Astronomy.SunPosition(le.peak).elon - ayan);
      const moonLon = normalizeDeg(sunLon + 180);
      const iso = le.peak.date.toISOString().slice(0, 10);
      out.push({
        dateIso: iso,
        dateDmy: formatDateDmy(iso),
        kind: 'Lunar Eclipse',
        signName: SIGNS[Math.floor(moonLon / 30) % 12].name,
        year: le.peak.date.getUTCFullYear(),
      });
      le = Astronomy.NextLunarEclipse(le.peak);
    }
  } catch {
    // ignore ephemeris edge errors
  }
  return out.sort((a, b) => a.dateIso.localeCompare(b.dateIso));
}

/**
 * Automatically computes rolling Current Year & Upcoming Year astrological context.
 * When current year is ending (Oct–Dec), automatically promotes nextYear & computes
 * real astronomical Sankrantis, Jupiter/Saturn ingresses, and Eclipses for the upcoming year.
 */
export function getRollingAstroYearContext(now: Date = new Date()): AutoYearRolloverContext {
  const currentYear = now.getFullYear();
  const nextYear = currentYear + 1;
  const monthIdx = now.getMonth(); // 0..11
  const nextJan1 = new Date(nextYear, 0, 1, 0, 0, 0);
  const daysUntilNextYear = Math.max(0, Math.ceil((nextJan1.getTime() - now.getTime()) / 86_400_000));
  const isNearYearTransition = monthIdx >= 9 || (monthIdx === 0 && now.getDate() <= 15);
  const featuredYear = monthIdx >= 9 ? nextYear : currentYear;
  const activeHeadlineYearsLabel = isNearYearTransition ? `${currentYear}–${nextYear}` : `${currentYear}`;

  const rangeStart = now.getTime();
  const rangeEnd = Date.UTC(nextYear, 11, 31, 23, 59, 59);

  const makarDt = findNextSolarLongitudeDate(270, new Date(Date.UTC(nextYear, 0, 1)));
  const meshaDt = findNextSolarLongitudeDate(0, new Date(Date.UTC(nextYear, 3, 1)));

  return {
    currentYear,
    nextYear,
    activeHeadlineYearsLabel,
    isNearYearTransition,
    daysUntilNextYear,
    featuredYear,
    upcomingYearEvents: scanSlowPlanetIngresses(rangeStart, rangeEnd),
    upcomingEclipses: scanEclipsesInRange(rangeStart, rangeEnd),
    makarSankrantiNextYearDmy: formatDateDmy(makarDt.toISOString().slice(0, 10)),
    meshaSankrantiNextYearDmy: formatDateDmy(meshaDt.toISOString().slice(0, 10)),
  };
}
