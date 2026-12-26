import * as Astronomy from 'astronomy-engine';
import { SIGNS } from './constants';
import { computeAyanamsaDeg } from './ephemeris';
import { normalizeDeg } from './time';
import type { ChartData, SevenPlanetId } from './types';

export interface ProgressedBody {
  id: SevenPlanetId | 'Asc';
  natalLon: number;
  progressedLon: number;
  progressedSign: string;
  solarArcLon: number;
  solarArcSign: string;
}

export interface AnnualProfectionResult {
  age: number;
  profectedHouse: number;
  profectedSign: string;
  lordOfYear: string;
  natalPlanetsInHouse: string[];
  summaryEn: string;
  summaryHi: string;
}

export interface ZodiacalReleasingPeriod {
  signName: string;
  lord: string;
  years: number;
  startAge: number;
  endAge: number;
  isPeakFromFortune: boolean;
  isLoosingOfBond: boolean;
}

export interface FirdariaPeriod {
  lord: string;
  years: number;
  startAge: number;
  endAge: number;
}

export interface MidpointHit {
  target: string;
  midpointPair: string;
  orbDeg: number;
}

export interface CompositeSummary {
  partnerName: string;
  compositeAscSign: string;
  compositeSunSign: string;
  compositeMoonSign: string;
  compositeVenusSign: string;
  verdictEn: string;
  verdictHi: string;
}

export interface WesternHellenisticProReport {
  ageYears: number;
  solarArcDeg: number;
  progressedBodies: ProgressedBody[];
  profection: AnnualProfectionResult;
  zrFortune: ZodiacalReleasingPeriod[];
  zrSpirit: ZodiacalReleasingPeriod[];
  firdaria: FirdariaPeriod[];
  midpoints90: MidpointHit[];
  composite: CompositeSummary | null;
}

const ZR_YEARS: Record<number, number> = {
  0: 15, // Aries
  1: 8,  // Taurus
  2: 20, // Gemini
  3: 25, // Cancer
  4: 19, // Leo
  5: 20, // Virgo
  6: 8,  // Libra
  7: 15, // Scorpio
  8: 12, // Sagittarius
  9: 27, // Capricorn
  10: 30, // Aquarius
  11: 12, // Pisces
};

function computeZrSequence(startSignIdx: number, fortuneSignIdx: number): ZodiacalReleasingPeriod[] {
  const out: ZodiacalReleasingPeriod[] = [];
  let age = 0;
  for (let i = 0; i < 12; i += 1) {
    const sIdx = (startSignIdx + i) % 12;
    const yrs = ZR_YEARS[sIdx];
    const houseFromFortune = ((sIdx - fortuneSignIdx + 12) % 12) + 1;
    out.push({
      signName: SIGNS[sIdx].name,
      lord: SIGNS[sIdx].lord,
      years: yrs,
      startAge: age,
      endAge: age + yrs,
      isPeakFromFortune: [1, 4, 7, 10].includes(houseFromFortune),
      isLoosingOfBond: i >= 8 && i <= 11 && age >= 65,
    });
    age += yrs;
  }
  return out;
}

function getProgressedLonTropical(body: Astronomy.Body, progTime: Astronomy.AstroTime): number {
  const vec = Astronomy.GeoVector(body, progTime, true);
  const ecl = Astronomy.Ecliptic(vec);
  return normalizeDeg(ecl.elon);
}

/**
 * Computes Secondary Progressions, Solar Arc Directions, Hellenistic Annual Profections,
 * Zodiacal Releasing (Fortune & Spirit), Firdaria, 90° Midpoint Trees, and optional Composite Chart.
 *
 * Western tropical progressions use tropical ecliptic longitudes (without subtracting sidereal ayanamsa).
 */
export function computeWesternHellenisticPro(
  chart: ChartData,
  partnerChart: ChartData | null = null,
  targetDateIso: string = new Date().toISOString().slice(0, 10),
): WesternHellenisticProReport {
  const targetMs = Date.parse(`${targetDateIso}T12:00:00.000Z`);
  const ageYears = Math.max(0, (targetMs - chart.utcMs) / (365.2425 * 86_400_000));
  const ageFloor = Math.floor(ageYears);

  // Secondary progression: 1 day after birth = 1 year of life (strictly tropical longitudes)
  const progMs = chart.utcMs + ageYears * 86_400_000;
  const progTime = Astronomy.MakeTime(new Date(progMs));
  const natalAyan = computeAyanamsaDeg(
    Astronomy.MakeTime(new Date(chart.utcMs)),
    chart.settings.ayanamsa,
  );
  const toTropical = (siderealLon: number) => normalizeDeg(siderealLon + natalAyan);

  const natalSun = chart.planets.find((p) => p.id === 'Sun')!;
  const natalSunTrop = toTropical(natalSun.longitude);
  const progSunLon = getProgressedLonTropical(Astronomy.Body.Sun, progTime);
  const solarArcDeg = normalizeDeg(progSunLon - natalSunTrop);

  const bodyDefs: Array<{ id: SevenPlanetId; body: Astronomy.Body }> = [
    { id: 'Sun', body: Astronomy.Body.Sun },
    { id: 'Moon', body: Astronomy.Body.Moon },
    { id: 'Mercury', body: Astronomy.Body.Mercury },
    { id: 'Venus', body: Astronomy.Body.Venus },
    { id: 'Mars', body: Astronomy.Body.Mars },
    { id: 'Jupiter', body: Astronomy.Body.Jupiter },
    { id: 'Saturn', body: Astronomy.Body.Saturn },
  ];

  const natalAscTrop = toTropical(chart.ascendant.longitude);
  const progressedBodies: ProgressedBody[] = [
    {
      id: 'Asc',
      natalLon: natalAscTrop,
      progressedLon: normalizeDeg(natalAscTrop + solarArcDeg),
      progressedSign: SIGNS[Math.floor(normalizeDeg(natalAscTrop + solarArcDeg) / 30)].name,
      solarArcLon: normalizeDeg(natalAscTrop + solarArcDeg),
      solarArcSign: SIGNS[Math.floor(normalizeDeg(natalAscTrop + solarArcDeg) / 30)].name,
    },
    ...bodyDefs.map((b) => {
      const natalLon = toTropical(chart.planets.find((p) => p.id === b.id)?.longitude ?? 0);
      const pLon = getProgressedLonTropical(b.body, progTime);
      const saLon = normalizeDeg(natalLon + solarArcDeg);
      return {
        id: b.id,
        natalLon,
        progressedLon: pLon,
        progressedSign: SIGNS[Math.floor(pLon / 30)].name,
        solarArcLon: saLon,
        solarArcSign: SIGNS[Math.floor(saLon / 30)].name,
      };
    }),
  ];

  // Hellenistic Annual Profection (using tropical Ascendant sign)
  const tropicalAscSignIdx = Math.floor(natalAscTrop / 30) % 12;
  const profectedHouse = (ageFloor % 12) + 1;
  const profSignIdx = (tropicalAscSignIdx + profectedHouse - 1) % 12;
  const profSign = SIGNS[profSignIdx];
  const natalPlanetsInHouse = chart.planets.filter((p) => p.houseNumber === profectedHouse).map((p) => p.id);

  // Lots of Fortune & Spirit (strictly tropical longitudes for ayanamsa independence)
  const moonLonTrop = toTropical(chart.planets.find((p) => p.id === 'Moon')!.longitude);
  const sunHouse = chart.planets.find((p) => p.id === 'Sun')!.houseNumber;
  const isDayBirth = sunHouse >= 7 && sunHouse <= 12;
  const fortuneLon = isDayBirth
    ? normalizeDeg(natalAscTrop + moonLonTrop - natalSunTrop)
    : normalizeDeg(natalAscTrop + natalSunTrop - moonLonTrop);
  const spiritLon = isDayBirth
    ? normalizeDeg(natalAscTrop + natalSunTrop - moonLonTrop)
    : normalizeDeg(natalAscTrop + moonLonTrop - natalSunTrop);

  const fortuneSignIdx = Math.floor(fortuneLon / 30) % 12;
  const spiritSignIdx = Math.floor(spiritLon / 30) % 12;

  const zrFortune = computeZrSequence(fortuneSignIdx, fortuneSignIdx);
  const zrSpirit = computeZrSequence(spiritSignIdx, fortuneSignIdx);

  // Firdaria (Diurnal vs Nocturnal)
  const firdariaOrder: Array<{ lord: string; years: number }> = isDayBirth
    ? [
        { lord: 'Sun', years: 10 },
        { lord: 'Venus', years: 8 },
        { lord: 'Mercury', years: 13 },
        { lord: 'Moon', years: 9 },
        { lord: 'Saturn', years: 11 },
        { lord: 'Jupiter', years: 12 },
        { lord: 'Mars', years: 7 },
        { lord: 'North Node', years: 3 },
        { lord: 'South Node', years: 2 },
      ]
    : [
        { lord: 'Moon', years: 9 },
        { lord: 'Saturn', years: 11 },
        { lord: 'Jupiter', years: 12 },
        { lord: 'Mars', years: 7 },
        { lord: 'Sun', years: 10 },
        { lord: 'Venus', years: 8 },
        { lord: 'Mercury', years: 13 },
        { lord: 'North Node', years: 3 },
        { lord: 'South Node', years: 2 },
      ];
  let fAge = 0;
  const firdaria: FirdariaPeriod[] = firdariaOrder.map((f) => {
    const row = { ...f, startAge: fAge, endAge: fAge + f.years };
    fAge += f.years;
    return row;
  });

  // 90° Cosmobiology Midpoint Trees (A = B/C within 1.5° on 90° dial)
  const pts = [
    { id: 'Asc', mod: chart.ascendant.longitude % 90 },
    ...chart.planets
      .filter((p) => ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].includes(p.id))
      .map((p) => ({ id: p.id, mod: p.longitude % 90 })),
  ];
  const midpoints90: MidpointHit[] = [];
  for (let i = 0; i < pts.length; i += 1) {
    for (let j = i + 1; j < pts.length; j += 1) {
      const mid = ((pts[i].mod + pts[j].mod) / 2) % 90;
      for (const t of pts) {
        if (t.id === pts[i].id || t.id === pts[j].id) continue;
        const orb = Math.min(Math.abs(t.mod - mid), 90 - Math.abs(t.mod - mid));
        if (orb <= 1.5) {
          midpoints90.push({
            target: t.id,
            midpointPair: `${pts[i].id}/${pts[j].id}`,
            orbDeg: Math.round(orb * 100) / 100,
          });
        }
      }
    }
  }

  // Optional Midpoint Composite Chart
  let composite: CompositeSummary | null = null;
  if (partnerChart) {
    const midLon = (a: number, b: number) => {
      const diff = normalizeDeg(b - a);
      return diff <= 180 ? normalizeDeg(a + diff / 2) : normalizeDeg(a + diff / 2 + 180);
    };
    const cAsc = midLon(chart.ascendant.longitude, partnerChart.ascendant.longitude);
    const cSun = midLon(
      chart.planets.find((p) => p.id === 'Sun')!.longitude,
      partnerChart.planets.find((p) => p.id === 'Sun')!.longitude,
    );
    const cMoon = midLon(
      chart.planets.find((p) => p.id === 'Moon')!.longitude,
      partnerChart.planets.find((p) => p.id === 'Moon')!.longitude,
    );
    const cVen = midLon(
      chart.planets.find((p) => p.id === 'Venus')!.longitude,
      partnerChart.planets.find((p) => p.id === 'Venus')!.longitude,
    );
    const ascS = SIGNS[Math.floor(cAsc / 30)].name;
    const sunS = SIGNS[Math.floor(cSun / 30)].name;
    const moonS = SIGNS[Math.floor(cMoon / 30)].name;
    const venS = SIGNS[Math.floor(cVen / 30)].name;
    composite = {
      partnerName: partnerChart.input.name,
      compositeAscSign: ascS,
      compositeSunSign: sunS,
      compositeMoonSign: moonS,
      compositeVenusSign: venS,
      verdictEn: `Composite ${ascS} Rising with Sun in ${sunS}, Moon in ${moonS}, Venus in ${venS} defines the shared bond identity.`,
      verdictHi: `संयुक्त (कम्पोज़िट) लग्न ${ascS}, सूर्य ${sunS}, चंद्र ${moonS} व शुक्र ${venS} इस संबंध की साझा प्रकृति दर्शाते हैं।`,
    };
  }

  return {
    ageYears: Math.round(ageYears * 10) / 10,
    solarArcDeg: Math.round(solarArcDeg * 100) / 100,
    progressedBodies,
    profection: {
      age: ageFloor,
      profectedHouse,
      profectedSign: profSign.name,
      lordOfYear: profSign.lord,
      natalPlanetsInHouse,
      summaryEn: `Age ${ageFloor} activates H${profectedHouse} (${profSign.name}). Lord of the Year: ${profSign.lord}.`,
      summaryHi: `आयु ${ageFloor} में भाव ${profectedHouse} (${profSign.name}) सक्रिय है। वर्षेश: ${profSign.lord}।`,
    },
    zrFortune,
    zrSpirit,
    firdaria,
    midpoints90: midpoints90.slice(0, 12),
    composite,
  };
}
