import React from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { generateStructuredForecastDraft } from '../forecasts/mediniForecastEngine';
import {
  attemptMutatePublishedForecast,
  createForecastRevision,
  loadPublishedForecasts,
  loadVerificationRecords,
  publishImmutableForecast,
  recordForecastVerification,
  summarizeVerificationLedger,
  verifyForecastSnapshotIntegrity,
} from '../forecasts/mediniForecastStore';
import { MediniForecastsView } from '../pages/MediniForecastsView';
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

describe('AV Medini Phase 8 — Immutable Forecasts, Revisions & Objective Verifications', () => {
  beforeEach(() => {
    installInMemoryStorageStub();
  });

  it('generates structured annual & monthly drafts with falsifiable criteria and zero invented accuracy scores', () => {
    const annual = generateStructuredForecastDraft({
      reportType: 'annual_samvatsara',
      year: 2026,
      countryId: 'IN',
      settings: DEFAULT_IN_SETTINGS,
    });
    expect(annual.periodStart).toBe('2026-01-01');
    expect(annual.periodEnd).toBe('2026-12-31');
    expect(annual.expectedCriteria.length).toBeGreaterThanOrEqual(2);
    expect(annual.ruleProvenance.length).toBeGreaterThanOrEqual(5);
    expect(annual.uncertainties).toContain('National chart uncertainty:');
    expect(annual.limitations).toContain('No invented confidence percentage');

    const monthly = generateStructuredForecastDraft({
      reportType: 'monthly_sankranti',
      year: 2026,
      month: 2,
      countryId: 'IN',
      settings: DEFAULT_IN_SETTINGS,
    });
    expect(monthly.periodStart).toBe('2026-02-01');
    expect(monthly.periodEnd).toBe('2026-02-28');
  });

  it('locks immutable v1 forecasts, detects tampering, blocks in-place mutation, and branches v2 revisions cleanly', () => {
    const v1Draft = generateStructuredForecastDraft({
      reportType: 'annual_samvatsara',
      year: 2026,
      countryId: 'IN',
      settings: DEFAULT_IN_SETTINGS,
    });

    const publishedV1 = publishImmutableForecast(v1Draft, '2026-01-01T00:00:00Z');
    expect(publishedV1.forecastVersion).toBe(1);
    expect(publishedV1.parentForecastId).toBeNull();
    expect(Object.isFrozen(publishedV1)).toBe(true);
    expect(verifyForecastSnapshotIntegrity(publishedV1)).toBe(true);

    // Tampering with cloned text must fail integrity hash verification
    const tampered = { ...publishedV1, originalText: 'Retroactively rewritten prophecy' };
    expect(verifyForecastSnapshotIntegrity(tampered)).toBe(false);

    // Explicit attempt to overwrite published snapshot throws immutability error
    expect(() => attemptMutatePublishedForecast(publishedV1.forecastId)).toThrow(/Immutability violation blocked/i);

    // Creating a v2 revision preserves v1 untouched
    const v2Draft = generateStructuredForecastDraft({
      reportType: 'eclipse_window',
      year: 2026,
      countryId: 'IN',
      settings: DEFAULT_IN_SETTINGS,
    });
    const publishedV2 = createForecastRevision(publishedV1.forecastId, v2Draft, '2026-02-01T00:00:00Z');

    expect(publishedV2.forecastVersion).toBe(2);
    expect(publishedV2.parentForecastId).toBe(publishedV1.forecastId);

    const allStored = loadPublishedForecasts();
    expect(allStored).toHaveLength(2);
    const v1Reloaded = allStored.find((f) => f.forecastId === publishedV1.forecastId);
    expect(v1Reloaded?.originalText).toBe(publishedV1.originalText);
    expect(v1Reloaded?.contentIntegrityHash).toBe(publishedV1.contentIntegrityHash);
  });

  it('records objective outcome verifications and computes small-sample-aware ledger statistics', () => {
    const v1 = publishImmutableForecast(
      generateStructuredForecastDraft({
        reportType: 'annual_samvatsara',
        year: 2026,
        countryId: 'IN',
        settings: DEFAULT_IN_SETTINGS,
      }),
      '2026-01-01T00:00:00Z',
    );

    const ver1 = recordForecastVerification({
      forecastId: v1.forecastId,
      outcome: 'partial_match',
      matchedEventId: 'hist-in-2024-lok-sabha-result',
      matchedEventTitle: '2024 Indian General Election',
      reviewer: 'Research Panel',
      reviewNotes: 'Macro CPI stayed within forecast band; no severe seismic event.',
      verifiedAtUtc: '2026-12-31T23:59:00Z',
    });

    expect(ver1.outcome).toBe('partial_match');
    const records = loadVerificationRecords();
    expect(records).toHaveLength(1);

    const stats = summarizeVerificationLedger(records);
    expect(stats.partialCount).toBe(1);
    expect(stats.decidedCount).toBe(1);
    expect(stats.smallSampleDisclosure).toContain('< 10 threshold');
  });

  it('renders MediniForecastsView cleanly in English and Hindi including published snapshot ledger', () => {
    publishImmutableForecast(
      generateStructuredForecastDraft({
        reportType: 'ardra_monsoon',
        year: 2026,
        countryId: 'IN',
        settings: DEFAULT_IN_SETTINGS,
      }),
      '2026-06-01T00:00:00Z',
    );

    const htmlEn = renderToStaticMarkup(<MediniForecastsView settings={DEFAULT_IN_SETTINGS} isHi={false} />);
    expect(htmlEn).toContain('ANNUAL &amp; MONTHLY FORECASTS + IMMUTABLE VERSIONED SNAPSHOTS');
    expect(htmlEn).toContain('IMMUTABLE SNAPSHOT LEDGER (1)');
    expect(htmlEn).toContain('Integrity OK');

    const htmlHi = renderToStaticMarkup(<MediniForecastsView settings={DEFAULT_IN_SETTINGS} isHi={true} />);
    expect(htmlHi).toContain('वार्षिक एवं मासिक पूर्वानुमान');
    expect(htmlHi).toContain('अपरिवर्तनीय पूर्वानुमान बही (1)');
  }, 20000);
});
