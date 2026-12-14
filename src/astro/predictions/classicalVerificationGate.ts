import { calculateChart } from '../calculator';
import { SIGNS } from '../constants';
import { computeYoginiDasha, findActiveDashaPath } from '../dasha';
import { computeCharaDasha } from '../jaimini';
import { getLocalTodayIso } from '../time';
import type { ChartData, NineGrahaId } from '../types';

export interface BhangaD9Item {
  planet: NineGrahaId;
  d1Dignity: string;
  d9Dignity: string;
  status: 'neechabhanga' | 'd9_confirmed' | 'd9_weakened' | 'jupiter_relief' | 'combust_caution';
  noteEn: string;
  noteHi: string;
}

export interface MultiDashaConvergenceReport {
  dateIso: string;
  vimshottariLabel: string;
  yoginiLabel: string;
  charaDashaLabel: string;
  doubleTransitHouses: number[];
  highConfidenceHouses: number[];
  summaryEn: string;
  summaryHi: string;
}

export interface BirthTimeSensitivityReport {
  level: 'High' | 'Moderate' | 'Stable';
  d1DegInSign: number;
  d9MarginDeg: number;
  d10MarginDeg: number;
  warningEn: string;
  warningHi: string;
}

export interface BirthTimeRectificationCandidate {
  offsetMin: number;
  date: string;
  time: string;
  d1Lagna: string;
  d9Lagna: string;
  d10Lagna: string;
  score: number;
  reasonEn: string;
  reasonHi: string;
}

export interface BirthTimeRectificationResult {
  originalTime: string;
  candidates: BirthTimeRectificationCandidate[];
}

export interface ClassicalVerificationReport {
  bhangaItems: BhangaD9Item[];
  convergence: MultiDashaConvergenceReport;
  sensitivity: BirthTimeSensitivityReport;
}

const YOGINI_PLANET_MAP: Record<string, NineGrahaId> = {
  Mangala: 'Mars',
  Pingala: 'Sun',
  Dhanya: 'Jupiter',
  Bhramari: 'Mars',
  Bhadrika: 'Mercury',
  Ulka: 'Saturn',
  Siddha: 'Venus',
  Sankata: 'Rahu',
};

function housesForPlanet(chart: ChartData, planetId: string): number[] {
  const ascIdx = chart.ascendant.signIndex;
  const out = new Set<number>();
  const p = chart.planets.find((x) => x.id === planetId);
  if (p) out.add(p.rasiHouseNumber);
  for (let h = 1; h <= 12; h++) {
    if (SIGNS[(ascIdx + h - 1) % 12].lord === planetId) out.add(h);
  }
  return Array.from(out);
}

export function evaluateBhangaAndD9Gate(chart: ChartData): BhangaD9Item[] {
  const items: BhangaD9Item[] = [];
  const d9 = chart.divisionalCharts?.D9;
  const moon = chart.planets.find((p) => p.id === 'Moon');
  const jup = chart.planets.find((p) => p.id === 'Jupiter');

  const jupAspectsHouse = (h: number) =>
    jup ? jup.rasiHouseNumber === h || [4, 6, 8].some((off) => ((jup.rasiHouseNumber - 1 + off) % 12) + 1 === h) : false;

  for (const p of chart.planets) {
    if (p.id === 'Asc') continue;
    const d9Placement = d9?.placements?.find((x) => x.id === p.id);
    const d9Dig = d9Placement?.dignity ?? 'Neutral';

    if (p.dignity === 'Debilitated') {
      const signLord = SIGNS[p.signIndex].lord;
      const signLordBody = chart.planets.find((x) => x.id === signLord);
      const lordInKendraFromLagna = signLordBody ? [1, 4, 7, 10].includes(signLordBody.rasiHouseNumber) : false;
      const lordInKendraFromMoon =
        signLordBody && moon
          ? [1, 4, 7, 10].includes(((signLordBody.signIndex - moon.signIndex + 12) % 12) + 1)
          : false;
      const hasD9Lift = ['Exalted', 'Own Sign', 'Moolatrikona'].includes(d9Dig);

      if (lordInKendraFromLagna || lordInKendraFromMoon || hasD9Lift) {
        items.push({
          planet: p.id as NineGrahaId,
          d1Dignity: p.dignity,
          d9Dignity: d9Dig,
          status: 'neechabhanga',
          noteEn: `${p.id} is debilitated in D-1 (${p.signName}) but receives Neechabhanga (${hasD9Lift ? `strong in D-9: ${d9Dig}` : `dispositor ${signLord} in Kendra`}) — initial struggle turns into resilience.`,
          noteHi: `${p.id} D-1 (${p.signName}) में नीच हैं, परंतु नीचभंग राजयोग (${hasD9Lift ? `D-9 में ${d9Dig}` : `राशि स्वामी ${signLord} केंद्र में`}) से प्रारंभिक संघर्ष के बाद श्रेष्ठ फल देते हैं।`,
        });
      }
    } else if (['Exalted', 'Own Sign', 'Moolatrikona'].includes(p.dignity) && d9Dig === 'Debilitated') {
      items.push({
        planet: p.id as NineGrahaId,
        d1Dignity: p.dignity,
        d9Dignity: d9Dig,
        status: 'd9_weakened',
        noteEn: `${p.id} appears strong in D-1 (${p.dignity}) but is Debilitated in D-9 Navamsha — outward promise needs sustained effort to fructify.`,
        noteHi: `${p.id} D-1 में ${p.dignity} दिखते हैं, किंतु D-9 नवांश में नीच हैं — फल की पूर्ण सिद्धि के लिए निरंतर प्रयास आवश्यक है।`,
      });
    } else if (p.isVargottama || (['Exalted', 'Own Sign'].includes(p.dignity) && ['Exalted', 'Own Sign', 'Moolatrikona'].includes(d9Dig))) {
      items.push({
        planet: p.id as NineGrahaId,
        d1Dignity: p.dignity,
        d9Dignity: d9Dig,
        status: 'd9_confirmed',
        noteEn: `${p.id} is D-9 confirmed (${p.isVargottama ? 'Vargottama' : `${d1D9Label(p.dignity, d9Dig)}`}) — results manifest reliably in its Dasha.`,
        noteHi: `${p.id} D-9 नवांश से पुष्ट (${p.isVargottama ? 'वर्गोत्तम' : d9Dig}) हैं — इनकी दशा में परिणाम विश्वसनीय रूप से फलित होते हैं।`,
      });
    }

    if ([6, 8, 12].includes(p.rasiHouseNumber) && jup && p.id !== 'Jupiter' && jupAspectsHouse(p.rasiHouseNumber)) {
      items.push({
        planet: p.id as NineGrahaId,
        d1Dignity: p.dignity,
        d9Dignity: d9Dig,
        status: 'jupiter_relief',
        noteEn: `Jupiter aspects ${p.id} in House ${p.rasiHouseNumber} — classical Guru Drishti softens Dusthana friction.`,
        noteHi: `भाव ${p.rasiHouseNumber} में स्थित ${p.id} पर बृहस्पति की शुभ दृष्टि है — गुरु दृष्टि दोष के तीव्र प्रभाव को शांत करती है।`,
      });
    }

    if (p.isCombust) {
      items.push({
        planet: p.id as NineGrahaId,
        d1Dignity: p.dignity,
        d9Dignity: d9Dig,
        status: 'combust_caution',
        noteEn: `${p.id} is Combust (Asta) near Sun — external results may feel eclipsed unless supported by D-9 or benefic aspect.`,
        noteHi: `${p.id} सूर्य से अस्त हैं — इनके बाहरी परिणाम दब सकते हैं; D-9 व शुभ दृष्टि से सहायता देखें।`,
      });
    }
  }

  return items.slice(0, 8);
}

function d1D9Label(d1: string, d9: string): string {
  return `D-1 ${d1}, D-9 ${d9}`;
}

export function evaluateMultiDashaConvergence(chart: ChartData, targetDate?: string): MultiDashaConvergenceReport {
  const dateIso = targetDate || getLocalTodayIso(chart.input.timezone);
  const targetMs = Date.parse(`${dateIso}T12:00:00Z`) || Date.now();
  const ascIdx = chart.ascendant.signIndex;

  // 1. Vimshottari
  const vPath = findActiveDashaPath(chart.vimshottari, targetMs);
  const vMd = vPath[0]?.lord ?? 'Sun';
  const vAd = vPath[1]?.lord ?? vMd;
  const vHouses = new Set<number>([...housesForPlanet(chart, vMd), ...housesForPlanet(chart, vAd)]);

  // 2. Yogini
  const moon = chart.planets.find((p) => p.id === 'Moon')!;
  const yoginiPeriods = computeYoginiDasha(moon.longitude, chart.utcMs, chart.settings.dashaYearType ?? 'tropical');
  const yPath = findActiveDashaPath(yoginiPeriods, targetMs);
  const yMdName = yPath[0]?.lord ?? 'Mangala';
  const yAdName = yPath[1]?.lord ?? yMdName;
  const yMdPlanet = YOGINI_PLANET_MAP[yMdName] ?? 'Mars';
  const yAdPlanet = YOGINI_PLANET_MAP[yAdName] ?? 'Sun';
  const yHouses = new Set<number>([...housesForPlanet(chart, yMdPlanet), ...housesForPlanet(chart, yAdPlanet)]);

  // 3. Jaimini Chara Dasha
  const charaPeriods = computeCharaDasha(chart);
  const cMd = charaPeriods.find((p) => targetMs >= p.startMs && targetMs < p.endMs) ?? charaPeriods[0];
  const cAd = cMd?.children?.find((c) => targetMs >= c.startMs && targetMs < c.endMs) ?? cMd?.children?.[0];
  const cHouses = new Set<number>();
  if (cMd) cHouses.add(((cMd.signIndex - ascIdx + 12) % 12) + 1);
  if (cAd) cHouses.add(((cAd.signIndex - ascIdx + 12) % 12) + 1);

  // 4. K.N. Rao Double Transit (Jupiter + Saturn simultaneous aspect/occupancy from Lagna)
  const tChart = calculateChart(
    { ...chart.input, id: 'conv-transit', name: 'Transit', date: dateIso, time: '12:00:00' },
    chart.settings,
  );
  const tJup = tChart.planets.find((p) => p.id === 'Jupiter')!;
  const tSat = tChart.planets.find((p) => p.id === 'Saturn')!;
  const jupLagH = ((tJup.signIndex - ascIdx + 12) % 12) + 1;
  const satLagH = ((tSat.signIndex - ascIdx + 12) % 12) + 1;
  const jupHit = new Set<number>([0, 4, 6, 8].map((o) => ((jupLagH - 1 + o) % 12) + 1));
  const satHit = new Set<number>([0, 2, 6, 9].map((o) => ((satLagH - 1 + o) % 12) + 1));
  const doubleTransitHouses = Array.from(jupHit).filter((h) => satHit.has(h)).sort((a, b) => a - b);

  // Houses confirmed by >= 2 systems (Vimshottari, Yogini, Chara, Double Transit)
  const highConfidenceHouses: number[] = [];
  for (let h = 1; h <= 12; h++) {
    let votes = 0;
    if (vHouses.has(h)) votes += 1;
    if (yHouses.has(h)) votes += 1;
    if (cHouses.has(h)) votes += 1;
    if (doubleTransitHouses.includes(h)) votes += 1;
    if (votes >= 2) highConfidenceHouses.push(h);
  }

  const vimshottariLabel = `${vMd} → ${vAd}`;
  const yoginiLabel = `${yMdName} (${yMdPlanet}) → ${yAdName} (${yAdPlanet})`;
  const charaDashaLabel = `${cMd?.signName ?? '—'} → ${cAd?.signName ?? '—'}`;

  const summaryEn = `Multi-Dasha Convergence (${dateIso}): Vimshottari [${vimshottariLabel}], Yogini [${yoginiLabel}], Chara [${charaDashaLabel}]. Double Transit (Jupiter+Saturn): H${doubleTransitHouses.join(', H') || '—'}. High-confidence houses (≥2 systems agree): ${highConfidenceHouses.map((h) => `H${h}`).join(', ') || 'None'}.`;
  const summaryHi = `त्रि-दशा सत्यापन (${dateIso}): विंशोत्तरी [${vimshottariLabel}], योगिनी [${yoginiLabel}], चर दशा [${charaDashaLabel}]। गुरु+शनि दोहरा गोचर: ${doubleTransitHouses.map((h) => `${h}वाँ`).join(', ') || '—'}। उच्च-विश्वास सक्रिय भाव (≥2 प्रणालियाँ सहमत): ${highConfidenceHouses.map((h) => `${h}वाँ`).join(', ') || 'कोई नहीं'}।`;

  return {
    dateIso,
    vimshottariLabel,
    yoginiLabel,
    charaDashaLabel,
    doubleTransitHouses,
    highConfidenceHouses,
    summaryEn,
    summaryHi,
  };
}

export function evaluateBirthTimeSensitivity(chart: ChartData): BirthTimeSensitivityReport {
  const ascLon = chart.ascendant.longitude;
  const d1DegInSign = Number((ascLon % 30).toFixed(2));
  const d1Margin = Math.min(d1DegInSign, 30 - d1DegInSign);

  const d9Span = 30 / 9; // 3.3333 deg
  const d9Pos = d1DegInSign % d9Span;
  const d9MarginDeg = Number(Math.min(d9Pos, d9Span - d9Pos).toFixed(2));

  const d10Span = 3; // 3.0 deg
  const d10Pos = d1DegInSign % d10Span;
  const d10MarginDeg = Number(Math.min(d10Pos, d10Span - d10Pos).toFixed(2));

  let level: BirthTimeSensitivityReport['level'] = 'Stable';
  if (d1Margin < 1.0 || d9MarginDeg < 0.35) {
    level = 'High';
  } else if (d1Margin < 2.5 || d9MarginDeg < 0.7 || d10MarginDeg < 0.4) {
    level = 'Moderate';
  }

  const warningEn =
    level === 'High'
      ? `High Birth-Time Sensitivity: D-1 Lagna is ${d1DegInSign}° in ${chart.ascendant.signName} (D-9 cusp margin ${d9MarginDeg}°). A ±2–5 min birth-time error can shift Navamsha (D-9) or D-10 Lagna and change predictions.`
      : level === 'Moderate'
        ? `Moderate Birth-Time Sensitivity: D-9 cusp margin is ${d9MarginDeg}° and D-10 margin is ${d10MarginDeg}°. Verify birth time within ±5 minutes for finest divisional timing.`
        : `Stable Birth Time: D-1 (${d1DegInSign}°), D-9 margin (${d9MarginDeg}°), and D-10 margin (${d10MarginDeg}°) are well inside sign boundaries.`;

  const warningHi =
    level === 'High'
      ? `उच्च जन्म-समय संवेदनशीलता: लग्न ${chart.ascendant.signName} में ${d1DegInSign}° पर है (D-9 सीमा अंतर ${d9MarginDeg}°)। ±2–5 मिनट के अंतर से नवांश (D-9) या D-10 लग्न बदल सकता है।`
      : level === 'Moderate'
        ? `मध्यम जन्म-समय संवेदनशीलता: D-9 सीमा अंतर ${d9MarginDeg}° व D-10 अंतर ${d10MarginDeg}° है। सटीक समय हेतु ±5 मिनट में समय सत्यापित रखें।`
        : `स्थिर जन्म समय: D-1 (${d1DegInSign}°), D-9 (${d9MarginDeg}°) और D-10 (${d10MarginDeg}°) राशि सीमाओं से सुरक्षित दूरी पर हैं।`;

  return {
    level,
    d1DegInSign,
    d9MarginDeg,
    d10MarginDeg,
    warningEn,
    warningHi,
  };
}

export function computeClassicalVerificationReport(chart: ChartData, targetDate?: string): ClassicalVerificationReport {
  return {
    bhangaItems: evaluateBhangaAndD9Gate(chart),
    convergence: evaluateMultiDashaConvergence(chart, targetDate),
    sensitivity: evaluateBirthTimeSensitivity(chart),
  };
}

function shiftDateAndTime(dateStr: string, timeStr: string, offsetMin: number): { date: string; time: string } {
  const [y, m, d] = dateStr.split('-').map((n) => parseInt(n, 10) || 0);
  const [hh, mm, ss] = timeStr.split(':').map((n) => parseInt(n, 10) || 0);
  const dt = new Date(Date.UTC(y, m - 1, d, hh, mm, ss) + offsetMin * 60_000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    date: `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`,
    time: `${pad(dt.getUTCHours())}:${pad(dt.getUTCMinutes())}:${pad(dt.getUTCSeconds())}`,
  };
}

export interface RectificationEventInput {
  dateIso: string;
  type: 'marriage' | 'career' | 'property' | 'education';
}

const EVENT_HOUSES: Record<RectificationEventInput['type'], number[]> = {
  marriage: [7, 2, 11],
  career: [10, 6, 11],
  property: [4, 11],
  education: [4, 5, 9],
};

export function rectifyBirthTimeFromEvents(
  chart: ChartData,
  events: RectificationEventInput[] = [],
): BirthTimeRectificationResult {
  const todayIso = getLocalTodayIso(chart.input.timezone);
  const candidates: BirthTimeRectificationCandidate[] = [];

  for (let offsetMin = -15; offsetMin <= 15; offsetMin += 1) {
    const shifted = shiftDateAndTime(chart.input.date, chart.input.time, offsetMin);
    const candChart = offsetMin === 0
      ? chart
      : calculateChart({ ...chart.input, date: shifted.date, time: shifted.time }, chart.settings);

    const d9AscSign = SIGNS[candChart.divisionalCharts.D9.lagnaSignIndex]?.name ?? '—';
    const d10AscSign = SIGNS[candChart.divisionalCharts.D10.lagnaSignIndex]?.name ?? '—';

    let score = 50;
    const matchedReasons: string[] = [];

    if (candChart.ascendant.isVargottama) {
      score += 8;
      matchedReasons.push('Vargottama Lagna');
    }

    const d1LordSign = SIGNS[candChart.ascendant.signIndex].lord;
    const d1Lord = candChart.planets.find((p) => p.id === d1LordSign);
    if (d1Lord && [1, 4, 5, 7, 9, 10].includes(d1Lord.rasiHouseNumber)) {
      score += 6;
    }

    const d9LordSign = SIGNS[candChart.divisionalCharts.D9.lagnaSignIndex].lord;
    const d9LordPlacement = candChart.divisionalCharts.D9.placements.find((p) => p.id === d9LordSign);
    if (d9LordPlacement && ['Exalted', 'Own Sign', 'Moolatrikona', 'Great Friend'].includes(d9LordPlacement.dignity)) {
      score += 7;
      matchedReasons.push(`Strong D-9 Lord (${d9LordPlacement.dignity})`);
    }

    const activeEvents = events.length > 0 ? events : [{ dateIso: todayIso, type: 'career' as const }];
    for (const ev of activeEvents) {
      const conv = evaluateMultiDashaConvergence(candChart, ev.dateIso);
      const targetHouses = EVENT_HOUSES[ev.type];
      const hitHigh = targetHouses.filter((h) => conv.highConfidenceHouses.includes(h));
      const hitDouble = targetHouses.filter((h) => conv.doubleTransitHouses.includes(h));
      if (hitHigh.length > 0) {
        score += 14;
        matchedReasons.push(`${ev.type}: H${hitHigh.join('/')} convergence`);
      }
      if (hitDouble.length > 0) {
        score += 8;
      }
    }

    // Mild proximity tie-breaker toward reported birth time
    score += Math.max(0, 6 - Math.abs(offsetMin) * 0.3);

    const signPrefix = offsetMin > 0 ? `+${offsetMin}` : `${offsetMin}`;
    candidates.push({
      offsetMin,
      date: shifted.date,
      time: shifted.time,
      d1Lagna: candChart.ascendant.signName,
      d9Lagna: d9AscSign,
      d10Lagna: d10AscSign,
      score: Math.round(score),
      reasonEn: matchedReasons.length > 0 ? matchedReasons.join(' · ') : `Offset ${signPrefix}m (${candChart.ascendant.signName} / D9 ${d9AscSign})`,
      reasonHi: matchedReasons.length > 0 ? `${signPrefix}m: ${matchedReasons.join(' · ')}` : `अंतर ${signPrefix}m (${candChart.ascendant.signName} / D9 ${d9AscSign})`,
    });
  }

  candidates.sort((a, b) => b.score - a.score || Math.abs(a.offsetMin) - Math.abs(b.offsetMin));

  return {
    originalTime: chart.input.time,
    candidates: candidates.slice(0, 3),
  };
}
