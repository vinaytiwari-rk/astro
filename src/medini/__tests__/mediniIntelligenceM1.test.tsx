import React from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import mediniIntelligenceSchemaSql from '../../../db/medini_intelligence_schema.sql?raw';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { MEDINI_DEPARTMENT_GROUPS, MEDINI_MENUS, MediniApp } from '../MediniApp';
import {
  computeDetectionLagSeconds,
  convertGlobalEventToHistoricalInput,
  GLOBAL_EVENT_DOMAINS,
  mapVerificationTierToLegacyStatus,
} from '../intelligence/eventTaxonomy';
import {
  classifyGdeltArticleDomain,
  MEDINI_INTELLIGENCE_SOURCES,
  normalizeEonetPayloadToGlobalEvents,
  normalizeGdacsPayloadToGlobalEvents,
  normalizeGdeltPayloadToGlobalEvents,
  normalizeNwsAlertsPayloadToGlobalEvents,
  normalizeRssFeedItemsToGlobalEvents,
  normalizeUsgsPayloadToGlobalEvents,
  RSS_FEED_CATALOG,
} from '../intelligence/globalEventConnectors';
import {
  analyzeVerifiedEventAstrology,
  canPollSource,
  evaluateCustomAlertsForEvents,
  loadDefaultSourceHealth,
  mergeIntelligenceEvents,
  updateSourceHealthFromResult,
  type CustomAlertRule,
} from '../intelligence/adaptiveMonitoringScheduler';
import { MediniGlobalMonitorView } from '../pages/MediniGlobalMonitorView';
import type { MediniSettings } from '../types';

function installInMemoryStorage(): void {
  const store = new Map<string, string>();
  const mockStorage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(k: string) {
      return store.has(k) ? store.get(k)! : null;
    },
    key(i: number) {
      return Array.from(store.keys())[i] ?? null;
    },
    removeItem(k: string) {
      store.delete(k);
    },
    setItem(k: string, v: string) {
      store.set(k, String(v));
    },
  };
  Object.defineProperty(globalThis, 'localStorage', { value: mockStorage, configurable: true, writable: true });
  Object.defineProperty(globalThis, 'window', {
    value: { localStorage: mockStorage, location: { hash: '' } },
    configurable: true,
    writable: true,
  });
}

const SETTINGS: MediniSettings = {
  ayanamsa: 'lahiri',
  nodeMode: 'mean',
  selectedCountryId: 'IN',
  selectedRegionId: null,
  referenceEpochYear: 2026,
};

describe('AV Medini Intelligence Milestone 1 — Global Event Intelligence Foundation', () => {
  beforeEach(() => {
    installInMemoryStorage();
  });

  it('defines all 20 event domains including air, land, water accidents & 7-department UI groups', () => {
    expect(GLOBAL_EVENT_DOMAINS).toHaveLength(20);
    const ids = GLOBAL_EVENT_DOMAINS.map((d) => d.id);
    expect(ids).toEqual(
      expect.arrayContaining([
        'politics',
        'geopolitics',
        'war_military',
        'earth_geology',
        'water_flood',
        'weather_climate',
        'air_accidents',
        'land_accidents',
        'water_accidents',
        'industrial_disasters',
        'economy',
        'financial_markets',
        'agriculture',
        'public_health',
        'society',
        'science_space',
        'infrastructure',
        'institutions',
        'maritime_trade',
        'environment',
      ])
    );

    const airDomain = GLOBAL_EVENT_DOMAINS.find((d) => d.id === 'air_accidents');
    expect(airDomain?.subcategories.map((s) => s.id)).toEqual(
      expect.arrayContaining(['aircraft_crash', 'emergency_landing', 'missing_aircraft'])
    );
    expect(MEDINI_DEPARTMENT_GROUPS).toHaveLength(7);
    expect(MEDINI_MENUS.some((m) => m.id === 'event-monitor')).toBe(true);
    expect(MEDINI_MENUS.some((m) => m.id === 'accidents-intelligence')).toBe(true);
  });

  it('normalizes GDELT 2.0 wire articles into Level 1 Detected events and separates timestamps cleanly', () => {
    const detectedAt = '2026-12-02T11:30:00.000Z';
    const gdeltPayload = {
      articles: [
        {
          url: 'https://example.org/aviation-1',
          title: 'Regional airliner performs emergency landing at Delhi airport',
          seendate: '20261202T110000Z',
          domain: 'aviationwire.example',
          sourcecountry: 'India',
        },
        {
          url: 'https://example.org/rail-2',
          title: 'Express train derailment disrupts trunk rail corridor',
          seendate: '20261202T104500Z',
          domain: 'railnews.example',
          sourcecountry: 'India',
        },
      ],
    };

    const parsed = normalizeGdeltPayloadToGlobalEvents(gdeltPayload, detectedAt);
    expect(parsed).toHaveLength(2);
    expect(parsed[0].domain).toBe('air_accidents');
    expect(parsed[0].subcategory).toBe('emergency_landing');
    expect(parsed[0].verificationLevel).toBe('level_1_detected');
    expect(parsed[0].lifecycleStatus).toBe('developing');
    expect(parsed[0].sourcePublishedAtUtc).toBe('2026-12-02T11:00:00.000Z');
    expect(parsed[0].detectedAtUtc).toBe(detectedAt);
    expect(parsed[0].detectionLagSeconds).toBe(1800);
    expect(parsed[0].astrologyAnalysisStatus).toBe('skipped_unconfirmed');

    expect(parsed[1].domain).toBe('land_accidents');
    expect(classifyGdeltArticleDomain('Ferry capsize leaves dozens rescued').domain).toBe('water_accidents');
  });

  it('normalizes USGS, GDACS, NWS NOAA & NASA EONET payloads and clusters multi-source corroboration cleanly', () => {
    const pubIso = '2026-12-01T14:00:00.000Z';
    const pubMs = Date.parse(pubIso);

    const gdacs = normalizeGdacsPayloadToGlobalEvents(
      {
        features: [
          {
            geometry: { coordinates: [141.9, 38.1] },
            properties: {
              eventid: '1001',
              eventtype: 'EQ',
              alertlevel: 'Orange',
              country: 'Japan',
              eventname: 'Offshore Sendai Earthquake',
              fromdate: pubIso,
            },
          },
          {
            geometry: { coordinates: [85.2, 19.8] },
            properties: {
              eventid: '1002',
              eventtype: 'TC',
              alertlevel: 'Red',
              country: 'India',
              eventname: 'Bay of Bengal Severe Cyclone',
              fromdate: pubIso,
            },
          },
        ],
      },
      '2026-12-01T14:05:00.000Z'
    );

    expect(gdacs).toHaveLength(2);
    expect(gdacs[0].domain).toBe('earth_geology');
    expect(gdacs[0].verificationLevel).toBe('level_2_corroborated');
    expect(gdacs[1].domain).toBe('weather_climate');
    expect(gdacs[1].verificationLevel).toBe('level_3_officially_confirmed');

    const usgs = normalizeUsgsPayloadToGlobalEvents(
      {
        features: [
          {
            id: 'us7000abc',
            geometry: { coordinates: [141.92, 38.12, 24] },
            properties: {
              mag: 6.6,
              place: 'Off East Coast of Honshu, Japan',
              time: pubMs,
              updated: pubMs + 120_000,
              title: 'M 6.6 - Off East Coast of Honshu, Japan',
            },
          },
        ],
      },
      '2026-12-01T14:03:00.000Z'
    );
    expect(usgs[0].verificationLevel).toBe('level_3_officially_confirmed');

    // Merge GDACS + USGS for the exact same Sendai region/window into 1 canonical corroborated event
    const merged = mergeIntelligenceEvents(gdacs, usgs);
    const sendaiEvents = merged.events.filter((e) => e.countryId === 'JP');
    expect(sendaiEvents).toHaveLength(1);
    expect(sendaiEvents[0].mentions).toHaveLength(2);
    expect(sendaiEvents[0].verificationLevel).toBe('level_3_officially_confirmed');
    expect(sendaiEvents[0].confidenceBasis).toContain('GDACS');
    expect(sendaiEvents[0].confidenceBasis).toContain('USGS');

    const nws = normalizeNwsAlertsPayloadToGlobalEvents(
      {
        features: [
          {
            properties: {
              id: 'urn:oid:test',
              event: 'Flash Flood Warning',
              severity: 'Severe',
              areaDesc: 'Texas Gulf Coast',
              effective: pubIso,
              sent: pubIso,
              headline: 'Flash Flood Warning issued for Gulf Coast',
            },
          },
        ],
      },
      '2026-12-01T14:01:00.000Z'
    );
    expect(nws[0].domain).toBe('water_flood');

    const eonet = normalizeEonetPayloadToGlobalEvents(
      {
        events: [
          {
            id: 'EONET_99',
            title: 'Mount Etna Activity',
            categories: [{ id: 'volcanoes', title: 'Volcanoes' }],
            geometry: [{ date: pubIso, coordinates: [14.99, 37.75] }],
          },
        ],
      },
      '2026-12-01T14:10:00.000Z'
    );
    expect(eonet[0].domain).toBe('earth_geology');
    expect(eonet[0].subcategory).toBe('volcanic_eruption');
  });

  it('enforces adaptive scheduler rate-limit cooldowns, source-backed alerts, and decoupled event astrology', () => {
    const initialHealth = loadDefaultSourceHealth();
    const gdeltCfg = MEDINI_INTELLIGENCE_SOURCES.find((s) => s.id === 'gdelt_doc_v2');
    expect(gdeltCfg?.minPollIntervalSeconds).toBe(900);

    const updatedHealth = updateSourceHealthFromResult(
      initialHealth,
      {
        sourceId: 'gdelt_doc_v2',
        status: 'healthy',
        httpStatus: 200,
        fetchedAtUtc: '2026-12-02T10:00:00.000Z',
        latencyMs: 320,
        events: [],
      },
      0
    );

    const gdeltHealth = updatedHealth.find((h) => h.sourceId === 'gdelt_doc_v2');
    // Polling 5 minutes later should be gated by 15-min politeness cooldown
    const tooEarly = canPollSource(gdeltHealth, Date.parse('2026-12-02T10:05:00.000Z'), false);
    expect(tooEarly.allowed).toBe(false);
    // Polling 16 minutes later is permitted
    const eligible = canPollSource(gdeltHealth, Date.parse('2026-12-02T10:16:00.000Z'), false);
    expect(eligible.allowed).toBe(true);

    const unconfirmedWire = normalizeGdeltPayloadToGlobalEvents(
      {
        articles: [
          {
            title: 'Major earthquake felt near Tokyo',
            seendate: '20261202T095500Z',
            domain: 'news.example',
            sourcecountry: 'Japan',
          },
        ],
      },
      '2026-12-02T10:00:00.000Z'
    )[0];

    const strictRule: CustomAlertRule = {
      id: 'r-strict',
      name: 'Confirmed Only',
      domains: ['earth_geology'],
      countryIds: [],
      minVerificationLevel: 'level_2_corroborated',
      minSeverityScore: 6,
      enabled: true,
    };

    // Unconfirmed Level 1 report MUST NOT trigger a Level 2 alert
    expect(evaluateCustomAlertsForEvents([unconfirmedWire], [strictRule], [])).toHaveLength(0);

    // Gating astrology on Level 1 unless explicitly computed experimentally
    const skippedAstro = analyzeVerifiedEventAstrology(unconfirmedWire, {
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
      allowDevelopingExperimental: false,
    });
    expect(skippedAstro.astrologyAnalysisStatus).toBe('skipped_unconfirmed');

    const experimentalAstro = analyzeVerifiedEventAstrology(unconfirmedWire, {
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
      allowDevelopingExperimental: true,
    });
    expect(experimentalAstro.astrologyAnalysisStatus).toBe('computed');
    expect(experimentalAstro.astrologySummary?.lagnaSign).toBeTruthy();
    expect(experimentalAstro.confidenceBasis).toContain('Single-source GDELT 2.0');

    expect(computeDetectionLagSeconds('2026-12-02T10:00:00.000Z', '2026-12-02T10:02:30.000Z')).toBe(150);
    expect(mapVerificationTierToLegacyStatus('level_3_officially_confirmed', 'updated')).toBe('verified');
    expect(convertGlobalEventToHistoricalInput(experimentalAstro).category).toBe('earthquakes');
  });

  it('includes all 16 additive PostgreSQL tables in db/medini_intelligence_schema.sql', () => {
    const sql = mediniIntelligenceSchemaSql;
    const expectedTables = [
      'medini_event_categories',
      'medini_event_types',
      'medini_event_locations',
      'medini_event_mentions',
      'medini_event_updates',
      'medini_event_evidence',
      'medini_event_verifications',
      'medini_event_relationships',
      'medini_source_registry',
      'medini_source_fetch_logs',
      'medini_source_health',
      'medini_monitoring_jobs',
      'medini_event_alerts',
      'medini_event_charts',
      'medini_event_analysis',
      'medini_historical_matches',
    ];
    for (const tbl of expectedTables) {
      expect(sql).toContain(`CREATE TABLE IF NOT EXISTS medini.${tbl}`);
    }
  });

  it('renders MediniGlobalMonitorView and the 7-department MediniApp navigation cleanly', () => {
    const monitorHtml = renderToStaticMarkup(
      <MediniGlobalMonitorView settings={SETTINGS} isHi={false} />
    );
    expect(monitorHtml).toContain('Global Events Intelligence');
    expect(monitorHtml).toContain('Safety Integrity Policy');
    expect(monitorHtml).toContain('GDELT 2.0 Global Event &amp; News Wire');
    expect(monitorHtml).toContain('GDACS (UN / European Commission Disaster Alerts)');

    const appHtml = renderToStaticMarkup(
      <LanguageProvider>
        <MediniApp theme="light" onToggleTheme={() => {}} onSwitchMode={() => {}} />
      </LanguageProvider>
    );
    expect(appHtml).toContain('A. WORLD INTELLIGENCE');
    expect(appHtml).toContain('E. ACCIDENTS &amp; HUMAN EVENTS');
    expect(appHtml).toContain('Global Event Monitor');
    expect(appHtml).toContain('Toggle Medini Menu');
    expect(appHtml).toContain('LIVE MUNDANE PREDICTIONS');
  });

  it('normalizes real-time RSS/Atom feeds (PIB India, USGS Atom, GDACS, BBC) cleanly', () => {
    expect(RSS_FEED_CATALOG.length).toBeGreaterThanOrEqual(5);
    const pibEvents = normalizeRssFeedItemsToGlobalEvents(
      'pib_india',
      [
        {
          feedId: 'pib_india',
          title: 'Union Cabinet approves infrastructure rail corridor upgrade',
          publishedUtc: '2026-12-02T12:00:00Z',
          summary: 'Official PIB India press release.',
        },
      ],
      '2026-12-02T12:02:00Z'
    );
    expect(pibEvents).toHaveLength(1);
    expect(pibEvents[0].countryId).toBe('IN');
    expect(pibEvents[0].verificationLevel).toBe('level_3_officially_confirmed');
    expect(pibEvents[0].detectionLagSeconds).toBe(120);
  });
});
