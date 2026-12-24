import {
  compareTriggerAgainstHistoricalSeries,
  type AstroTriggerKey,
  type ContingencyComparisonMetrics,
} from '../comparison/mediniComparisonEngine';
import type {
  MediniEventCategory,
  MediniHistoricalEvent,
  MediniScientificIndicatorRecord,
} from '../events/historicalEventTypes';
import type { MediniSettings } from '../types';

export const MEDINI_BACKTESTS_STORAGE_KEY = 'av_medini_backtests_v1';

export interface SplitClassificationMetrics {
  sampleYears: number;
  tp: number;
  fp: number;
  fn: number;
  tn: number;
  baselineFrequency: number | null;
  precision: number | null;
  recall: number | null;
  specificity: number | null;
  balancedAccuracy: number | null;
  falsePositiveRate: number | null;
}

export interface MediniBacktestRun {
  backtestId: string;
  name: string;
  triggerKey: AstroTriggerKey;
  targetCategories: MediniEventCategory[];
  countryId: string;
  trainStartYear: number;
  trainEndYear: number;
  testStartYear: number;
  testEndYear: number;
  trainMetrics: SplitClassificationMetrics;
  testMetrics: SplitClassificationMetrics;
  fullComparison: ContingencyComparisonMetrics;
  smallSampleDisclosure: string;
  engineVersion: string;
  executedAtUtc: string;
}

function safeRate(num: number, den: number): number | null {
  if (den <= 0) return null;
  return Number((num / den).toFixed(4));
}

function summarizeSplit(metrics: ContingencyComparisonMetrics): SplitClassificationMetrics {
  const precision = safeRate(metrics.tp, metrics.tp + metrics.fp);
  const recall = safeRate(metrics.tp, metrics.tp + metrics.fn);
  const specificity = safeRate(metrics.tn, metrics.tn + metrics.fp);
  const balancedAccuracy =
    recall !== null && specificity !== null ? Number(((recall + specificity) / 2).toFixed(4)) : null;
  return {
    sampleYears: metrics.sampleYears,
    tp: metrics.tp,
    fp: metrics.fp,
    fn: metrics.fn,
    tn: metrics.tn,
    baselineFrequency: metrics.overallBaseRate,
    precision,
    recall,
    specificity,
    balancedAccuracy,
    falsePositiveRate: safeRate(metrics.fp, metrics.fp + metrics.tn),
  };
}

/**
 * Executes a strict chronological out-of-sample backtest (Train window strictly precedes Test window)
 * against deduplicated Phase 6 events and empirical scientific indicators.
 */
export function runMediniChronologicalBacktest(params: {
  name: string;
  triggerKey: AstroTriggerKey;
  triggerLabel: string;
  targetCategories: MediniEventCategory[];
  countryId: string;
  trainStartYear: number;
  trainEndYear: number;
  testStartYear: number;
  testEndYear: number;
  settings: MediniSettings;
  events: ReadonlyArray<MediniHistoricalEvent>;
  indicators?: ReadonlyArray<MediniScientificIndicatorRecord>;
  indicatorCode?: string;
  indicatorThreshold?: number;
  executedAtUtc?: string;
}): MediniBacktestRun {
  if (params.trainStartYear > params.trainEndYear) {
    throw new Error('Invalid training window: trainStartYear cannot exceed trainEndYear.');
  }
  if (params.testStartYear > params.testEndYear) {
    throw new Error('Invalid test window: testStartYear cannot exceed testEndYear.');
  }
  if (params.trainEndYear >= params.testStartYear) {
    throw new Error(
      `Lookahead violation blocked: trainEndYear (${params.trainEndYear}) must strictly precede testStartYear (${params.testStartYear}).`,
    );
  }

  const trainComp = compareTriggerAgainstHistoricalSeries({
    triggerKey: params.triggerKey,
    triggerLabel: params.triggerLabel,
    targetCategories: params.targetCategories,
    countryId: params.countryId,
    startYear: params.trainStartYear,
    endYear: params.trainEndYear,
    cutoffYear: params.testStartYear,
    settings: params.settings,
    events: params.events,
    indicators: params.indicators,
    indicatorCode: params.indicatorCode,
    indicatorThreshold: params.indicatorThreshold,
  });

  const testComp = compareTriggerAgainstHistoricalSeries({
    triggerKey: params.triggerKey,
    triggerLabel: params.triggerLabel,
    targetCategories: params.targetCategories,
    countryId: params.countryId,
    startYear: params.testStartYear,
    endYear: params.testEndYear,
    cutoffYear: params.testStartYear,
    settings: params.settings,
    events: params.events,
    indicators: params.indicators,
    indicatorCode: params.indicatorCode,
    indicatorThreshold: params.indicatorThreshold,
  });

  const fullComparison = compareTriggerAgainstHistoricalSeries({
    triggerKey: params.triggerKey,
    triggerLabel: params.triggerLabel,
    targetCategories: params.targetCategories,
    countryId: params.countryId,
    startYear: params.trainStartYear,
    endYear: params.testEndYear,
    cutoffYear: params.testStartYear,
    settings: params.settings,
    events: params.events,
    indicators: params.indicators,
    indicatorCode: params.indicatorCode,
    indicatorThreshold: params.indicatorThreshold,
  });

  const testMetrics = summarizeSplit(testComp);
  const trainMetrics = summarizeSplit(trainComp);

  const smallSampleDisclosure =
    testMetrics.sampleYears < 15
      ? `Out-of-sample test span (${testMetrics.sampleYears} years) is below 15 years — interpret Precision/Recall/FPR strictly as descriptive historical frequencies, not statistical proof.`
      : `Out-of-sample test span covers ${testMetrics.sampleYears} years with baseline event frequency ${
          testMetrics.baselineFrequency !== null ? `${(testMetrics.baselineFrequency * 100).toFixed(1)}%` : 'N/A'
        }.`;

  return {
    backtestId: `bt-${params.countryId.toLowerCase()}-${Date.now().toString(36)}`,
    name: params.name.trim() || `${params.triggerLabel} (${params.countryId})`,
    triggerKey: params.triggerKey,
    targetCategories: params.targetCategories,
    countryId: params.countryId,
    trainStartYear: params.trainStartYear,
    trainEndYear: params.trainEndYear,
    testStartYear: params.testStartYear,
    testEndYear: params.testEndYear,
    trainMetrics,
    testMetrics,
    fullComparison,
    smallSampleDisclosure,
    engineVersion: 'av-medini-calc-1.0.0',
    executedAtUtc: params.executedAtUtc ?? new Date().toISOString(),
  };
}

export function loadBacktestHistory(): MediniBacktestRun[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(MEDINI_BACKTESTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as MediniBacktestRun[];
    return Array.isArray(parsed)
      ? parsed.sort((a, b) => Date.parse(b.executedAtUtc) - Date.parse(a.executedAtUtc))
      : [];
  } catch {
    return [];
  }
}

export function saveBacktestRun(run: MediniBacktestRun): MediniBacktestRun[] {
  const existing = loadBacktestHistory();
  const next = [run, ...existing].slice(0, 40);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(MEDINI_BACKTESTS_STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore storage errors cleanly
  }
  return next;
}
