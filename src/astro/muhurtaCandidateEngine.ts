import { calculateChart, DEFAULT_CALC_SETTINGS } from './calculator';
import { computeSunriseSunsetForLocalDay } from './ephemeris';
import { formatLocalTimeFromUtc } from './time';
import type { BirthInput, CalcSettings, ChartData } from './types';

/**
 * Canonical local-day candidate window scanner.
 *
 * It samples the complete daylight interval, detects changes in the supplied
 * purpose predicate, then bisects each state transition to one-minute
 * precision. The predicate is deliberately injected: source-backed
 * purpose-specific rules belong in the rule layer, not in this astronomy
 * interval primitive.
 *
 * A returned window is an evaluated interval, not a shastra certification.
 */
export interface MuhurtaCandidateEvaluation {
  eligible: boolean;
  score: number;
  reasons: string[];
  cautions: string[];
  /** Stable signature of every condition that can split a time window. */
  stateKey: string;
}

export interface MuhurtaCandidateWindow {
  startUtcMs: number;
  endUtcMs: number;
  startTimeLocal: string;
  endTimeLocal: string;
  startChart: ChartData;
  midpointChart: ChartData;
  score: number;
  reasons: string[];
  cautions: string[];
  sampleCount: number;
  boundaryPrecisionMinutes: number;
}

export interface MuhurtaDayScan {
  dateIso: string;
  sunriseUtcMs: number;
  sunsetUtcMs: number;
  sunriseLocal: string;
  sunsetLocal: string;
  windows: MuhurtaCandidateWindow[];
  rejectedIntervals: number;
  sampleStepMinutes: number;
  boundaryPrecisionMinutes: number;
}

export interface MuhurtaDayScanInput {
  dateIso: string;
  latitude: number;
  longitude: number;
  timezone: string;
  city?: string;
  settings?: CalcSettings;
  sampleStepMinutes?: number;
  boundaryPrecisionMinutes?: number;
  evaluate: (chart: ChartData, utcMs: number) => MuhurtaCandidateEvaluation;
}

// Cross-consumer LRU: Finder, Calendar and Constraint Solver often inspect
// the same place/date/instant. Reuse the astronomical ChartData, while always
// running each consumer's own rule predicate against that immutable chart.
// Keep a complete multi-day scan resident: 30-minute daylight samples for 90 days
// plus transition-refinement samples must not evict the first days before the
// next purpose reuses the same candidate timeline.
const SHARED_CHART_CACHE_LIMIT = 5000;
const sharedChartCache = new Map<string, ChartData>();

function stableSettingsKey(settings: CalcSettings): string {
  return Object.keys(settings).sort().map((key) => {
    const value = settings[key as keyof CalcSettings];
    return `${key}=${String(value)}`;
  }).join(';');
}

function sharedChartKey(input: Pick<MuhurtaDayScanInput, 'latitude' | 'longitude' | 'timezone' | 'city'>, settings: CalcSettings, utcMs: number): string {
  return [input.latitude, input.longitude, input.timezone, input.city ?? '', stableSettingsKey(settings), utcMs].join('|');
}

function getSharedChart(key: string, create: () => ChartData): ChartData {
  const cached = sharedChartCache.get(key);
  if (cached) {
    // Refresh insertion order for LRU eviction.
    sharedChartCache.delete(key);
    sharedChartCache.set(key, cached);
    return cached;
  }
  const chart = create();
  sharedChartCache.set(key, chart);
  if (sharedChartCache.size > SHARED_CHART_CACHE_LIMIT) {
    const oldest = sharedChartCache.keys().next().value;
    if (oldest !== undefined) sharedChartCache.delete(oldest);
  }
  return chart;
}

/** Clear shared candidate charts in tests or after an explicit settings reset. */
export function clearMuhurtaCandidateChartCache(): void {
  sharedChartCache.clear();
}

export function getMuhurtaCandidateChartCacheSize(): number {
  return sharedChartCache.size;
}

function localClockAt(utcMs: number, offsetMinutes: number): string {
  return formatLocalTimeFromUtc(utcMs, offsetMinutes).slice(0, 5);
}

function chartAt(
  dateIso: string,
  utcMs: number,
  offsetMinutes: number,
  input: Pick<MuhurtaDayScanInput, 'latitude' | 'longitude' | 'timezone' | 'city'>,
  settings: CalcSettings,
): ChartData {
  const local = new Date(utcMs + offsetMinutes * 60_000);
  const hh = String(local.getUTCHours()).padStart(2, '0');
  const mm = String(local.getUTCMinutes()).padStart(2, '0');
  const ss = String(local.getUTCSeconds()).padStart(2, '0');
  const birth: BirthInput = {
    id: `muhurta-candidate-${dateIso}-${utcMs}`,
    name: 'Muhurta Candidate',
    date: dateIso,
    time: `${hh}:${mm}:${ss}`,
    timezone: input.timezone,
    city: input.city ?? 'Selected location',
    latitude: input.latitude,
    longitude: input.longitude,
    utcOffsetMinutes: offsetMinutes,
  };
  const key = sharedChartKey(input, settings, utcMs);
  return getSharedChart(key, () => calculateChart(birth, settings));
}

/** Scan sunrise-to-sunset, retaining every contiguous eligible interval. */
export function scanLocalDayCandidateWindows(input: MuhurtaDayScanInput): MuhurtaDayScan {
  const settings = input.settings ?? DEFAULT_CALC_SETTINGS;
  const stepMinutes = Math.max(1, Math.min(60, Math.floor(input.sampleStepMinutes ?? 5)));
  const precisionMinutes = Math.max(1, Math.min(stepMinutes, Math.floor(input.boundaryPrecisionMinutes ?? 1)));

  // Resolve the local date's UTC offset using a local-noon chart, avoiding the
  // host device timezone and UTC-date assumptions.
  const noonUtcMs = Date.parse(`${input.dateIso}T12:00:00Z`);
  const noonKey = sharedChartKey(input, settings, noonUtcMs);
  const noon = getSharedChart(noonKey, () => calculateChart({
    id: `muhurta-noon-${input.dateIso}`,
    name: 'Muhurta Day Anchor',
    date: input.dateIso,
    time: '12:00:00',
    timezone: input.timezone,
    city: input.city ?? 'Selected location',
    latitude: input.latitude,
    longitude: input.longitude,
  }, settings));
  const offsetMinutes = noon.input.utcOffsetMinutes ?? noon.offsetMinutesUsed;
  const [year, month, day] = input.dateIso.split('-').map(Number);
  const localNoonUtcMs = Date.UTC(year, month - 1, day, 12, 0, 0) - offsetMinutes * 60_000;
  const sun = computeSunriseSunsetForLocalDay(localNoonUtcMs, offsetMinutes, input.latitude, input.longitude);
  if (sun.sunriseMs === null || sun.sunsetMs === null || sun.sunsetMs <= sun.sunriseMs) {
    return {
      dateIso: input.dateIso, sunriseUtcMs: sun.sunriseMs ?? 0, sunsetUtcMs: sun.sunsetMs ?? 0,
      sunriseLocal: 'Unavailable', sunsetLocal: 'Unavailable', windows: [],
      rejectedIntervals: 0, sampleStepMinutes: stepMinutes, boundaryPrecisionMinutes: precisionMinutes,
    };
  }

  type Sample = { utcMs: number; chart: ChartData; result: MuhurtaCandidateEvaluation };
  const cache = new Map<number, Sample>();
  const sample = (utcMs: number): Sample => {
    const key = Math.round(utcMs / 1000) * 1000;
    const cached = cache.get(key);
    if (cached) return cached;
    const chart = chartAt(input.dateIso, key, offsetMinutes, input, settings);
    const result = input.evaluate(chart, key);
    const value = { utcMs: key, chart, result };
    cache.set(key, value);
    return value;
  };

  const start = sun.sunriseMs;
  const end = sun.sunsetMs;
  const samples: Sample[] = [];
  for (let t = start; t < end; t += stepMinutes * 60_000) samples.push(sample(t));
  samples.push(sample(end));

  const windows: MuhurtaCandidateWindow[] = [];
  let runStart: Sample | null = null;
  let runLast: Sample | null = null;
  let runScore = 0;
  let runCount = 0;
  let runReasons = new Set<string>();
  let runCautions = new Set<string>();
  let rejectedIntervals = 0;

  const closeBoundary = (left: Sample, right: Sample): Sample => {
    let lo = left.utcMs;
    let hi = right.utcMs;
    const targetEligible = right.result.eligible;
    const targetStateKey = right.result.stateKey;
    const precisionMs = precisionMinutes * 60_000;
    while (hi - lo > precisionMs) {
      const mid = Math.floor((lo + hi) / 2);
      const current = sample(mid);
      const matchesRightState =
        current.result.eligible === targetEligible &&
        current.result.stateKey === targetStateKey;
      if (matchesRightState) hi = mid;
      else lo = mid;
    }
    // Return the first sampled instant on the right-hand state. This handles
    // eligible->ineligible, ineligible->eligible and eligible state A->B.
    return sample(hi);
  };

  const flush = (endSample: Sample) => {
    if (!runStart || !runLast) return;
    const startUtcMs = runStart.utcMs;
    const endUtcMs = endSample.utcMs;
    if (endUtcMs > startUtcMs) {
      const midpointChart = sample(Math.floor((startUtcMs + endUtcMs) / 2)).chart;
      windows.push({
        startUtcMs, endUtcMs,
        startTimeLocal: localClockAt(startUtcMs, offsetMinutes),
        endTimeLocal: localClockAt(endUtcMs, offsetMinutes),
        startChart: runStart.chart,
        midpointChart,
        score: Math.round(runScore / Math.max(1, runCount)),
        reasons: [...runReasons], cautions: [...runCautions],
        sampleCount: runCount,
        boundaryPrecisionMinutes: precisionMinutes,
      });
    }
    runStart = null; runLast = null; runScore = 0; runCount = 0;
    runReasons = new Set(); runCautions = new Set();
  };

  let previous = samples[0];
  if (previous.result.eligible) {
    runStart = previous; runLast = previous;
    runScore += previous.result.score; runCount++;
    previous.result.reasons.forEach(x => runReasons.add(x));
    previous.result.cautions.forEach(x => runCautions.add(x));
  }
  for (let i = 1; i < samples.length; i++) {
    const current = samples[i];
    const sameState = current.result.eligible === previous.result.eligible &&
      current.result.stateKey === previous.result.stateKey;
    if (!sameState) {
      const boundary = closeBoundary(previous, current);
      if (previous.result.eligible) flush(boundary);
      else rejectedIntervals++;
      if (current.result.eligible) {
        runStart = boundary; runLast = current;
        runScore = current.result.score; runCount = 1;
        runReasons = new Set(current.result.reasons);
        runCautions = new Set(current.result.cautions);
      }
    } else if (current.result.eligible) {
      if (!runStart) runStart = previous;
      runLast = current; runScore += current.result.score; runCount++;
      current.result.reasons.forEach(x => runReasons.add(x));
      current.result.cautions.forEach(x => runCautions.add(x));
    } else {
      rejectedIntervals++;
    }
    previous = current;
  }
  if (previous.result.eligible) flush(previous);

  return {
    dateIso: input.dateIso,
    sunriseUtcMs: start, sunsetUtcMs: end,
    sunriseLocal: localClockAt(start, offsetMinutes),
    sunsetLocal: localClockAt(end, offsetMinutes),
    windows,
    rejectedIntervals,
    sampleStepMinutes: stepMinutes,
    boundaryPrecisionMinutes: precisionMinutes,
  };
}
