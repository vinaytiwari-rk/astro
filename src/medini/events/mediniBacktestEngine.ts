import { SIGNS } from '../../astro/constants';
import { getDivisionalSignIndex } from '../../astro/vargas';
import type { AyanamsaId, NodeMode } from '../../astro/types';
import { computeMediniSnapshot } from '../astronomy/mediniCalculationEngine';
import { evaluateMundaneChartDiagnostics } from '../classical/mundaneChartDiagnostics';
import { CURATED_HISTORICAL_EVENT_SEEDS } from './historicalEventBaseline';

export interface BacktestEventRow {
  id: string;
  title: string;
  category: string;
  dateIso: string;
  isPositiveEvent: boolean;
  lagnaSign: string;
  triggeredRules: string[];
  hitCount: number;
  verifiedTrigger: boolean;
}

export interface MediniBacktestScoreboard {
  totalEvaluated: number;
  positiveCount: number;
  negativeControlCount: number;
  triggeredEvents: number;
  hitRatePercent: number;
  tp: number;
  fp: number;
  fn: number;
  tn: number;
  precision: number | null;
  recall: number | null;
  specificity: number | null;
  balancedAccuracy: number | null;
  falsePositiveRate: number | null;
  chronologicalSplit: {
    cutoffYear: number;
    trainPrecision: number | null;
    testPrecision: number | null;
    trainBalancedAccuracy: number | null;
    testBalancedAccuracy: number | null;
  };
  ruleFrequency: Array<{ rule: string; count: number }>;
  rows: BacktestEventRow[];
}

const NEGATIVE_CONTROL_DATES: ReadonlyArray<{
  id: string;
  title: string;
  eventStartUtc: string;
  latitude: number;
  longitude: number;
  timezoneId: string;
}> = [
  { id: 'ctrl-1953-04-12', title: 'Matched Non-Event Control (1953)', eventStartUtc: '1953-04-12T10:00:00Z', latitude: 28.6139, longitude: 77.209, timezoneId: 'Asia/Kolkata' },
  { id: 'ctrl-1968-09-18', title: 'Matched Non-Event Control (1968)', eventStartUtc: '1968-09-18T10:00:00Z', latitude: 28.6139, longitude: 77.209, timezoneId: 'Asia/Kolkata' },
  { id: 'ctrl-1977-05-09', title: 'Matched Non-Event Control (1977)', eventStartUtc: '1977-05-09T10:00:00Z', latitude: 28.6139, longitude: 77.209, timezoneId: 'Asia/Kolkata' },
  { id: 'ctrl-1986-02-14', title: 'Matched Non-Event Control (1986)', eventStartUtc: '1986-02-14T10:00:00Z', latitude: 40.7128, longitude: -74.006, timezoneId: 'America/New_York' },
  { id: 'ctrl-1996-06-21', title: 'Matched Non-Event Control (1996)', eventStartUtc: '1996-06-21T10:00:00Z', latitude: 51.5074, longitude: -0.1278, timezoneId: 'Europe/London' },
  { id: 'ctrl-2003-07-08', title: 'Matched Non-Event Control (2003)', eventStartUtc: '2003-07-08T10:00:00Z', latitude: 28.6139, longitude: 77.209, timezoneId: 'Asia/Kolkata' },
  { id: 'ctrl-2012-03-11', title: 'Matched Non-Event Control (2012)', eventStartUtc: '2012-03-11T10:00:00Z', latitude: 35.6762, longitude: 139.6503, timezoneId: 'Asia/Tokyo' },
  { id: 'ctrl-2018-10-03', title: 'Matched Non-Event Control (2018)', eventStartUtc: '2018-10-03T10:00:00Z', latitude: 28.6139, longitude: 77.209, timezoneId: 'Asia/Kolkata' },
];

function safeRate(num: number, den: number): number | null {
  return den > 0 ? Number((num / den).toFixed(4)) : null;
}

export function runMediniHistoricalBacktest(params?: {
  ayanamsha?: AyanamsaId;
  nodeMode?: NodeMode;
  maxEvents?: number;
  cutoffYear?: number;
}): MediniBacktestScoreboard {
  const ayanamsha = params?.ayanamsha || 'lahiri';
  const nodeMode = params?.nodeMode || 'true';
  const cutoffYear = params?.cutoffYear ?? 2000;
  const posSeeds = CURATED_HISTORICAL_EVENT_SEEDS.slice(0, params?.maxEvents ?? 20).map((ev) => ({
    ...ev,
    isPositiveEvent: true,
  }));
  const negSeeds = NEGATIVE_CONTROL_DATES.slice(0, Math.min(NEGATIVE_CONTROL_DATES.length, posSeeds.length)).map((c) => ({
    ...c,
    category: 'negative_control',
    isPositiveEvent: false,
  }));
  const seeds = [...posSeeds, ...negSeeds];

  const ruleCounter = new Map<string, number>();
  const rows: BacktestEventRow[] = seeds.map((ev) => {
    const utcMs = Date.parse(ev.eventStartUtc);
    const snap = computeMediniSnapshot({
      utcMs: Number.isFinite(utcMs) ? utcMs : Date.UTC(2020, 0, 1),
      latitude: ev.latitude ?? 28.6139,
      longitude: ev.longitude ?? 77.209,
      timezone: ev.timezoneId || 'UTC',
      utcOffsetMinutes: 0,
      ayanamsha,
      nodeMode,
    });
    const diag = evaluateMundaneChartDiagnostics(snap, Number.isFinite(utcMs) ? utcMs : Date.UTC(2020, 0, 1));
    const triggeredRules: string[] = [];

    for (const f of diag.findings) {
      triggeredRules.push(f.titleEn.split('(')[0].trim());
    }
    if (diag.panchakam.isTravelRisk) {
      triggeredRules.push(diag.panchakam.nameEn.split('(')[0].trim());
    }
    if (diag.chaldeanDate.is489Alert) {
      triggeredRules.push('Chaldean 4-8-9 Pattern');
    }
    if (snap.grahaYuddhaActive.length > 0) {
      triggeredRules.push('Graha Yuddha (Planetary War)');
    }

    // D9 10H malefic check
    const lagnaD9 = getDivisionalSignIndex(snap.ascendantSidereal, 'D9');
    const d9Tenth = (lagnaD9 + 9) % 12;
    const d9Stress = snap.planets.some(
      (p) =>
        ['Saturn', 'Mars', 'Rahu', 'Ketu'].includes(p.id) &&
        getDivisionalSignIndex(p.siderealLongitude, 'D9') === d9Tenth,
    );
    if (d9Stress) triggeredRules.push('Navamsha (D9) 10H Stress');

    for (const r of triggeredRules) {
      ruleCounter.set(r, (ruleCounter.get(r) || 0) + 1);
    }

    return {
      id: ev.id ?? ev.title,
      title: ev.title,
      category: ev.category,
      dateIso: ev.eventStartUtc.slice(0, 10),
      isPositiveEvent: ev.isPositiveEvent,
      lagnaSign: SIGNS[snap.ascendantSignIndex].name,
      triggeredRules,
      hitCount: triggeredRules.length,
      verifiedTrigger: triggeredRules.length >= 1,
    };
  });

  const posRows = rows.filter((r) => r.isPositiveEvent);
  const negRows = rows.filter((r) => !r.isPositiveEvent);
  const tp = posRows.filter((r) => r.verifiedTrigger).length;
  const fn = posRows.length - tp;
  const fp = negRows.filter((r) => r.verifiedTrigger).length;
  const tn = negRows.length - fp;
  const precision = safeRate(tp, tp + fp);
  const recall = safeRate(tp, tp + fn);
  const specificity = safeRate(tn, tn + fp);
  const balancedAccuracy =
    recall !== null && specificity !== null ? Number(((recall + specificity) / 2).toFixed(4)) : null;
  const falsePositiveRate = safeRate(fp, fp + tn);

  const computeSplit = (subset: BacktestEventRow[]) => {
    const p = subset.filter((r) => r.isPositiveEvent);
    const n = subset.filter((r) => !r.isPositiveEvent);
    const sTp = p.filter((r) => r.verifiedTrigger).length;
    const sFn = p.length - sTp;
    const sFp = n.filter((r) => r.verifiedTrigger).length;
    const sTn = n.length - sFp;
    const sPrec = safeRate(sTp, sTp + sFp);
    const sRec = safeRate(sTp, sTp + sFn);
    const sSpec = safeRate(sTn, sTn + sFp);
    return {
      precision: sPrec,
      balancedAccuracy: sRec !== null && sSpec !== null ? Number(((sRec + sSpec) / 2).toFixed(4)) : null,
    };
  };
  const trainSplit = computeSplit(rows.filter((r) => Number(r.dateIso.slice(0, 4)) < cutoffYear));
  const testSplit = computeSplit(rows.filter((r) => Number(r.dateIso.slice(0, 4)) >= cutoffYear));

  const triggeredEvents = posRows.filter((r) => r.verifiedTrigger).length;
  const hitRatePercent = posRows.length > 0 ? Math.round((triggeredEvents / posRows.length) * 100) : 0;
  const ruleFrequency = Array.from(ruleCounter.entries())
    .map(([rule, count]) => ({ rule, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return {
    totalEvaluated: rows.length,
    positiveCount: posRows.length,
    negativeControlCount: negRows.length,
    triggeredEvents,
    hitRatePercent,
    tp,
    fp,
    fn,
    tn,
    precision,
    recall,
    specificity,
    balancedAccuracy,
    falsePositiveRate,
    chronologicalSplit: {
      cutoffYear,
      trainPrecision: trainSplit.precision,
      testPrecision: testSplit.precision,
      trainBalancedAccuracy: trainSplit.balancedAccuracy,
      testBalancedAccuracy: testSplit.balancedAccuracy,
    },
    ruleFrequency,
    rows,
  };
}
