import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MEDINI_EVENT_CATEGORIES } from '../events/historicalEventTypes';
import { CURATED_HISTORICAL_EVENT_SEEDS } from '../events/historicalEventBaseline';
import {
  filterHistoricalEvents,
  importEventsFromCsvPayload,
  importEventsFromJsonPayload,
  ingestHistoricalEventsIntoList,
  parseHistoricalEventsCsv,
} from '../events/historicalEventStore';
import {
  MEDINI_EXTERNAL_PROVIDERS,
  fetchNasaEonetEvents,
  fetchUsgsEarthquakes,
  fetchWorldBankIndicator,
  normalizeNasaEonetEvents,
  normalizeUsgsGeoJsonFeatures,
  normalizeWorldBankResponse,
} from '../data-sources/scientificDataProviders';
import { MediniHistoricalEventsView } from '../pages/MediniHistoricalEventsView';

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

describe('AV Medini Phase 6 — Historical Events & Verified Scientific Data Providers', () => {
  beforeEach(() => {
    installInMemoryStorageStub();
  });

  it('covers all 21 historical event categories and separates occurrence time from publication time', () => {
    expect(MEDINI_EVENT_CATEGORIES).toHaveLength(21);
    const baseline = ingestHistoricalEventsIntoList([], CURATED_HISTORICAL_EVENT_SEEDS);
    expect(baseline.rejectedCount).toBe(0);
    expect(baseline.events.length).toBeGreaterThanOrEqual(12);

    const bhuj = baseline.events.find((e) => e.id === 'hist-in-2001-bhuj-earthquake');
    expect(bhuj).toBeDefined();
    expect(bhuj?.eventStartUtc).toBe('2001-01-26T03:16:40.000Z');
    expect(bhuj?.publishedAtUtc).toBe('2001-01-26T03:35:00.000Z');
    expect(bhuj?.eventStartUtc).not.toBe(bhuj?.publishedAtUtc);
    expect(bhuj?.localTimeIso).toBe('2001-01-26T08:46:40+05:30');
    expect(bhuj?.timezoneId).toBe('Asia/Kolkata');
  });

  it('deduplicates multi-source reports without double-counting events', () => {
    const firstPass = ingestHistoricalEventsIntoList([], CURATED_HISTORICAL_EVENT_SEEDS);
    const initialCount = firstPass.events.length;

    // Secondary agency reporting the 2001 Bhuj earthquake within spatial & temporal proximity
    const duplicateReport = ingestHistoricalEventsIntoList(firstPass.events, [
      {
        title: 'Gujarat Kutch Mw 7.7 Tremor Secondary Bulletin',
        summary: 'Secondary seismic bulletin confirming Mw 7.7 strike-slip/reverse rupture in Kutch.',
        category: 'earthquakes',
        countryId: 'IN',
        locationName: 'Bhuj, Gujarat',
        latitude: 23.45,
        longitude: 70.28,
        eventStartUtc: '2001-01-26T03:16:45Z',
        timezoneId: 'Asia/Kolkata',
        severity: 'critical',
        numericValue: 7.7,
        numericUnit: 'Mw',
        verificationStatus: 'verified',
        source: {
          providerId: 'ncs_india_archive',
          providerName: 'National Center for Seismology (Secondary Bulletin)',
          externalRecordId: 'NCS-2001-0126',
          publishedAtUtc: '2001-01-26T04:10:00Z',
          retrievedAtUtc: '2026-01-02T00:00:00Z',
        },
      },
    ]);

    expect(duplicateReport.insertedCount).toBe(0);
    expect(duplicateReport.mergedDuplicateCount).toBe(1);
    expect(duplicateReport.events).toHaveLength(initialCount);

    const bhujMerged = duplicateReport.events.find((e) => e.id === 'hist-in-2001-bhuj-earthquake');
    expect(bhujMerged?.sources).toHaveLength(2);
    expect(bhujMerged?.sources[1].providerId).toBe('ncs_india_archive');
  });

  it('rejects malformed dates, inverted time windows, and missing publication timestamps', () => {
    const res = ingestHistoricalEventsIntoList([], [
      {
        title: 'Bad Date Event',
        summary: 'Invalid UTC',
        category: 'politics',
        countryId: 'IN',
        locationName: 'Delhi',
        eventStartUtc: 'not-a-date',
        source: {
          providerId: 'test',
          providerName: 'Test',
          publishedAtUtc: '2024-01-01T00:00:00Z',
          retrievedAtUtc: '2024-01-01T00:00:00Z',
        },
      },
      {
        title: 'Inverted End Date',
        summary: 'End before start',
        category: 'floods',
        countryId: 'IN',
        locationName: 'Assam',
        eventStartUtc: '2024-07-10T00:00:00Z',
        eventEndUtc: '2024-07-05T00:00:00Z',
        source: {
          providerId: 'test',
          providerName: 'Test',
          publishedAtUtc: '2024-07-11T00:00:00Z',
          retrievedAtUtc: '2024-07-11T00:00:00Z',
        },
      },
    ]);

    expect(res.insertedCount).toBe(0);
    expect(res.rejectedCount).toBe(2);
    expect(res.errors).toHaveLength(2);
  });

  it('validates CSV and JSON manual imports and filters across category/country/status', () => {
    const csv = [
      'title,category,countryId,locationName,eventStartUtc,publishedAtUtc,timezoneId,severity,numericValue,numericUnit,verificationStatus,providerName,externalRecordId,summary',
      '"2024 Cyclone Dana Landfall, Odisha",cyclones,IN,Odisha Coast,2024-10-24T19:00:00Z,2024-10-25T02:00:00Z,Asia/Kolkata,high,115,km/h,verified,IMD Archive,IMD-DANA-2024,Cyclone landfall',
    ].join('\n');

    const parsed = parseHistoricalEventsCsv(csv);
    expect(parsed.parseErrors).toHaveLength(0);
    expect(parsed.inputs).toHaveLength(1);
    expect(parsed.inputs[0].title).toBe('2024 Cyclone Dana Landfall, Odisha');

    const firstImport = importEventsFromCsvPayload(csv);
    expect(firstImport.insertedCount).toBe(1);

    // Re-importing same record merges cleanly instead of duplicating
    const secondImport = importEventsFromJsonPayload(JSON.stringify(parsed.inputs));
    expect(secondImport.insertedCount).toBe(0);
    expect(secondImport.mergedDuplicateCount).toBe(1);

    const cyclonesIn = filterHistoricalEvents(secondImport.events, {
      category: 'cyclones',
      countryId: 'IN',
      verificationStatus: 'verified',
    });
    expect(cyclonesIn.length).toBeGreaterThanOrEqual(2);
  });

  it('normalizes USGS, NASA EONET, and World Bank API payloads accurately', () => {
    const usgsEvents = normalizeUsgsGeoJsonFeatures(
      [
        {
          id: 'us7000test',
          properties: {
            mag: 6.8,
            place: 'Near Honshu Coast, Japan',
            time: Date.parse('2025-02-01T01:00:00Z'),
            updated: Date.parse('2025-02-01T01:25:00Z'),
            title: 'M 6.8 - Near Honshu Coast, Japan',
          },
          geometry: { coordinates: [141.5, 37.8, 25] },
        },
      ],
      '2025-02-02T00:00:00Z',
    );
    expect(usgsEvents).toHaveLength(1);
    expect(usgsEvents[0].countryId).toBe('JP');
    expect(usgsEvents[0].severity).toBe('high');
    expect(usgsEvents[0].eventStartUtc).toBe('2025-02-01T01:00:00.000Z');
    expect(usgsEvents[0].source.publishedAtUtc).toBe('2025-02-01T01:25:00.000Z');

    const eonetEvents = normalizeNasaEonetEvents([
      {
        id: 'EONET_999',
        title: 'Severe Cyclone Track in Bay of Bengal',
        categories: [{ id: 'severeStorms', title: 'Severe Storms' }],
        geometry: [{ date: '2025-05-10T06:00:00Z', coordinates: [87.2, 19.5] }],
      },
    ]);
    expect(eonetEvents).toHaveLength(1);
    expect(eonetEvents[0].category).toBe('cyclones');

    const wbRows = normalizeWorldBankResponse(
      [
        { page: 1, pages: 1, total: 1 },
        [
          {
            indicator: { id: 'FP.CPI.TOTL.ZG', value: 'Inflation, consumer prices (annual %)' },
            country: { id: 'IN', value: 'India' },
            date: '2024',
            value: 4.95,
          },
        ],
      ],
      'IN',
      '%',
    );
    expect(wbRows).toHaveLength(1);
    expect(wbRows[0].year).toBe(2024);
    expect(wbRows[0].value).toBe(4.95);
  });

  it('reports unavailable status honestly when live external provider calls fail offline', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network offline'));

    const usgsRes = await fetchUsgsEarthquakes({ startDateIso: '2025-01-01', endDateIso: '2025-02-01' });
    const eonetRes = await fetchNasaEonetEvents(10);
    const wbRes = await fetchWorldBankIndicator({ countryId: 'IN', indicatorCode: 'FP.CPI.TOTL.ZG', unit: '%' });

    expect(usgsRes.ok).toBe(false);
    expect(usgsRes.availability).toBe('unavailable');
    expect(usgsRes.data).toHaveLength(0);

    expect(eonetRes.ok).toBe(false);
    expect(eonetRes.availability).toBe('unavailable');

    expect(wbRes.ok).toBe(false);
    expect(wbRes.availability).toBe('unavailable');

    expect(MEDINI_EXTERNAL_PROVIDERS.some((p) => p.availability === 'manual_import_only')).toBe(true);
    fetchSpy.mockRestore();
  });

  it('renders Historical Events Registry view cleanly in English and Hindi with Event vs Publication UTC provenance', () => {
    const htmlEn = renderToStaticMarkup(<MediniHistoricalEventsView selectedCountryId="IN" isHi={false} />);
    expect(htmlEn).toContain('Global &amp; India Historical Event Registry');
    expect(htmlEn).toContain('2001 Gujarat (Bhuj) Earthquake');
    expect(htmlEn).toContain('earthquakes::IN::2001-01-26::');
    expect(htmlEn).toContain('2001-01-26T03:16:40.000Z');
    expect(htmlEn).toContain('2001-01-26T03:35:00.000Z');
    expect(htmlEn).toContain('Scientific Indicators');
    expect(htmlEn).toContain('External Provider Policy');

    const htmlHi = renderToStaticMarkup(<MediniHistoricalEventsView selectedCountryId="IN" isHi={true} />);
    expect(htmlHi).toContain('विश्व व भारत ऐतिहासिक घटना रजिस्ट्री');
    expect(htmlHi).toContain('वैज्ञानिक संकेतक');
  });
});
