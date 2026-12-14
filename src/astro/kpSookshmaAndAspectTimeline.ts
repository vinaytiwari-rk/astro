import * as Astronomy from 'astronomy-engine';
import { computeAyanamsaDeg } from './ephemeris';
import { computeKpReport } from './kp';
import { angularDiffDeg, normalizeDeg } from './time';
import type { ChartData, NineGrahaId } from './types';

export interface KpSookshmaRow {
  target: string;
  sign: string;
  signLord: string;
  starLord: NineGrahaId;
  subLord: NineGrahaId;
  subSubLord: NineGrahaId; // 3rd-tier Sookshma
}

export interface AspectOrbHit {
  dateTimeLocal: string;
  transitPlanet: string;
  natalTarget: string;
  aspectType: 'Conjunction (0°)' | 'Sextile (60°)' | 'Square (90°)' | 'Trine (120°)' | 'Opposition (180°)';
  orbDeg: number;
}

export interface KpSookshmaAndAspectReport {
  planets: KpSookshmaRow[];
  cusps: KpSookshmaRow[];
  aspectHits: AspectOrbHit[];
}

const VIM_ORDER: Array<{ lord: NineGrahaId; years: number }> = [
  { lord: 'Ketu', years: 7 },
  { lord: 'Venus', years: 20 },
  { lord: 'Sun', years: 6 },
  { lord: 'Moon', years: 10 },
  { lord: 'Mars', years: 7 },
  { lord: 'Rahu', years: 18 },
  { lord: 'Jupiter', years: 16 },
  { lord: 'Saturn', years: 19 },
  { lord: 'Mercury', years: 17 },
];

function computeSubSubLord(longitude: number, starLord: NineGrahaId): { subLord: NineGrahaId; subSubLord: NineGrahaId } {
  const nakSpan = 360 / 27;
  const posInNak = ((longitude % nakSpan) + nakSpan) % nakSpan;
  const startIdx = VIM_ORDER.findIndex((v) => v.lord === starLord);

  let cursor = 0;
  for (let i = 0; i < 9; i += 1) {
    const subItem = VIM_ORDER[(startIdx + i) % 9];
    const subSpan = (subItem.years / 120) * nakSpan;
    if (posInNak <= cursor + subSpan + 1e-9 || i === 8) {
      const posInSub = Math.max(0, posInNak - cursor);
      const sslStartIdx = VIM_ORDER.findIndex((v) => v.lord === subItem.lord);
      let sslCursor = 0;
      for (let j = 0; j < 9; j += 1) {
        const sslItem = VIM_ORDER[(sslStartIdx + j) % 9];
        const sslSpan = (sslItem.years / 120) * subSpan;
        if (posInSub <= sslCursor + sslSpan + 1e-9 || j === 8) {
          return { subLord: subItem.lord, subSubLord: sslItem.lord };
        }
        sslCursor += sslSpan;
      }
    }
    cursor += subSpan;
  }
  return { subLord: starLord, subSubLord: starLord };
}

const ASPECT_ANGLES: Array<{ deg: number; label: AspectOrbHit['aspectType'] }> = [
  { deg: 0, label: 'Conjunction (0°)' },
  { deg: 60, label: 'Sextile (60°)' },
  { deg: 90, label: 'Square (90°)' },
  { deg: 120, label: 'Trine (120°)' },
  { deg: 180, label: 'Opposition (180°)' },
];

export function computeKpSookshmaAndAspects(
  chart: ChartData,
  startUtcMs: number = Date.now(),
  scanDays: number = 14,
): KpSookshmaAndAspectReport {
  const planets: KpSookshmaRow[] = chart.planets
    .filter((p) => ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'].includes(p.id))
    .map((p) => {
      const { subLord, subSubLord } = computeSubSubLord(p.longitude, p.nakshatraLord);
      return {
        target: p.id,
        sign: p.signName,
        signLord: p.signLord,
        starLord: p.nakshatraLord,
        subLord,
        subSubLord,
      };
    });

  const kpRep = computeKpReport(chart);
  const cusps: KpSookshmaRow[] = kpRep.cusps.map((c) => ({
    target: `Cusp ${c.house}`,
    sign: c.signName,
    signLord: c.signLord,
    starLord: c.starLord,
    subLord: c.subLord,
    subSubLord: c.subSubLord,
  }));

  const natalTargets: Array<{ name: string; lon: number }> = [
    { name: 'Asc (Cusp 1)', lon: chart.ascendant.longitude },
    { name: 'Cusp 7', lon: kpRep.cusps[6]?.longitude ?? normalizeDeg(chart.ascendant.longitude + 180) },
    { name: 'Cusp 10', lon: kpRep.cusps[9]?.longitude ?? normalizeDeg(chart.ascendant.longitude + 270) },
  ];

  const bodies: Array<{ id: string; body: Astronomy.Body }> = [
    { id: 'Sun', body: Astronomy.Body.Sun },
    { id: 'Moon', body: Astronomy.Body.Moon },
    { id: 'Mars', body: Astronomy.Body.Mars },
    { id: 'Venus', body: Astronomy.Body.Venus },
  ];

  const aspectHits: AspectOrbHit[] = [];
  const stepMs = 6 * 3600_000;
  const totalSteps = Math.max(8, Math.min(120, Math.floor((scanDays * 24) / 6)));

  for (let i = 0; i <= totalSteps; i += 1) {
    const tMs = startUtcMs + i * stepMs;
    const astroTime = Astronomy.MakeTime(new Date(tMs));
    const ayan = computeAyanamsaDeg(astroTime, chart.settings.ayanamsa);
    const loc = new Date(tMs + chart.offsetMinutesUsed * 60_000);
    const pad = (n: number) => String(n).padStart(2, '0');
    const dtStr = `${loc.getUTCFullYear()}-${pad(loc.getUTCMonth() + 1)}-${pad(loc.getUTCDate())} ${pad(loc.getUTCHours())}:00`;

    for (const b of bodies) {
      const vec = Astronomy.GeoVector(b.body, astroTime, true);
      const sid = normalizeDeg(Astronomy.Ecliptic(vec).elon - ayan);

      for (const nt of natalTargets) {
        const diff = angularDiffDeg(sid, nt.lon);
        for (const asp of ASPECT_ANGLES) {
          const orb = Math.abs(diff - asp.deg);
          if (orb <= 1.0) {
            const keyPrev = aspectHits[aspectHits.length - 1];
            if (!keyPrev || keyPrev.transitPlanet !== b.id || keyPrev.aspectType !== asp.label) {
              aspectHits.push({
                dateTimeLocal: dtStr,
                transitPlanet: b.id,
                natalTarget: nt.name,
                aspectType: asp.label,
                orbDeg: Number(orb.toFixed(2)),
              });
            }
          }
        }
      }
    }
  }

  return {
    planets,
    cusps,
    aspectHits: aspectHits.slice(0, 25),
  };
}
