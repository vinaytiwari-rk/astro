import React from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  compareTriggerAgainstHistoricalSeries,
  evaluateEconomyAndArghaComparison,
  evaluateWeatherAndAgricultureComparison,
  matchHistoricalEventsToCelestialWindows,
} from '../comparison/mediniComparisonEngine';
import { CURATED_HISTORICAL_EVENT_SEEDS, CURATED_INDICATOR_SEEDS } from '../events/historicalEventBaseline';
import { ingestHistoricalEventsIntoList } from '../events/historicalEventStore';
import { MediniEconomyComparisonView } from '../pages/MediniEconomyComparisonView';
import { MediniWeatherAgriComparisonView } from '../pages/MediniWeatherAgriComparisonView';
import type { MediniSettings } from '../types';

function installInMemoryStorageStub() {
  const store = new Map<string, string>();
  const mockStorage: Storage = {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, val: string) => {
      store.set(key, String(val));
    },
  };
  Object.defineProperty(globalThis, 'localStorage', {
    value: mockStorage,
    configurable: true,
    writable: true,
  });
}

const DEFAULT_IN_SETTINGS: MediniSettings = {
  ayanamsa: 'lahiri',
  nodeMode: 'mean',
  selectedCountryId: 'IN',
  selectedRegionId: null,
  referenceEpochYear: 2026,
};

describe('AV Medini Phase 7 — Historical & Scientific Comparison, Economy & Weather/Agriculture', () => {
  beforeEach(() => {
    installInMemoryStorageStub();
  });

  it('computes 2x2 contingency base rates with strict chronological in-sample/out-of-sample split and small-sample warning', () => {
    const seeded = ingestHistoricalEventsIntoList([], CURATED_HISTORICAL_EVENT_SEEDS).events;

    const metrics = compareTriggerAgainstHistoricalSeries({
      triggerKey: 'visible_or_global_eclipse',
      triggerLabel: 'Solar / Locally Visible Eclipses',
      targetCategories: ['earthquakes', 'cyclones', 'droughts'],
      countryId: 'IN',
      startYear: 2016,
      endYear: 2025,
      cutoffYear: 2022,
      settings: DEFAULT_IN_SETTINGS,
      events: seeded,
    });

    expect(metrics.sampleYears).toBe(10);
    expect(metrics.tp + metrics.fp + metrics.fn + metrics.tn).toBe(10);
    expect(metrics.inSampleYears).toBe(6); // 2016..2021
    expect(metrics.outOfSampleYears).toBe(4); // 2022..2025
    expect(metrics.smallSampleWarning).toContain('Small historical sample (10 years < 15)');
    expect(metrics.smallSampleWarning).toContain('do not infer causality');
  });

  it('matches recorded historical events to nearest astronomical eclipses/wars/conjunctions cleanly', () => {
    const seeded = ingestHistoricalEventsIntoList([], CURATED_HISTORICAL_EVENT_SEEDS).events;
    const matches = matchHistoricalEventsToCelestialWindows({
      events: seeded.slice(0, 4),
      settings: DEFAULT_IN_SETTINGS,
      windowDays: 45,
    });

    expect(matches).toHaveLength(4);
    for (const m of matches) {
      expect(m.eventStartUtc).toBeTruthy();
      expect(m.publishedAtUtc).toBeTruthy();
      expect(typeof m.offsetDays === 'number' || m.offsetDays === null).toBe(true);
    }
  });

  it('evaluates Economy & Argha-Kanda comparison while keeping classical, macro, and comparison metrics separated', () => {
    const seeded = ingestHistoricalEventsIntoList([], CURATED_HISTORICAL_EVENT_SEEDS).events;
    const brief = evaluateEconomyAndArghaComparison({
      year: 2026,
      countryId: 'IN',
      settings: DEFAULT_IN_SETTINGS,
      events: seeded,
      indicators: [...CURATED_INDICATOR_SEEDS],
      startYear: 2020,
      endYear: 2026,
      cutoffYear: 2024,
    });

    expect(brief.countryId).toBe('IN');
    expect(brief.meshaLagnaSign).toBeTruthy();
    expect(brief.treasurySecondLord).toBeTruthy();
    expect(brief.gainsEleventhLord).toBeTruthy();
    expect(brief.relevantIndicators.some((i) => i.indicatorCode === 'FP.CPI.TOTL.ZG')).toBe(true);
    expect(brief.relevantEconomicEvents.length).toBeGreaterThanOrEqual(2);
    expect(brief.comparisonMetrics.sampleYears).toBe(7);
  });

  it('evaluates Weather & Agriculture (Ardra Pravesha + Sasya-Jataka) strictly with IMD/NOAA separation', () => {
    const seeded = ingestHistoricalEventsIntoList([], CURATED_HISTORICAL_EVENT_SEEDS).events;
    const brief = evaluateWeatherAndAgricultureComparison({
      year: 2026,
      countryId: 'IN',
      settings: DEFAULT_IN_SETTINGS,
      events: seeded,
      indicators: [...CURATED_INDICATOR_SEEDS],
      startYear: 2020,
      endYear: 2026,
      cutoffYear: 2024,
    });

    expect(brief.ardraIngressUtc).toContain('2026-06-');
    expect(brief.ardraLagnaSign).toBeTruthy();
    expect(brief.qualitativeSamhitaSignals.length).toBeGreaterThanOrEqual(1);
    expect(brief.relevantWeatherAgriEvents.some((e) => e.category === 'droughts' || e.category === 'cyclones')).toBe(true);
  });

  it('renders Economy and Weather comparison views cleanly in English and Hindi', () => {
    const econEn = renderToStaticMarkup(<MediniEconomyComparisonView settings={DEFAULT_IN_SETTINGS} isHi={false} />);
    expect(econEn).toContain('ECONOMY, COMMODITIES (ARGHA-KANDA)');
    expect(econEn).toContain('EMPIRICAL BASE-RATE &amp; CHRONOLOGICAL OUT-OF-SAMPLE COMPARISON WORKBENCH');
    expect(econEn).toContain('Statistical Boundary &amp; Non-Causality Disclosure:');

    const econHi = renderToStaticMarkup(<MediniEconomyComparisonView settings={DEFAULT_IN_SETTINGS} isHi={true} />);
    expect(econHi).toContain('अर्थव्यवस्था, वस्तु मूल्य (अर्घ-कांड)');

    const weatherEn = renderToStaticMarkup(<MediniWeatherAgriComparisonView settings={DEFAULT_IN_SETTINGS} isHi={false} />);
    expect(weatherEn).toContain('WEATHER, MONSOON (ARDRA PRAVESHA)');
    expect(weatherEn).toContain('Official meteorological agencies (IMD, NOAA) remain the sole authority');

    const weatherHi = renderToStaticMarkup(<MediniWeatherAgriComparisonView settings={DEFAULT_IN_SETTINGS} isHi={true} />);
    expect(weatherHi).toContain('मौसम, मानसून (आर्द्रा प्रवेश)');
  }, 20000);
});
