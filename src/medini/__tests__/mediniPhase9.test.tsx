import React from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { CURATED_HISTORICAL_EVENT_SEEDS, CURATED_INDICATOR_SEEDS } from '../events/historicalEventBaseline';
import { ingestHistoricalEventsIntoList } from '../events/historicalEventStore';
import {
  loadBacktestHistory,
  runMediniChronologicalBacktest,
  saveBacktestRun,
} from '../forecasts/mediniBacktestEngine';
import { generateStructuredForecastDraft } from '../forecasts/mediniForecastEngine';
import {
  publishImmutableForecast,
  recordForecastVerification,
} from '../forecasts/mediniForecastStore';
import { MediniVerificationCenterView } from '../pages/MediniVerificationCenterView';
import {
  buildMediniBacktestsCsv,
  buildMediniForecastsAndVerificationsCsv,
  buildMediniJsonBundle,
  buildMediniMarkdownReport,
  printMediniPublicationReport,
} from '../reports/mediniReportExporter';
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

describe('AV Medini Phase 9 — Chronological Backtesting, Verification Center & Publication Reports', () => {
  beforeEach(() => {
    installInMemoryStorageStub();
  });

  it('runs chronological out-of-sample backtests and blocks train/test lookahead overlap', () => {
    const events = ingestHistoricalEventsIntoList([], CURATED_HISTORICAL_EVENT_SEEDS).events;

    expect(() =>
      runMediniChronologicalBacktest({
        name: 'Leaky Split',
        triggerKey: 'visible_or_global_eclipse',
        triggerLabel: 'Solar / Locally Visible Eclipses',
        targetCategories: ['earthquakes', 'cyclones'],
        countryId: 'IN',
        trainStartYear: 2015,
        trainEndYear: 2022,
        testStartYear: 2021,
        testEndYear: 2026,
        settings: DEFAULT_IN_SETTINGS,
        events,
      }),
    ).toThrow(/Lookahead violation blocked/i);

    const run = runMediniChronologicalBacktest({
      name: 'India Eclipses vs Macro CPI',
      triggerKey: 'saturn_or_jupiter_ingress',
      triggerLabel: 'Saturn / Jupiter Ingress',
      targetCategories: ['economic_crises', 'inflation', 'currency_changes'],
      countryId: 'IN',
      trainStartYear: 2015,
      trainEndYear: 2020,
      testStartYear: 2021,
      testEndYear: 2025,
      settings: DEFAULT_IN_SETTINGS,
      events,
      indicators: [...CURATED_INDICATOR_SEEDS],
      indicatorCode: 'FP.CPI.TOTL.ZG',
      indicatorThreshold: 6.5,
      executedAtUtc: '2026-01-01T00:00:00Z',
    });

    expect(run.trainMetrics.sampleYears).toBe(6);
    expect(run.testMetrics.sampleYears).toBe(5);
    expect(run.smallSampleDisclosure).toContain('below 15 years');

    saveBacktestRun(run);
    expect(loadBacktestHistory()).toHaveLength(1);
  });

  it('builds publication-grade Markdown, CSV, JSON reports and safe print trigger', async () => {
    const events = ingestHistoricalEventsIntoList([], CURATED_HISTORICAL_EVENT_SEEDS).events;
    const fc = publishImmutableForecast(
      generateStructuredForecastDraft({
        reportType: 'annual_samvatsara',
        year: 2026,
        countryId: 'IN',
        settings: DEFAULT_IN_SETTINGS,
      }),
      '2026-01-01T00:00:00Z',
    );
    const ver = recordForecastVerification({
      forecastId: fc.forecastId,
      outcome: 'match',
      reviewer: 'Verification Panel',
      reviewNotes: 'Observed criteria matched official CPI release.',
      verifiedAtUtc: '2026-12-31T00:00:00Z',
    });
    const bt = runMediniChronologicalBacktest({
      name: 'India Seismic Window',
      triggerKey: 'visible_or_global_eclipse',
      triggerLabel: 'Eclipses',
      targetCategories: ['earthquakes', 'cyclones'],
      countryId: 'IN',
      trainStartYear: 2018,
      trainEndYear: 2021,
      testStartYear: 2022,
      testEndYear: 2025,
      settings: DEFAULT_IN_SETTINGS,
      events,
    });

    const ctx = {
      title: 'AV Medini Audit Dossier 2026',
      countryId: 'IN',
      year: 2026,
      settings: DEFAULT_IN_SETTINGS,
      forecasts: [fc],
      verifications: [ver],
      backtests: [bt],
      generatedAtUtc: '2026-02-01T00:00:00Z',
    };

    const md = buildMediniMarkdownReport(ctx);
    expect(md).toContain('# AV Medini Audit Dossier 2026');
    expect(md).toContain(fc.contentIntegrityHash);
    expect(md).toContain('Methodological & Scientific Boundary Notice');

    const fcCsv = buildMediniForecastsAndVerificationsCsv([fc], [ver]);
    expect(fcCsv.split('\n')).toHaveLength(2);
    expect(fcCsv).toContain(fc.forecastId);
    expect(fcCsv).toContain('match');

    const btCsv = buildMediniBacktestsCsv([bt]);
    expect(btCsv.split('\n')).toHaveLength(2);
    expect(btCsv).toContain(bt.backtestId);

    const jsonBundle = JSON.parse(buildMediniJsonBundle(ctx));
    expect(jsonBundle.schema).toBe('av-medini-research-export-v1');
    expect(jsonBundle.forecasts).toHaveLength(1);
    expect(jsonBundle.backtests).toHaveLength(1);

    // Offline/Node safe fallback
    const printRes = await printMediniPublicationReport('AV Medini Test');
    expect(printRes.ok).toBe(false);
    expect(printRes.method).toBe('unsupported');
  });

  it('renders MediniVerificationCenterView cleanly in English and Hindi', () => {
    const htmlEn = renderToStaticMarkup(<MediniVerificationCenterView settings={DEFAULT_IN_SETTINGS} isHi={false} />);
    expect(htmlEn).toContain('PREDICTION VERIFICATION, OUT-OF-SAMPLE BACKTESTS');
    expect(htmlEn).toContain('Objective Outcome Ledger, Leak-Free Backtesting &amp; Publication Studio');
    expect(htmlEn).toContain('Outcome Classification Ledger');

    const htmlHi = renderToStaticMarkup(<MediniVerificationCenterView settings={DEFAULT_IN_SETTINGS} isHi={true} />);
    expect(htmlHi).toContain('भविष्यवाणी सत्यापन, बैकटेस्ट व प्रकाशन रिपोर्ट केंद्र');
    expect(htmlHi).toContain('निष्पक्ष परिणाम वर्गीकरण');
  });
});
