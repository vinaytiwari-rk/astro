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
  multiFactorTrigger: boolean;
}

export interface ConfusionMetrics {
  tp: number;
  fp: number;
  fn: number;
  tn: number;
  precision: number | null;
  recall: number | null;
  specificity: number | null;
  balancedAccuracy: number | null;
  falsePositiveRate: number | null;
  precisionCi95: [number, number] | null;
  specificityCi95: [number, number] | null;
}

export interface RuleBenchmarkRow extends ConfusionMetrics {
  ruleName: string;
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
  precisionCi95: [number, number] | null;
  specificityCi95: [number, number] | null;
  multiFactorMetrics: ConfusionMetrics;
  ruleBenchmarks: RuleBenchmarkRow[];
  categoryMatrices: Array<{ category: string; count: number; metrics: ConfusionMetrics }>;
  chronologicalSplit: {
    cutoffYear: number;
    trainPrecision: number | null;
    testPrecision: number | null;
    trainBalancedAccuracy: number | null;
    testBalancedAccuracy: number | null;
  };
  threeWaySplit: {
    train: ConfusionMetrics; // < 1995
    validation: ConfusionMetrics; // 1995..2009
    test: ConfusionMetrics; // >= 2010
  };
  whyTnWasZeroNote: string;
  ruleFrequency: Array<{ rule: string; count: number }>;
  rows: BacktestEventRow[];
}

// 20 matched non-event control dates balanced across decades (1947-2024)
const NEGATIVE_CONTROL_DATES: ReadonlyArray<{
  id: string;
  title: string;
  eventStartUtc: string;
  latitude: number;
  longitude: number;
  timezoneId: string;
}> = [
  { id: 'ctrl-1951-03-17', title: 'Matched Non-Event Control (1951)', eventStartUtc: '1951-03-17T10:00:00Z', latitude: 28.6139, longitude: 77.209, timezoneId: 'Asia/Kolkata' },
  { id: 'ctrl-1956-11-09', title: 'Matched Non-Event Control (1956)', eventStartUtc: '1956-11-09T10:00:00Z', latitude: 28.6139, longitude: 77.209, timezoneId: 'Asia/Kolkata' },
  { id: 'ctrl-1963-08-22', title: 'Matched Non-Event Control (1963)', eventStartUtc: '1963-08-22T10:00:00Z', latitude: 28.6139, longitude: 77.209, timezoneId: 'Asia/Kolkata' },
  { id: 'ctrl-1968-09-18', title: 'Matched Non-Event Control (1968)', eventStartUtc: '1968-09-18T10:00:00Z', latitude: 28.6139, longitude: 77.209, timezoneId: 'Asia/Kolkata' },
  { id: 'ctrl-1973-02-11', title: 'Matched Non-Event Control (1973)', eventStartUtc: '1973-02-11T10:00:00Z', latitude: 28.6139, longitude: 77.209, timezoneId: 'Asia/Kolkata' },
  { id: 'ctrl-1977-05-09', title: 'Matched Non-Event Control (1977)', eventStartUtc: '1977-05-09T10:00:00Z', latitude: 28.6139, longitude: 77.209, timezoneId: 'Asia/Kolkata' },
  { id: 'ctrl-1981-07-19', title: 'Matched Non-Event Control (1981)', eventStartUtc: '1981-07-19T10:00:00Z', latitude: 40.7128, longitude: -74.006, timezoneId: 'America/New_York' },
  { id: 'ctrl-1986-02-14', title: 'Matched Non-Event Control (1986)', eventStartUtc: '1986-02-14T10:00:00Z', latitude: 40.7128, longitude: -74.006, timezoneId: 'America/New_York' },
  { id: 'ctrl-1992-04-28', title: 'Matched Non-Event Control (1992)', eventStartUtc: '1992-04-28T10:00:00Z', latitude: 51.5074, longitude: -0.1278, timezoneId: 'Europe/London' },
  { id: 'ctrl-1996-06-21', title: 'Matched Non-Event Control (1996)', eventStartUtc: '1996-06-21T10:00:00Z', latitude: 51.5074, longitude: -0.1278, timezoneId: 'Europe/London' },
  { id: 'ctrl-1999-10-12', title: 'Matched Non-Event Control (1999)', eventStartUtc: '1999-10-12T10:00:00Z', latitude: 28.6139, longitude: 77.209, timezoneId: 'Asia/Kolkata' },
  { id: 'ctrl-2003-07-08', title: 'Matched Non-Event Control (2003)', eventStartUtc: '2003-07-08T10:00:00Z', latitude: 28.6139, longitude: 77.209, timezoneId: 'Asia/Kolkata' },
  { id: 'ctrl-2006-05-14', title: 'Matched Non-Event Control (2006)', eventStartUtc: '2006-05-14T10:00:00Z', latitude: 28.6139, longitude: 77.209, timezoneId: 'Asia/Kolkata' },
  { id: 'ctrl-2009-09-03', title: 'Matched Non-Event Control (2009)', eventStartUtc: '2009-09-03T10:00:00Z', latitude: 40.7128, longitude: -74.006, timezoneId: 'America/New_York' },
  { id: 'ctrl-2012-03-11', title: 'Matched Non-Event Control (2012)', eventStartUtc: '2012-03-11T10:00:00Z', latitude: 35.6762, longitude: 139.6503, timezoneId: 'Asia/Tokyo' },
  { id: 'ctrl-2014-08-19', title: 'Matched Non-Event Control (2014)', eventStartUtc: '2014-08-19T10:00:00Z', latitude: 28.6139, longitude: 77.209, timezoneId: 'Asia/Kolkata' },
  { id: 'ctrl-2016-12-07', title: 'Matched Non-Event Control (2016)', eventStartUtc: '2016-12-07T10:00:00Z', latitude: 51.5074, longitude: -0.1278, timezoneId: 'Europe/London' },
  { id: 'ctrl-2018-10-03', title: 'Matched Non-Event Control (2018)', eventStartUtc: '2018-10-03T10:00:00Z', latitude: 28.6139, longitude: 77.209, timezoneId: 'Asia/Kolkata' },
  { id: 'ctrl-2021-04-21', title: 'Matched Non-Event Control (2021)', eventStartUtc: '2021-04-21T10:00:00Z', latitude: 28.6139, longitude: 77.209, timezoneId: 'Asia/Kolkata' },
  { id: 'ctrl-2023-06-15', title: 'Matched Non-Event Control (2023)', eventStartUtc: '2023-06-15T10:00:00Z', latitude: 28.6139, longitude: 77.209, timezoneId: 'Asia/Kolkata' },
];

function safeRate(num: number, den: number): number | null {
  return den > 0 ? Number((num / den).toFixed(4)) : null;
}

function wilsonCi95(k: number, n: number): [number, number] | null {
  if (n <= 0) return null;
  const z = 1.96;
  const p = k / n;
  const denom = 1 + (z * z) / n;
  const center = (p + (z * z) / (2 * n)) / denom;
  const half = (z * Math.sqrt((p * (1 - p) + (z * z) / (4 * n)) / n)) / denom;
  return [Number(Math.max(0, center - half).toFixed(4)), Number(Math.min(1, center + half).toFixed(4))];
}

function computeConfusion(
  subset: BacktestEventRow[],
  predicate: (r: BacktestEventRow) => boolean,
): ConfusionMetrics {
  const pos = subset.filter((r) => r.isPositiveEvent);
  const neg = subset.filter((r) => !r.isPositiveEvent);
  const tp = pos.filter(predicate).length;
  const fn = pos.length - tp;
  const fp = neg.filter(predicate).length;
  const tn = neg.length - fp;
  const precision = safeRate(tp, tp + fp);
  const recall = safeRate(tp, tp + fn);
  const specificity = safeRate(tn, tn + fp);
  const balancedAccuracy =
    recall !== null && specificity !== null ? Number(((recall + specificity) / 2).toFixed(4)) : null;
  return {
    tp,
    fp,
    fn,
    tn,
    precision,
    recall,
    specificity,
    balancedAccuracy,
    falsePositiveRate: safeRate(fp, fp + tn),
    precisionCi95: wilsonCi95(tp, tp + fp),
    specificityCi95: wilsonCi95(tn, tn + fp),
  };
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
      multiFactorTrigger: triggeredRules.length >= 2,
    };
  });

  const anyMetrics = computeConfusion(rows, (r) => r.verifiedTrigger);
  const multiFactorMetrics = computeConfusion(rows, (r) => r.multiFactorTrigger);

  const ruleBenchmarks: RuleBenchmarkRow[] = [
    'Navamsha (D9) 10H Stress',
    'Chaldean 4-8-9 Pattern',
    'Graha Yuddha (Planetary War)',
  ].map((ruleName) => ({
    ruleName,
    ...computeConfusion(rows, (r) => r.triggeredRules.includes(ruleName)),
  }));

  const negRows = rows.filter((r) => !r.isPositiveEvent);
  const categories = Array.from(new Set(rows.filter((r) => r.isPositiveEvent).map((r) => r.category)));
  const categoryMatrices = categories.map((category) => {
    const catPos = rows.filter((r) => r.isPositiveEvent && r.category === category);
    return {
      category,
      count: catPos.length,
      metrics: computeConfusion([...catPos, ...negRows], (r) => r.multiFactorTrigger),
    };
  });

  const trainSplit = computeConfusion(rows.filter((r) => Number(r.dateIso.slice(0, 4)) < cutoffYear), (r) => r.verifiedTrigger);
  const testSplit = computeConfusion(rows.filter((r) => Number(r.dateIso.slice(0, 4)) >= cutoffYear), (r) => r.verifiedTrigger);

  const threeWaySplit = {
    train: computeConfusion(rows.filter((r) => Number(r.dateIso.slice(0, 4)) < 1995), (r) => r.multiFactorTrigger),
    validation: computeConfusion(rows.filter((r) => {
      const y = Number(r.dateIso.slice(0, 4));
      return y >= 1995 && y <= 2009;
    }), (r) => r.multiFactorTrigger),
    test: computeConfusion(rows.filter((r) => Number(r.dateIso.slice(0, 4)) >= 2010), (r) => r.multiFactorTrigger),
  };

  const posRows = rows.filter((r) => r.isPositiveEvent);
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
    tp: anyMetrics.tp,
    fp: anyMetrics.fp,
    fn: anyMetrics.fn,
    tn: anyMetrics.tn,
    precision: anyMetrics.precision,
    recall: anyMetrics.recall,
    specificity: anyMetrics.specificity,
    balancedAccuracy: anyMetrics.balancedAccuracy,
    falsePositiveRate: anyMetrics.falsePositiveRate,
    precisionCi95: anyMetrics.precisionCi95,
    specificityCi95: anyMetrics.specificityCi95,
    multiFactorMetrics,
    ruleBenchmarks,
    categoryMatrices,
    chronologicalSplit: {
      cutoffYear,
      trainPrecision: trainSplit.precision,
      testPrecision: testSplit.precision,
      trainBalancedAccuracy: trainSplit.balancedAccuracy,
      testBalancedAccuracy: testSplit.balancedAccuracy,
    },
    threeWaySplit,
    whyTnWasZeroNote:
      'Under single-rule triggering (hitCount >= 1), broad daily diagnostic findings fire on virtually every calendar day, causing FP = all negative controls and TN = 0. Multi-factor conjunction/D9 filtering is evaluated separately in multiFactorMetrics.',
    ruleFrequency,
    rows,
  };
}
