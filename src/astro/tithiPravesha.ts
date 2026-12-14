import * as Astronomy from 'astronomy-engine';
import { calculateChart } from './calculator';
import { SEVEN_PLANETS, SIGNS } from './constants';
import { angularDiffDeg, normalizeDeg } from './time';
import type { ChartData, NineGrahaId, SevenPlanetId } from './types';

export type TithiPraveshaMode = 'annual' | 'monthly' | 'daily';

export interface TithiAshtottariPeriod {
  lord: NineGrahaId;
  startIso: string;
  endIso: string;
  days: number;
  houseFromTpLagna: number;
  dignity: string;
}

export interface TripatakiVedhaItem {
  direction: 'East' | 'South' | 'West' | 'North';
  signs: string[];
  occupants: string[];
  vedhaStatus: 'Auspicious Support' | 'Malefic Vedha' | 'Balanced';
}

export interface TithiPraveshaReport {
  mode: TithiPraveshaMode;
  targetYear: number;
  targetMonth: number;
  natalTithiAngleDeg: number;
  natalTithiName: string;
  praveshaUtcIso: string;
  praveshaLocalDate: string;
  praveshaLocalTime: string;
  tpChart: ChartData;
  vaaraLord: SevenPlanetId;
  horaLord: SevenPlanetId;
  tpLagnaSign: string;
  tpLagnaLord: SevenPlanetId;
  tithiAshtottariDasha: TithiAshtottariPeriod[];
  tripatakiChakra: TripatakiVedhaItem[];
  summaryEn: string;
  summaryHi: string;
}

const WEEKDAY_LORDS: SevenPlanetId[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
const CHALDEAN_ORDER: SevenPlanetId[] = ['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon'];

const ASHTOTTARI_SEQUENCE: Array<{ lord: NineGrahaId; years: number }> = [
  { lord: 'Sun', years: 6 },
  { lord: 'Moon', years: 15 },
  { lord: 'Mars', years: 8 },
  { lord: 'Mercury', years: 17 },
  { lord: 'Saturn', years: 10 },
  { lord: 'Jupiter', years: 19 },
  { lord: 'Rahu', years: 12 },
  { lord: 'Venus', years: 21 },
];

function getSunMoonElongationDeg(utcMs: number): number {
  const time = Astronomy.MakeTime(new Date(utcMs));
  const sunVec = Astronomy.GeoVector(Astronomy.Body.Sun, time, true);
  const moonVec = Astronomy.GeoVector(Astronomy.Body.Moon, time, true);
  const sunLon = Astronomy.Ecliptic(sunVec).elon;
  const moonLon = Astronomy.Ecliptic(moonVec).elon;
  return normalizeDeg(moonLon - sunLon);
}

function signedAngleDiff(a: number, b: number): number {
  let d = ((a - b) % 360 + 540) % 360 - 180;
  return d;
}

function findExactElongationCrossing(approxUtcMs: number, targetElongationDeg: number, searchWindowDays: number): number {
  const stepMs = 6 * 3600_000; // 6-hour scan steps
  const startMs = approxUtcMs - searchWindowDays * 86400_000;
  const endMs = approxUtcMs + searchWindowDays * 86400_000;

  let bestT = approxUtcMs;
  let bestAbs = 999;

  for (let t = startMs; t <= endMs; t += stepMs) {
    const diff = Math.abs(signedAngleDiff(getSunMoonElongationDeg(t), targetElongationDeg));
    if (diff < bestAbs) {
      bestAbs = diff;
      bestT = t;
    }
  }

  // Binary / secant refinement within ±12 hours around bestT
  let lo = bestT - 12 * 3600_000;
  let hi = bestT + 12 * 3600_000;
  let dLo = signedAngleDiff(getSunMoonElongationDeg(lo), targetElongationDeg);

  for (let i = 0; i < 24; i += 1) {
    const mid = (lo + hi) / 2;
    const dMid = signedAngleDiff(getSunMoonElongationDeg(mid), targetElongationDeg);
    if (Math.abs(dMid) < 0.0001) {
      bestT = mid;
      break;
    }
    if ((dLo <= 0 && dMid <= 0) || (dLo >= 0 && dMid >= 0)) {
      lo = mid;
      dLo = dMid;
    } else {
      hi = mid;
    }
    bestT = mid;
  }

  return Math.round(bestT);
}

function utcMsToLocalDateAndTime(utcMs: number, offsetMinutes: number): { date: string; time: string } {
  const local = new Date(utcMs + offsetMinutes * 60_000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    date: `${local.getUTCFullYear()}-${pad(local.getUTCMonth() + 1)}-${pad(local.getUTCDate())}`,
    time: `${pad(local.getUTCHours())}:${pad(local.getUTCMinutes())}:${pad(local.getUTCSeconds())}`,
  };
}

function computeHoraLordAt(utcMs: number, offsetMinutes: number, vaaraLord: SevenPlanetId): SevenPlanetId {
  const local = new Date(utcMs + offsetMinutes * 60_000);
  const localHours = local.getUTCHours() + local.getUTCMinutes() / 60;
  // Approximate sunrise at 06:00 local solar time for planetary hour index
  const hoursSinceSunrise = ((localHours - 6) % 24 + 24) % 24;
  const horaIndex = Math.floor(hoursSinceSunrise);
  const startIdx = CHALDEAN_ORDER.indexOf(vaaraLord);
  return CHALDEAN_ORDER[(startIdx + horaIndex) % 7];
}

export function computeTripatakiFromChart(chart: ChartData): TripatakiVedhaItem[] {
  const ascSign = chart.ascendant.signIndex;
  const groups: Array<{ direction: TripatakiVedhaItem['direction']; offsets: number[] }> = [
    { direction: 'East', offsets: [0, 4, 8] },
    { direction: 'South', offsets: [1, 5, 9] },
    { direction: 'West', offsets: [2, 6, 10] },
    { direction: 'North', offsets: [3, 7, 11] },
  ];
  const benefics = new Set(['Jupiter', 'Venus', 'Mercury', 'Moon']);
  const malefics = new Set(['Saturn', 'Mars', 'Rahu', 'Ketu', 'Sun']);

  return groups.map((g) => {
    const signIdxs = g.offsets.map((off) => (ascSign + off) % 12);
    const signs = signIdxs.map((idx) => SIGNS[idx].name);
    const occPlanets = chart.planets.filter((p) => signIdxs.includes(p.signIndex));
    const benCount = occPlanets.filter((p) => benefics.has(p.id)).length;
    const malCount = occPlanets.filter((p) => malefics.has(p.id)).length;
    const vedhaStatus: TripatakiVedhaItem['vedhaStatus'] =
      benCount > malCount ? 'Auspicious Support' : malCount > benCount ? 'Malefic Vedha' : 'Balanced';
    return {
      direction: g.direction,
      signs,
      occupants: occPlanets.map((p) => `${p.id} (${p.signName})`),
      vedhaStatus,
    };
  });
}

export function computeTithiPravesha(
  chart: ChartData,
  targetYear: number,
  mode: TithiPraveshaMode = 'annual',
  targetMonth?: number,
): TithiPraveshaReport {
  const natalSun = chart.planets.find((p) => p.id === 'Sun')!;
  const natalMoon = chart.planets.find((p) => p.id === 'Moon')!;
  const natalTithiAngleDeg = normalizeDeg(natalMoon.longitude - natalSun.longitude);

  const [, birthMonthStr, birthDayStr] = chart.input.date.split('-');
  const birthMonth = parseInt(birthMonthStr, 10) || 1;
  const birthDay = parseInt(birthDayStr, 10) || 1;
  const monthToUse = mode === 'annual' ? birthMonth : (targetMonth ?? birthMonth);

  const approxUtcMs = Date.UTC(targetYear, monthToUse - 1, birthDay, 12, 0, 0) - chart.offsetMinutesUsed * 60_000;

  let targetAngle = natalTithiAngleDeg;
  let windowDays = 22;
  let totalSpanDays = 354.37; // lunar year

  if (mode === 'monthly') {
    windowDays = 16;
    totalSpanDays = 29.53;
  } else if (mode === 'daily') {
    // Daily Tithi-fraction return: match natal elongation modulo 12°
    const currentElong = getSunMoonElongationDeg(approxUtcMs);
    const natalRem = natalTithiAngleDeg % 12;
    const currentTithiIdx = Math.floor(currentElong / 12);
    targetAngle = normalizeDeg(currentTithiIdx * 12 + natalRem);
    windowDays = 2;
    totalSpanDays = 1;
  }

  const praveshaUtcMs = findExactElongationCrossing(approxUtcMs, targetAngle, windowDays);
  const { date: praveshaLocalDate, time: praveshaLocalTime } = utcMsToLocalDateAndTime(
    praveshaUtcMs,
    chart.offsetMinutesUsed,
  );

  const tpChart = calculateChart(
    {
      ...chart.input,
      id: `${chart.input.id}-tp-${mode}-${targetYear}`,
      name: `${chart.input.name} (Tithi Pravesha)`,
      date: praveshaLocalDate,
      time: praveshaLocalTime,
    },
    chart.settings,
  );

  const localDt = new Date(praveshaUtcMs + chart.offsetMinutesUsed * 60_000);
  const vaaraLord = WEEKDAY_LORDS[localDt.getUTCDay()];
  const horaLord = computeHoraLordAt(praveshaUtcMs, chart.offsetMinutesUsed, vaaraLord);
  const tpLagnaSign = tpChart.ascendant.signName;
  const tpLagnaLord = SIGNS[tpChart.ascendant.signIndex].lord;

  // Compressed Tithi Ashtottari Dasha starting from TP Moon's Nakshatra
  const tpMoon = tpChart.planets.find((p) => p.id === 'Moon')!;
  const startPlanetIdx = tpMoon.nakshatraIndex % 8;
  const totalAshtottariYears = 108;
  let cursorMs = praveshaUtcMs;
  const tithiAshtottariDasha: TithiAshtottariPeriod[] = [];

  for (let i = 0; i < 8; i += 1) {
    const seq = ASHTOTTARI_SEQUENCE[(startPlanetIdx + i) % 8];
    const spanDays = (seq.years / totalAshtottariYears) * totalSpanDays;
    const endMs = cursorMs + spanDays * 86400_000;
    const pBody = tpChart.planets.find((p) => p.id === seq.lord);
    tithiAshtottariDasha.push({
      lord: seq.lord,
      startIso: new Date(cursorMs).toISOString().slice(0, 10),
      endIso: new Date(endMs).toISOString().slice(0, 10),
      days: Number(spanDays.toFixed(1)),
      houseFromTpLagna: pBody?.rasiHouseNumber ?? 1,
      dignity: pBody?.dignity ?? 'Neutral',
    });
    cursorMs = endMs;
  }

  const tripatakiChakra = computeTripatakiFromChart(tpChart);
  const horaBody = tpChart.planets.find((p) => p.id === horaLord)!;
  const horaStrength = ['Exalted', 'Own Sign', 'Moolatrikona', 'Great Friend', 'Friend'].includes(horaBody.dignity)
    ? 'strong & auspicious'
    : 'mixed / needs steady effort';

  const summaryEn = `${mode.toUpperCase()} Tithi Pravesha (${praveshaLocalDate} ${praveshaLocalTime}): Lagna ${tpLagnaSign} (lord ${tpLagnaLord}), Vaara Lord ${vaaraLord}, Hora Lord ${horaLord} in House ${horaBody.rasiHouseNumber} (${horaBody.dignity}, ${horaStrength}).`;
  const summaryHi = `${mode === 'annual' ? 'वार्षिक' : mode === 'monthly' ? 'मासिक' : 'दैनिक'} तिथि प्रवेश (${praveshaLocalDate} ${praveshaLocalTime}): लग्न ${tpLagnaSign} (स्वामी ${tpLagnaLord}), वारेश ${vaaraLord}, होरेश ${horaLord} भाव ${horaBody.rasiHouseNumber} (${horaBody.dignity}) में स्थित हैं।`;

  // Ensure angularDiffDeg import is referenced cleanly
  void angularDiffDeg;
  void SEVEN_PLANETS;

  return {
    mode,
    targetYear,
    targetMonth: monthToUse,
    natalTithiAngleDeg: Number(natalTithiAngleDeg.toFixed(3)),
    natalTithiName: chart.panchang.tithi.name,
    praveshaUtcIso: new Date(praveshaUtcMs).toISOString(),
    praveshaLocalDate,
    praveshaLocalTime,
    tpChart,
    vaaraLord,
    horaLord,
    tpLagnaSign,
    tpLagnaLord,
    tithiAshtottariDasha,
    tripatakiChakra,
    summaryEn,
    summaryHi,
  };
}
