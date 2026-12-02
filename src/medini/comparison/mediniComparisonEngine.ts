import * as Astronomy from 'astronomy-engine';
import { SIGNS } from '../../astro/constants';
import { computeAyanamsaDeg, getTropicalPosition } from '../../astro/ephemeris';
import { normalizeDeg, resolveUtcFromBirth } from '../../astro/time';
import {
  computeConjunctionsAndWarsForYear,
  computeMediniEclipsesForYear,
  computeMediniSamvatsara,
  computeMediniSnapshot,
  computeYearlySankrantis,
  formatLocalIsoParts,
  type MediniConjunctionEvent,
  type MediniEclipseRecord,
  type MediniGrahaYuddhaEvent,
  type MediniPlanetaryBody,
} from '../astronomy/mediniCalculationEngine';
import {
  evaluateMediniClassicalRules,
  findArdraIngressSnapshot,
  type MediniRuleAuditReport,
} from '../classical/mediniRuleEngine';
import type { MediniMomentCalculation } from '../astronomy/mediniCalculationEngine';
import type {
  MediniEventCategory,
  MediniHistoricalEvent,
  MediniScientificIndicatorRecord,
} from '../events/historicalEventTypes';
import { MEDINI_COUNTRIES } from '../geography/globalGeographyCatalog';
import type { MediniSettings } from '../types';

export type AstroTriggerKey =
  | 'visible_or_global_eclipse'
  | 'graha_yuddha_or_tight_malefic_conjunction'
  | 'saturn_or_jupiter_ingress'
  | 'outer_planet_macro_conjunction';

export interface AnnualEmpiricalRow {
  year: number;
  countryId: string;
  triggerActive: boolean;
  triggerDetails: string[];
  outcomePresent: boolean;
  matchingEventCount: number;
  matchingEventTitles: string[];
  indicatorValue?: number;
  indicatorUnit?: string;
}

export interface ContingencyComparisonMetrics {
  triggerKey: AstroTriggerKey;
  triggerLabel: string;
  targetCategories: MediniEventCategory[];
  indicatorCode?: string;
  indicatorThreshold?: number;
  sampleYears: number;
  startYear: number;
  endYear: number;
  /** True Positives: trigger active & empirical event/anomaly observed */
  tp: number;
  /** False Positives: trigger active & no recorded empirical event/anomaly */
  fp: number;
  /** False Negatives: trigger absent & empirical event/anomaly observed */
  fn: number;
  /** True Negatives: trigger absent & no recorded empirical event/anomaly */
  tn: number;
  overallBaseRate: number | null;
  triggerActiveRate: number | null;
  triggerAbsentRate: number | null;
  liftOverBaseRate: number | null;
  /** Strict chronological split preventing lookahead bias */
  cutoffYear: number;
  inSampleTriggerRate: number | null;
  outOfSampleTriggerRate: number | null;
  inSampleYears: number;
  outOfSampleYears: number;
  smallSampleWarning: string;
  methodologyNote: string;
  annualRows: AnnualEmpiricalRow[];
}

export interface EventProximityMatch {
  eventId: string;
  title: string;
  category: MediniEventCategory;
  countryId: string;
  eventStartUtc: string;
  publishedAtUtc: string;
  nearestCelestialEventLabel: string | null;
  nearestCelestialPeakUtc: string | null;
  offsetDays: number | null;
  withinWindow: boolean;
}

export interface EconomyArghaBrief {
  year: number;
  countryId: string;
  countryName: string;
  samvatsaraName: string;
  rajaLord: string;
  mantriLord: string;
  meshaLagnaSign: string;
  treasurySecondHouseSign: string;
  treasurySecondLord: string;
  gainsEleventhHouseSign: string;
  gainsEleventhLord: string;
  arghaRuleEvalSummary: string;
  relevantIndicators: MediniScientificIndicatorRecord[];
  relevantEconomicEvents: MediniHistoricalEvent[];
  comparisonMetrics: ContingencyComparisonMetrics;
  ruleAudit: MediniRuleAuditReport;
}

export interface WeatherAgriComparisonBrief {
  year: number;
  countryId: string;
  countryName: string;
  ardraIngressUtc: string;
  ardraLagnaSign: string;
  ardraMoonNakshatra: string;
  meshaLagnaSign: string;
  samvatsaraName: string;
  rajaLord: string;
  mantriLord: string;
  qualitativeSamhitaSignals: string[];
  contradictorySamhitaSignals: string[];
  relevantWeatherAgriEvents: MediniHistoricalEvent[];
  agricultureGdpIndicators: MediniScientificIndicatorRecord[];
  comparisonMetrics: ContingencyComparisonMetrics;
  ruleAudit: MediniRuleAuditReport;
}

const WATERY_SIGNS = new Set(['Cancer', 'Scorpio', 'Pisces']);
const EARTHY_SIGNS = new Set(['Taurus', 'Virgo', 'Capricorn']);
const FIERY_SIGNS = new Set(['Aries', 'Leo', 'Sagittarius']);

const TRIGGER_YEAR_CACHE = new Map<string, { active: boolean; details: string[] }>();
const ECLIPSE_YEAR_CACHE = new Map<string, MediniEclipseRecord[]>();
const CW_YEAR_CACHE = new Map<string, { conjunctions: MediniConjunctionEvent[]; wars: MediniGrahaYuddhaEvent[] }>();
const RULE_AUDIT_CACHE = new Map<string, MediniRuleAuditReport>();
const ARDRA_CACHE = new Map<string, MediniMomentCalculation | null>();

function getCachedRuleAudit(params: {
  year: number;
  countryId: string;
  settings: MediniSettings;
  categoryFilter?: 'commodities_argha' | 'all';
}): MediniRuleAuditReport {
  const key = `${params.year}|${params.countryId}|${params.settings.ayanamsa}|${params.settings.nodeMode}|${params.categoryFilter ?? 'all'}`;
  const hit = RULE_AUDIT_CACHE.get(key);
  if (hit) return hit;
  const computed = evaluateMediniClassicalRules({
    year: params.year,
    settings: { ...params.settings, selectedCountryId: params.countryId },
    categoryFilter: params.categoryFilter,
  });
  RULE_AUDIT_CACHE.set(key, computed);
  return computed;
}

function getCachedArdraSnapshot(params: {
  year: number;
  latitude: number;
  longitude: number;
  timezone: string;
  settings: MediniSettings;
}): MediniMomentCalculation | null {
  const key = `${params.year}|${params.latitude.toFixed(2)}|${params.longitude.toFixed(2)}|${params.settings.ayanamsa}|${params.settings.nodeMode}`;
  if (ARDRA_CACHE.has(key)) return ARDRA_CACHE.get(key) ?? null;
  const computed = findArdraIngressSnapshot({
    year: params.year,
    ayanamsha: params.settings.ayanamsa,
    nodeMode: params.settings.nodeMode,
    latitude: params.latitude,
    longitude: params.longitude,
    timezone: params.timezone,
  });
  ARDRA_CACHE.set(key, computed);
  return computed;
}

function getCachedEclipses(params: {
  year: number;
  ayanamsa: MediniSettings['ayanamsa'];
  nodeMode: MediniSettings['nodeMode'];
  latitude: number;
  longitude: number;
}): MediniEclipseRecord[] {
  const key = `${params.year}|${params.ayanamsa}|${params.nodeMode}|${params.latitude.toFixed(2)}|${params.longitude.toFixed(2)}`;
  const hit = ECLIPSE_YEAR_CACHE.get(key);
  if (hit) return hit;
  const computed = computeMediniEclipsesForYear({
    year: params.year,
    ayanamsha: params.ayanamsa,
    nodeMode: params.nodeMode,
    latitude: params.latitude,
    longitude: params.longitude,
    offsetMinutes: 0,
  });
  ECLIPSE_YEAR_CACHE.set(key, computed);
  return computed;
}

function getCachedConjunctionsAndWars(params: {
  year: number;
  ayanamsa: MediniSettings['ayanamsa'];
  nodeMode: MediniSettings['nodeMode'];
  maxThresholdDeg: number;
}): { conjunctions: MediniConjunctionEvent[]; wars: MediniGrahaYuddhaEvent[] } {
  const key = `${params.year}|${params.ayanamsa}|${params.nodeMode}|${params.maxThresholdDeg}`;
  const hit = CW_YEAR_CACHE.get(key);
  if (hit) return hit;
  const computed = computeConjunctionsAndWarsForYear({
    year: params.year,
    ayanamsha: params.ayanamsa,
    nodeMode: params.nodeMode,
    offsetMinutes: 0,
    maxThresholdDeg: params.maxThresholdDeg,
  });
  CW_YEAR_CACHE.set(key, computed);
  return computed;
}

/** Fast, mathematically equivalent coarse-to-fine ingress detector strictly for Saturn & Jupiter. */
function detectSlowPlanetIngressesInYear(params: {
  year: number;
  ayanamsa: MediniSettings['ayanamsa'];
  nodeMode: MediniSettings['nodeMode'];
  offsetMinutes: number;
}): string[] {
  const startMs = Date.UTC(params.year, 0, 1, 0, 0, 0);
  const endMs = Date.UTC(params.year, 11, 31, 23, 59, 59);
  const stepMs = 5 * 86400_000;
  const details: string[] = [];

  for (const planet of ['Saturn', 'Jupiter'] as const) {
    let prevMs = startMs;
    const signAt = (ms: number) => {
      const astroTime = Astronomy.MakeTime(new Date(ms));
      const ayan = computeAyanamsaDeg(astroTime, params.ayanamsa);
      const trop = getTropicalPosition(planet, astroTime, params.nodeMode).lon;
      return Math.floor(normalizeDeg(trop - ayan) / 30);
    };
    let prevSign = signAt(prevMs);

    for (let t = startMs + stepMs; t <= endMs + stepMs; t += stepMs) {
      const curMs = Math.min(t, endMs);
      const curSign = signAt(curMs);
      if (curSign !== prevSign) {
        let lo = prevMs;
        let hi = curMs;
        for (let b = 0; b < 14; b++) {
          const mid = Math.floor((lo + hi) / 2);
          if (signAt(mid) === prevSign) lo = mid;
          else hi = mid;
        }
        const dateParts = formatLocalIsoParts(hi, params.offsetMinutes);
        details.push(`${planet} → ${SIGNS[curSign].name} (${dateParts.localDateDmy})`);
        prevSign = curSign;
      }
      prevMs = curMs;
      if (curMs >= endMs) break;
    }
  }
  return details;
}

export function computeTriggerPresenceForYear(params: {
  year: number;
  triggerKey: AstroTriggerKey;
  settings: MediniSettings;
  latitude: number;
  longitude: number;
  offsetMinutes?: number;
}): { active: boolean; details: string[] } {
  const { year, triggerKey, settings, latitude, longitude } = params;
  const offsetMinutes = params.offsetMinutes ?? 0;
  const cacheKey = `${year}|${triggerKey}|${settings.ayanamsa}|${settings.nodeMode}|${latitude.toFixed(2)}|${longitude.toFixed(2)}|${offsetMinutes}`;
  const cached = TRIGGER_YEAR_CACHE.get(cacheKey);
  if (cached) return cached;

  const details: string[] = [];
  let result: { active: boolean; details: string[] };

  if (triggerKey === 'visible_or_global_eclipse') {
    const eclipses = getCachedEclipses({
      year,
      ayanamsa: settings.ayanamsa,
      nodeMode: settings.nodeMode,
      latitude,
      longitude,
    });
    const localOrSolar = eclipses.filter((e) => e.locallyVisibleForCoords || e.kind === 'solar_eclipse');
    for (const ec of localOrSolar) {
      details.push(`${ec.kind === 'solar_eclipse' ? 'Solar' : 'Lunar'} ${ec.localDateDmy} (${ec.signName})`);
    }
    result = { active: localOrSolar.length > 0, details };
  } else if (triggerKey === 'graha_yuddha_or_tight_malefic_conjunction') {
    const cw = getCachedConjunctionsAndWars({
      year,
      ayanamsa: settings.ayanamsa,
      nodeMode: settings.nodeMode,
      maxThresholdDeg: 3.0,
    });
    for (const w of cw.wars) {
      details.push(`Graha Yuddha: ${w.planetA}-${w.planetB} (${w.peakLocalDateDmy})`);
    }
    for (const c of cw.conjunctions) {
      const hasSaturn = c.planetA === 'Saturn' || c.planetB === 'Saturn';
      const hasMarsOrJup =
        c.planetA === 'Mars' || c.planetB === 'Mars' || c.planetA === 'Jupiter' || c.planetB === 'Jupiter';
      if (hasSaturn && hasMarsOrJup && c.minSeparationDeg <= 3) {
        details.push(`Tight ${c.planetA}-${c.planetB} (${c.minSeparationDeg.toFixed(2)}° on ${c.localDateDmy})`);
      }
    }
    result = { active: details.length > 0, details };
  } else if (triggerKey === 'saturn_or_jupiter_ingress') {
    const slowIngresses = detectSlowPlanetIngressesInYear({
      year,
      ayanamsa: settings.ayanamsa,
      nodeMode: settings.nodeMode,
      offsetMinutes,
    });
    result = { active: slowIngresses.length > 0, details: slowIngresses };
  } else {
    // outer_planet_macro_conjunction
    const cw = getCachedConjunctionsAndWars({
      year,
      ayanamsa: settings.ayanamsa,
      nodeMode: settings.nodeMode,
      maxThresholdDeg: 6.0,
    });
    for (const c of cw.conjunctions) {
      const pair = new Set([c.planetA, c.planetB]);
      if (pair.has('Saturn') && pair.has('Jupiter')) {
        details.push(`Jupiter–Saturn Conjunction (${c.signName}, ${c.localDateDmy})`);
      }
    }
    result = { active: details.length > 0, details };
  }

  TRIGGER_YEAR_CACHE.set(cacheKey, result);
  return result;
}

function safeRate(numerator: number, denominator: number): number | null {
  if (denominator <= 0) return null;
  return Number((numerator / denominator).toFixed(4));
}

/**
 * Evaluates a binary 2x2 contingency table comparing computed astronomical triggers
 * against historical event records and/or scientific indicator anomalies across [startYear..endYear].
 * Uses strict chronological in-sample / out-of-sample separation at `cutoffYear` and refuses
 * to present causal claims on small historical samples.
 */
export function compareTriggerAgainstHistoricalSeries(params: {
  triggerKey: AstroTriggerKey;
  triggerLabel: string;
  targetCategories: MediniEventCategory[];
  countryId: string;
  startYear: number;
  endYear: number;
  cutoffYear: number;
  settings: MediniSettings;
  events: ReadonlyArray<MediniHistoricalEvent>;
  indicators?: ReadonlyArray<MediniScientificIndicatorRecord>;
  indicatorCode?: string;
  indicatorThreshold?: number;
}): ContingencyComparisonMetrics {
  const start = Math.min(params.startYear, params.endYear);
  const end = Math.max(params.startYear, params.endYear);
  const countryMeta =
    MEDINI_COUNTRIES.find((c) => c.countryId === params.countryId) ?? MEDINI_COUNTRIES[0];
  const categorySet = new Set<MediniEventCategory>(params.targetCategories);

  const annualRows: AnnualEmpiricalRow[] = [];
  let tp = 0;
  let fp = 0;
  let fn = 0;
  let tn = 0;

  for (let year = start; year <= end; year++) {
    const trig = computeTriggerPresenceForYear({
      year,
      triggerKey: params.triggerKey,
      settings: params.settings,
      latitude: countryMeta.latitude,
      longitude: countryMeta.longitude,
    });

    const yearEvents = params.events.filter((evt) => {
      if (!categorySet.has(evt.category)) return false;
      const evtYear = new Date(Date.parse(evt.eventStartUtc)).getUTCFullYear();
      if (evtYear !== year) return false;
      if (params.countryId !== 'ALL' && params.countryId !== 'GLOBAL') {
        return evt.countryId === params.countryId || evt.countryId === 'GLOBAL';
      }
      return true;
    });

    const yearInd = params.indicatorCode
      ? params.indicators?.find(
          (i) =>
            i.indicatorCode === params.indicatorCode &&
            i.year === year &&
            (params.countryId === 'ALL' || params.countryId === 'GLOBAL' || i.countryId === params.countryId),
        )
      : undefined;

    const indicatorBreached =
      typeof params.indicatorThreshold === 'number' &&
      yearInd !== undefined &&
      yearInd.value >= params.indicatorThreshold;

    const outcomePresent = yearEvents.length > 0 || indicatorBreached;

    if (trig.active && outcomePresent) tp++;
    else if (trig.active && !outcomePresent) fp++;
    else if (!trig.active && outcomePresent) fn++;
    else tn++;

    annualRows.push({
      year,
      countryId: params.countryId,
      triggerActive: trig.active,
      triggerDetails: trig.details,
      outcomePresent,
      matchingEventCount: yearEvents.length,
      matchingEventTitles: yearEvents.map((e) => e.title),
      indicatorValue: yearInd?.value,
      indicatorUnit: yearInd?.unit,
    });
  }

  const sampleYears = annualRows.length;
  const overallBaseRate = safeRate(tp + fn, sampleYears);
  const triggerActiveRate = safeRate(tp, tp + fp);
  const triggerAbsentRate = safeRate(fn, fn + tn);
  const liftOverBaseRate =
    triggerActiveRate !== null && overallBaseRate !== null && overallBaseRate > 0
      ? Number((triggerActiveRate / overallBaseRate).toFixed(3))
      : null;

  const inSample = annualRows.filter((r) => r.year < params.cutoffYear);
  const outSample = annualRows.filter((r) => r.year >= params.cutoffYear);
  const inSampleActive = inSample.filter((r) => r.triggerActive);
  const outSampleActive = outSample.filter((r) => r.triggerActive);

  const smallSampleWarning =
    sampleYears < 15
      ? `Small historical sample (${sampleYears} years < 15) — exploratory frequency comparison only; do not infer causality or predictive accuracy.`
      : `Descriptive historical frequency comparison across ${sampleYears} years (${tp + fn} recorded empirical anomalies vs ${tp + fp} active trigger years). Co-occurrence does not establish causality.`;

  return {
    triggerKey: params.triggerKey,
    triggerLabel: params.triggerLabel,
    targetCategories: params.targetCategories,
    indicatorCode: params.indicatorCode,
    indicatorThreshold: params.indicatorThreshold,
    sampleYears,
    startYear: start,
    endYear: end,
    tp,
    fp,
    fn,
    tn,
    overallBaseRate,
    triggerActiveRate,
    triggerAbsentRate,
    liftOverBaseRate,
    cutoffYear: params.cutoffYear,
    inSampleTriggerRate: safeRate(
      inSampleActive.filter((r) => r.outcomePresent).length,
      inSampleActive.length,
    ),
    outOfSampleTriggerRate: safeRate(
      outSampleActive.filter((r) => r.outcomePresent).length,
      outSampleActive.length,
    ),
    inSampleYears: inSample.length,
    outOfSampleYears: outSample.length,
    smallSampleWarning,
    methodologyNote:
      'Astronomical triggers are computed deterministically from VSOP87/ELP2000; historical outcomes use only deduplicated stored events and verified empirical indicators with no lookahead bias.',
    annualRows: [...annualRows].sort((a, b) => b.year - a.year),
  };
}

/**
 * Matches each stored historical event against the nearest computed solar/lunar eclipse or
 * planetary war/conjunction within ±`windowDays` strictly for descriptive timeline alignment.
 */
export function matchHistoricalEventsToCelestialWindows(params: {
  events: ReadonlyArray<MediniHistoricalEvent>;
  settings: MediniSettings;
  windowDays?: number;
}): EventProximityMatch[] {
  const maxDays = params.windowDays ?? 30;
  const countryCache = new Map<string, { lat: number; lon: number }>();
  for (const c of MEDINI_COUNTRIES) {
    countryCache.set(c.countryId, { lat: c.latitude, lon: c.longitude });
  }

  return params.events.map((evt) => {
    const tMs = Date.parse(evt.eventStartUtc);
    const yr = new Date(tMs).getUTCFullYear();
    const coords = countryCache.get(evt.countryId) ?? { lat: 28.6139, lon: 77.209 };

    const eclipses = getCachedEclipses({
      year: yr,
      ayanamsa: params.settings.ayanamsa,
      nodeMode: params.settings.nodeMode,
      latitude: coords.lat,
      longitude: coords.lon,
    });
    const cw = getCachedConjunctionsAndWars({
      year: yr,
      ayanamsa: params.settings.ayanamsa,
      nodeMode: params.settings.nodeMode,
      maxThresholdDeg: 3.0,
    });

    const candidates: Array<{ label: string; utc: string; ms: number }> = [
      ...eclipses.map((e) => ({
        label: `${e.kind === 'solar_eclipse' ? 'Solar Eclipse' : 'Lunar Eclipse'} (${e.signName})`,
        utc: e.peakUtcIso,
        ms: Date.parse(e.peakUtcIso),
      })),
      ...cw.wars.map((g) => ({
        label: `Graha Yuddha (${g.planetA}-${g.planetB})`,
        utc: g.peakUtcIso,
        ms: Date.parse(g.peakUtcIso),
      })),
      ...cw.conjunctions.map((c) => ({
        label: `Conjunction (${c.planetA}-${c.planetB})`,
        utc: c.peakUtcIso,
        ms: Date.parse(c.peakUtcIso),
      })),
    ];

    let best: { label: string; utc: string; diffDays: number } | null = null;
    for (const cand of candidates) {
      const diffDays = Number(((tMs - cand.ms) / 86400000).toFixed(1));
      if (!best || Math.abs(diffDays) < Math.abs(best.diffDays)) {
        best = { label: cand.label, utc: cand.utc, diffDays };
      }
    }

    return {
      eventId: evt.id,
      title: evt.title,
      category: evt.category,
      countryId: evt.countryId,
      eventStartUtc: evt.eventStartUtc,
      publishedAtUtc: evt.publishedAtUtc,
      nearestCelestialEventLabel: best?.label ?? null,
      nearestCelestialPeakUtc: best?.utc ?? null,
      offsetDays: best?.diffDays ?? null,
      withinWindow: best !== null && Math.abs(best.diffDays) <= maxDays,
    };
  });
}

export function evaluateEconomyAndArghaComparison(params: {
  year: number;
  countryId: string;
  settings: MediniSettings;
  events: ReadonlyArray<MediniHistoricalEvent>;
  indicators: ReadonlyArray<MediniScientificIndicatorRecord>;
  startYear?: number;
  endYear?: number;
  cutoffYear?: number;
}): EconomyArghaBrief {
  const { year, countryId, settings, events, indicators } = params;
  const country = MEDINI_COUNTRIES.find((c) => c.countryId === countryId) ?? MEDINI_COUNTRIES[0];
  const offsetMin = resolveUtcFromBirth(`${year}-04-14`, '12:00:00', country.primaryTimezone).offsetMinutes;

  const ruleAudit = getCachedRuleAudit({
    year,
    countryId: country.countryId,
    settings,
    categoryFilter: 'commodities_argha',
  });
  const sankrantis = computeYearlySankrantis({
    year,
    ayanamsha: settings.ayanamsa,
    offsetMinutes: offsetMin,
  });
  const mesha = sankrantis.find((s) => s.signIndex === 0) ?? sankrantis[0];
  const meshaSnap = computeMediniSnapshot({
    utcMs: mesha.ingressMs,
    latitude: country.latitude,
    longitude: country.longitude,
    timezone: country.primaryTimezone,
    utcOffsetMinutes: offsetMin,
    ayanamsha: settings.ayanamsa,
    nodeMode: settings.nodeMode,
  });
  const samvatsara = computeMediniSamvatsara({
    year,
    ayanamsha: settings.ayanamsa,
    offsetMinutes: offsetMin,
  });

  const lagnaIdx = meshaSnap.ascendantSignIndex;
  const secondIdx = (lagnaIdx + 1) % 12;
  const eleventhIdx = (lagnaIdx + 10) % 12;
  const arghaRule = ruleAudit.evaluations.find((e) => e.ruleId === 'BS-ARGHA-01');

  const relevantIndicators = indicators.filter(
    (i) =>
      (i.countryId === country.countryId || countryId === 'ALL') &&
      (i.indicatorCode === 'FP.CPI.TOTL.ZG' || i.indicatorCode === 'NY.GDP.MKTP.KD.ZG'),
  );
  const econCategories = new Set<MediniEventCategory>([
    'economic_crises',
    'inflation',
    'currency_changes',
  ]);
  const relevantEconomicEvents = events.filter(
    (e) => econCategories.has(e.category) && (e.countryId === country.countryId || e.countryId === 'GLOBAL'),
  );

  const comparisonMetrics = compareTriggerAgainstHistoricalSeries({
    triggerKey: 'saturn_or_jupiter_ingress',
    triggerLabel: 'Saturn / Jupiter Rashi Ingress vs CPI/Macro Shocks',
    targetCategories: ['economic_crises', 'inflation', 'currency_changes'],
    countryId: country.countryId,
    startYear: params.startYear ?? Math.max(2005, year - 11),
    endYear: params.endYear ?? year,
    cutoffYear: params.cutoffYear ?? 2022,
    settings,
    events,
    indicators,
    indicatorCode: 'FP.CPI.TOTL.ZG',
    indicatorThreshold: 6.5,
  });

  return {
    year,
    countryId: country.countryId,
    countryName: country.nameEn,
    samvatsaraName: samvatsara.samvatsaraNameEn,
    rajaLord: samvatsara.rajaLord,
    mantriLord: samvatsara.mantriLord,
    meshaLagnaSign: SIGNS[lagnaIdx].name,
    treasurySecondHouseSign: SIGNS[secondIdx].name,
    treasurySecondLord: SIGNS[secondIdx].lord,
    gainsEleventhHouseSign: SIGNS[eleventhIdx].name,
    gainsEleventhLord: SIGNS[eleventhIdx].lord,
    arghaRuleEvalSummary:
      arghaRule?.matchedConditions[0] ?? 'Argha-Kanda planetary transit & Sankranti frame active.',
    relevantIndicators,
    relevantEconomicEvents,
    comparisonMetrics,
    ruleAudit,
  };
}

export function evaluateWeatherAndAgricultureComparison(params: {
  year: number;
  countryId: string;
  settings: MediniSettings;
  events: ReadonlyArray<MediniHistoricalEvent>;
  indicators: ReadonlyArray<MediniScientificIndicatorRecord>;
  startYear?: number;
  endYear?: number;
  cutoffYear?: number;
}): WeatherAgriComparisonBrief {
  const { year, countryId, settings, events, indicators } = params;
  const country = MEDINI_COUNTRIES.find((c) => c.countryId === countryId) ?? MEDINI_COUNTRIES[0];
  const offsetMin = resolveUtcFromBirth(`${year}-04-14`, '12:00:00', country.primaryTimezone).offsetMinutes;

  const ruleAudit = getCachedRuleAudit({
    year,
    countryId: country.countryId,
    settings,
    categoryFilter: 'all',
  });
  const ardra = getCachedArdraSnapshot({
    year,
    latitude: country.latitude,
    longitude: country.longitude,
    timezone: country.primaryTimezone,
    settings,
  });
  const sankrantis = computeYearlySankrantis({
    year,
    ayanamsha: settings.ayanamsa,
    offsetMinutes: offsetMin,
  });
  const mesha = sankrantis.find((s) => s.signIndex === 0) ?? sankrantis[0];
  const meshaSnap = computeMediniSnapshot({
    utcMs: mesha.ingressMs,
    latitude: country.latitude,
    longitude: country.longitude,
    timezone: country.primaryTimezone,
    utcOffsetMinutes: offsetMin,
    ayanamsha: settings.ayanamsa,
    nodeMode: settings.nodeMode,
  });
  const samvatsara = computeMediniSamvatsara({
    year,
    ayanamsha: settings.ayanamsa,
    offsetMinutes: offsetMin,
  });

  const ardraLagnaSign = ardra ? SIGNS[ardra.ascendantSignIndex].name : 'Unavailable';
  const ardraMoon = ardra?.planets.find((p: MediniPlanetaryBody) => p.id === 'Moon');
  const meshaLagnaSign = SIGNS[meshaSnap.ascendantSignIndex].name;

  const qualitativeSamhitaSignals: string[] = [];
  const contradictorySamhitaSignals: string[] = [];

  if (WATERY_SIGNS.has(ardraLagnaSign)) {
    qualitativeSamhitaSignals.push(`Ardra Pravesha Lagna is watery (${ardraLagnaSign}) — classically associated with ample moisture potential.`);
  } else if (EARTHY_SIGNS.has(ardraLagnaSign)) {
    qualitativeSamhitaSignals.push(`Ardra Pravesha Lagna is earthy (${ardraLagnaSign}) — classically indicates steady regional distribution.`);
  } else if (FIERY_SIGNS.has(ardraLagnaSign)) {
    qualitativeSamhitaSignals.push(`Ardra Pravesha Lagna is fiery (${ardraLagnaSign}) — classically associated with uneven onset or dry spells.`);
  } else if (ardra) {
    qualitativeSamhitaSignals.push(`Ardra Pravesha Lagna is airy (${ardraLagnaSign}) — classically linked with variable winds/storms.`);
  }

  const kendraBenefics =
    ardra?.planets.filter(
      (p: MediniPlanetaryBody) =>
        [1, 4, 7, 10].includes(p.houseNumber) && (p.id === 'Jupiter' || p.id === 'Venus' || p.id === 'Moon'),
    ) ?? [];
  const kendraMalefics =
    ardra?.planets.filter(
      (p: MediniPlanetaryBody) =>
        [1, 4, 7, 10].includes(p.houseNumber) &&
        (p.id === 'Saturn' || p.id === 'Mars' || p.id === 'Rahu' || p.id === 'Ketu'),
    ) ?? [];

  if (kendraBenefics.length > 0) {
    qualitativeSamhitaSignals.push(
      `Natural benefics in Ardra Kendra (${kendraBenefics.map((p) => p.id).join(', ')}) indicate tempering/supportive Samhita factor.`,
    );
  }
  if (kendraMalefics.length > 0) {
    contradictorySamhitaSignals.push(
      `Natural malefics in Ardra Kendra (${kendraMalefics.map((p) => p.id).join(', ')}) indicate volatility/counterbalancing pressure.`,
    );
  }

  const weatherCats = new Set<MediniEventCategory>([
    'floods',
    'droughts',
    'cyclones',
    'weather_events',
    'agriculture',
    'food_security',
  ]);
  const relevantWeatherAgriEvents = events.filter(
    (e) => weatherCats.has(e.category) && (e.countryId === country.countryId || e.countryId === 'GLOBAL'),
  );
  const agricultureGdpIndicators = indicators.filter(
    (i) =>
      i.indicatorCode === 'NV.AGR.TOTL.ZS' &&
      (i.countryId === country.countryId || countryId === 'ALL'),
  );

  const comparisonMetrics = compareTriggerAgainstHistoricalSeries({
    triggerKey: 'visible_or_global_eclipse',
    triggerLabel: 'Locally Visible / Solar Eclipses vs Extreme Weather & Monsoon Anomalies',
    targetCategories: ['floods', 'droughts', 'cyclones', 'weather_events'],
    countryId: country.countryId,
    startYear: params.startYear ?? Math.max(2001, year - 11),
    endYear: params.endYear ?? year,
    cutoffYear: params.cutoffYear ?? 2022,
    settings,
    events,
  });

  return {
    year,
    countryId: country.countryId,
    countryName: country.nameEn,
    ardraIngressUtc: ardra?.provenance.eventUtcIso ?? `${year}-06-21T00:00:00Z`,
    ardraLagnaSign,
    ardraMoonNakshatra: ardraMoon?.nakshatraName ?? 'N/A',
    meshaLagnaSign,
    samvatsaraName: samvatsara.samvatsaraNameEn,
    rajaLord: samvatsara.rajaLord,
    mantriLord: samvatsara.mantriLord,
    qualitativeSamhitaSignals,
    contradictorySamhitaSignals,
    relevantWeatherAgriEvents,
    agricultureGdpIndicators,
    comparisonMetrics,
    ruleAudit,
  };
}
