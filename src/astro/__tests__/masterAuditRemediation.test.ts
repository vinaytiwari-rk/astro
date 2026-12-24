import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import { runMediniHistoricalBacktest } from '../../medini/events/mediniBacktestEngine';
import { CURATED_HISTORICAL_EVENT_SEEDS } from '../../medini/events/historicalEventBaseline';
import { ingestHistoricalEventsIntoList } from '../../medini/events/historicalEventStore';
import { runMediniChronologicalBacktest } from '../../medini/forecasts/mediniBacktestEngine';
import type { MediniSettings } from '../../medini/types';
import { computeNavVarshCabinet } from '../../medini/classical/navVarshCabinetEngine';
import {
  auditPropertyVastu,
  computeDynamicPropertyTransits,
  evaluateBirthChartPropertyVastu,
} from '../../vastu/astroVastuEngine';
import { build81PadaGrid } from '../../vastu/VastuPurushaMandala81';
import { mapFloorPlanPointToZone } from '../../vastu/VastuFloorPlanMapper';
import { DEFAULT_SETTINGS } from '../../data/cities';
import { computeEducationAstrologyEngine } from '../predictions/educationAstrologyEngine';

describe('Master Premium Quality Audit — Consolidated Remediation Regression Suite', () => {
  it('Medini: event backtester includes matched negative controls, TP/FP/FN/TN, specificity, balancedAccuracy & chronological split', () => {
    const sb = runMediniHistoricalBacktest({ maxEvents: 8, cutoffYear: 2000 });
    expect(sb.positiveCount).toBe(8);
    expect(sb.negativeControlCount).toBeGreaterThan(0);
    expect(sb.totalEvaluated).toBe(sb.positiveCount + sb.negativeControlCount);
    expect(sb.tp + sb.fn).toBe(sb.positiveCount);
    expect(sb.fp + sb.tn).toBe(sb.negativeControlCount);
    expect(sb.specificity).not.toBeNull();
    expect(sb.balancedAccuracy).not.toBeNull();
    expect(sb.chronologicalSplit.cutoffYear).toBe(2000);
  });

  it('Medini: chronological backtester computes specificity & balancedAccuracy alongside precision/recall', () => {
    const mediniSettings: MediniSettings = {
      ayanamsa: 'lahiri',
      nodeMode: 'mean',
      selectedCountryId: 'IN',
      selectedRegionId: null,
      referenceEpochYear: 2026,
    };
    const events = ingestHistoricalEventsIntoList([], CURATED_HISTORICAL_EVENT_SEEDS).events;
    const run = runMediniChronologicalBacktest({
      name: 'Eclipse Backtest',
      triggerLabel: 'Solar / Locally Visible Eclipses',
      triggerKey: 'visible_or_global_eclipse',
      targetCategories: ['earthquakes', 'cyclones', 'droughts'],
      countryId: 'GLOBAL',
      trainStartYear: 2010,
      trainEndYear: 2015,
      testStartYear: 2016,
      testEndYear: 2020,
      settings: mediniSettings,
      events,
    });
    expect(run.trainMetrics).toHaveProperty('specificity');
    expect(run.trainMetrics).toHaveProperty('balancedAccuracy');
    expect(run.testMetrics).toHaveProperty('specificity');
    expect(run.testMetrics).toHaveProperty('balancedAccuracy');
  });

  it('Medini: Surya Siddhanta cabinet selection explicitly discloses Drik ephemeris equivalence', () => {
    const cab = computeNavVarshCabinet({
      year: 2026,
      tradition: 'surya_siddhanta',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      offsetMinutes: 330,
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
    });
    expect(cab.traditionNoteEn).toContain('Surya Siddhanta');
    expect(cab.traditionNoteEn).toContain('not yet differentiated');
  });

  it('Vastu: dynamic transits adapt to selected year, scoreBreakdown sums to final clamped score, 81-Pada & floor-plan map cleanly', () => {
    const t2025 = computeDynamicPropertyTransits(3, 2025);
    const t2028 = computeDynamicPropertyTransits(3, 2028);
    expect(t2025.year).toBe(2025);
    expect(t2028.year).toBe(2028);
    expect(t2025.en).not.toBe(t2028.en);

    const chart = calculateChart({
      id: 'vastu-master',
      name: 'Vastu Master',
      date: '1990-05-15',
      time: '09:30:00',
      city: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
    });
    const propReport = evaluateBirthChartPropertyVastu(chart, 2026);
    expect(propReport.timing2027En).toContain('2026');

    const audit = auditPropertyVastu({
      entranceZone: 'SW',
      kitchenZone: 'SE',
      toiletZone: 'NE',
      masterBedroomZone: 'SW',
      poojaZone: 'NE',
      studyOrDeskZone: 'WSW',
      cashSafeZone: 'SW',
      hasExternalVedha: true,
    }, chart);
    const rawSum = (audit.scoreBreakdown ?? []).reduce((s, item) => s + item.delta, 0);
    expect(audit.score).toBe(Math.max(20, Math.min(100, rawSum)));
    expect(audit.formulaNoteEn).toContain('Rule-based heuristic');

    const grid = build81PadaGrid();
    expect(grid.length).toBe(81);
    expect(grid.filter((c) => c.ring === 'Brahmasthan').length).toBe(9);
    expect(grid.filter((c) => c.ring === 'Outer 32 Pada').length).toBe(32);

    const northTop = mapFloorPlanPointToZone(0.5, 0.1, 0);
    expect(northTop.zoneId).toBe('N');
    const rotated = mapFloorPlanPointToZone(0.9, 0.5, 90);
    expect(rotated.zoneId).toBe('N');
  });

  it('Predictions: removes affirmative Guaranteed claims from Education Astrology Brahma Yoga', () => {
    const chart = calculateChart({
      id: 'edu-master',
      name: 'Edu Master',
      date: '1990-05-15',
      time: '09:30:00',
      city: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
    });
    const edu = computeEducationAstrologyEngine(chart);
    const serialized = JSON.stringify(edu);
    expect(serialized).not.toMatch(/\bGuaranteed\b/i);
    expect(serialized).not.toContain('गारंटी');
  });
});
