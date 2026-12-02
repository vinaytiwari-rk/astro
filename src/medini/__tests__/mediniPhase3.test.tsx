import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import mediniSchemaSql from '../../../db/medini_schema.sql?raw';
import { LanguageProvider } from '../../i18n/LanguageContext';
import {
  CLASSICAL_SAMHITA_RULES,
  CLASSICAL_SAMHITA_SOURCES,
  filterClassicalRules,
} from '../classical/classicalSamhitaRegistry';
import { getCountryChartCandidates } from '../geography/countryChartsCatalog';
import {
  getRegionsByType,
  getRegionsForCountry,
  MEDINI_CONTINENTS,
  MEDINI_COUNTRIES,
  MEDINI_REGIONS,
  searchGlobalCitiesForMedini,
} from '../geography/globalGeographyCatalog';
import { MediniApp } from '../MediniApp';
import { MediniClassicalLibraryView } from '../pages/MediniClassicalLibraryView';
import { MediniCountryChartsView } from '../pages/MediniCountryChartsView';
import { MediniGeographyExplorer } from '../pages/MediniGeographyExplorer';
import { MediniSettingsPanel } from '../pages/MediniSettingsPanel';
import { MediniWorldDashboard } from '../pages/MediniWorldDashboard';
import {
  addCustomCountryChart,
  addExperimentalRule,
  loadCustomCountryCharts,
  loadExperimentalRules,
  loadMediniSettings,
  saveMediniSettings,
} from '../services/mediniRepository';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(k: string) {
      return store.get(k) ?? null;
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
}

describe('AV Medini Phase 3 Foundation (Schema, Geography, Country Charts, Classical Registry)', () => {
  const originalWindow = (globalThis as { window?: unknown }).window;

  beforeEach(() => {
    const storage = createMemoryStorage();
    (globalThis as { window?: unknown }).window = {
      localStorage: storage,
      location: { hash: '', protocol: 'http:', hostname: 'localhost' },
    };
  });

  afterEach(() => {
    (globalThis as { window?: unknown }).window = originalWindow;
  });

  it('defines PostgreSQL `medini` schema cleanly with all 21 isolated tables and non-destructive DDL', () => {
    const sql = mediniSchemaSql;

    expect(sql).toContain('CREATE SCHEMA IF NOT EXISTS medini;');
    const expectedTables = [
      'medini_countries',
      'medini_regions',
      'medini_geographical_boundaries',
      'medini_country_charts',
      'medini_chart_snapshots',
      'medini_planetary_positions',
      'medini_celestial_events',
      'medini_classical_sources',
      'medini_classical_rules',
      'medini_rule_conditions',
      'medini_rule_results',
      'medini_events',
      'medini_event_sources',
      'medini_indicators',
      'medini_forecasts',
      'medini_forecast_rules',
      'medini_verifications',
      'medini_research_cases',
      'medini_backtests',
      'medini_data_sources',
      'medini_audit_logs',
    ];
    for (const tbl of expectedTables) {
      expect(sql).toContain(`CREATE TABLE IF NOT EXISTS medini.${tbl}`);
    }
    expect(sql).not.toMatch(/\bDROP\s+TABLE\b/i);
    expect(sql).not.toMatch(/\bDROP\s+SCHEMA\b/i);
  });

  it('provides balanced India and global geography across Continents, Countries, States, Districts, Agricultural, Coastal & Border regions', () => {
    expect(MEDINI_CONTINENTS.length).toBe(6);
    expect(MEDINI_COUNTRIES.some((c) => c.countryId === 'IN')).toBe(true);
    expect(MEDINI_COUNTRIES.some((c) => c.countryId === 'US')).toBe(true);
    expect(MEDINI_COUNTRIES.some((c) => c.countryId === 'GB')).toBe(true);
    expect(MEDINI_COUNTRIES.some((c) => c.countryId === 'JP')).toBe(true);

    expect(getRegionsByType('agricultural_region').length).toBeGreaterThanOrEqual(3);
    expect(getRegionsByType('coastal_region').length).toBeGreaterThanOrEqual(4);
    expect(getRegionsByType('border_region').length).toBeGreaterThanOrEqual(2);
    expect(getRegionsForCountry('IN').length).toBeGreaterThanOrEqual(8);
    expect(getRegionsForCountry('US').length).toBeGreaterThanOrEqual(4);

    for (const r of MEDINI_REGIONS) {
      expect(Number.isFinite(r.latitude)).toBe(true);
      expect(Number.isFinite(r.longitude)).toBe(true);
      expect(r.timezone.length).toBeGreaterThan(0);
    }

    const delhiMatches = searchGlobalCitiesForMedini('Delhi', 'India', 5);
    expect(delhiMatches.length).toBeGreaterThanOrEqual(1);
    expect(delhiMatches[0].timezone).toBe('Asia/Kolkata');
  });

  it('maintains multi-candidate country charts with explicit time reliability & uncertainty documentation', () => {
    const inCharts = getCountryChartCandidates('IN');
    expect(inCharts.length).toBeGreaterThanOrEqual(2);
    expect(inCharts.some((c) => c.eventType === 'independence')).toBe(true);
    expect(inCharts.some((c) => c.eventType === 'republic')).toBe(true);

    const usCharts = getCountryChartCandidates('US');
    expect(usCharts.length).toBeGreaterThanOrEqual(2);
    expect(usCharts.some((c) => c.timeReliability === 'disputed')).toBe(true);
  });

  it('enforces Classical Research Registry provenance and isolates Experimental additions from Verified scripture', () => {
    expect(CLASSICAL_SAMHITA_SOURCES.length).toBeGreaterThanOrEqual(3);
    expect(CLASSICAL_SAMHITA_RULES.length).toBeGreaterThanOrEqual(8);

    for (const rule of CLASSICAL_SAMHITA_RULES) {
      expect(rule.ruleId).toBeTruthy();
      expect(rule.chapterRef).toBeTruthy();
      expect(rule.verifiedTranslation).toBeTruthy();
      expect(rule.reviewer).toBeTruthy();
      expect(rule.sourceReference).toBeTruthy();
      expect(['verified_source', 'interpretation', 'experimental', 'retired']).toContain(rule.ruleStatus);
    }

    const updatedRules = addExperimentalRule({
      ruleId: 'EXP-TEST-01',
      chapterRef: 'Test Hypothesis',
      verseRef: 'Research test',
      verifiedTranslation: 'Hypothesis under audit',
      explanationEn: 'Test explanation',
      explanationHi: 'परीक्षण',
      conditions: [{ key: 'test', operator: 'custom', valueSummary: 'val' }],
      applicableCategory: 'planetary_conjunctions',
      applicableGeography: 'Global',
      indicatedOutcome: 'Neutral',
      reviewer: 'Test Suite',
      sourceReference: 'Test Harness',
    });

    expect(updatedRules[0].ruleStatus).toBe('experimental');
    expect(loadExperimentalRules()[0].ruleStatus).toBe('experimental');
    expect(filterClassicalRules({ status: 'verified_source', customRules: updatedRules }).every((r) => r.ruleStatus === 'verified_source')).toBe(true);
  });

  it('persists Medini settings & custom charts cleanly in offline store and renders all Phase 3 views', () => {
    const customSettings = {
      ...loadMediniSettings(),
      ayanamsa: 'raman' as const,
      selectedCountryId: 'US',
    };
    saveMediniSettings(customSettings);
    expect(loadMediniSettings().ayanamsa).toBe('raman');
    expect(loadMediniSettings().selectedCountryId).toBe('US');

    addCustomCountryChart({
      chartId: 'custom_us_test',
      countryId: 'US',
      eventType: 'foundation',
      labelEn: 'Custom Test Chart',
      labelHi: 'परीक्षण चार्ट',
      eventDateIso: '1776-07-04',
      localTimeHms: '12:00:00',
      timezone: 'America/New_York',
      locationName: 'Philadelphia',
      latitude: 39.95,
      longitude: -75.16,
      timeReliability: 'disputed',
      isPrimaryReference: false,
      historicalSource: 'Archival Note',
      uncertaintyNotesEn: 'Test candidate',
      uncertaintyNotesHi: 'परीक्षण',
    });
    expect(loadCustomCountryCharts().length).toBe(1);

    const mockHealth = {
      storageMode: 'fallback_offline' as const,
      postgresConfigured: false,
      mediniSchemaReady: false,
      adminWritesEnabled: false,
      checkedAtIso: '2026-12-02T00:00:00.000Z',
      note: 'Offline mode active',
    };

    const dashboardHtml = renderToStaticMarkup(
      <LanguageProvider lang="en" setLang={() => {}}>
        <MediniWorldDashboard
          settings={customSettings}
          backendHealth={mockHealth}
          customCharts={[]}
          experimentalRules={[]}
          selectedContinent="all"
          onSelectContinent={() => {}}
          onSelectCountry={() => {}}
          onNavigateMenu={() => {}}
          isHi={false}
        />
      </LanguageProvider>
    );
    expect(dashboardHtml).toContain('GLOBAL &amp; INDIA MUNDANE DASHBOARD');
    expect(dashboardHtml).toContain('Interactive World &amp; Regional Selection Map');

    const countryHtml = renderToStaticMarkup(
      <MediniCountryChartsView
        selectedCountryId="IN"
        customCharts={[]}
        onSelectCountry={() => {}}
        onAddCustomChart={() => {}}
        isHi={false}
      />
    );
    expect(countryHtml).toContain('India Independence (Ceremonial Midnight)');
    expect(countryHtml).toContain('Republic of India (Constitution Commencement)');

    const geoHtml = renderToStaticMarkup(
      <MediniGeographyExplorer selectedCountryId="IN" onSelectCountry={() => {}} isHi={false} />
    );
    expect(geoHtml).toContain('Indo-Gangetic Grain Belt');

    const libHtml = renderToStaticMarkup(
      <MediniClassicalLibraryView experimentalRules={[]} onAddExperimentalRule={() => {}} isHi={false} />
    );
    expect(libHtml).toContain('BS-RAHU-01');
    expect(libHtml).toContain('BS-YUDDHA-01');

    const settingsHtml = renderToStaticMarkup(
      <MediniSettingsPanel
        settings={customSettings}
        backendHealth={mockHealth}
        onUpdateSettings={() => {}}
        onReprobeBackend={() => {}}
        isHi={false}
      />
    );
    expect(settingsHtml).toContain('PostgreSQL Schema');

    const appHtml = renderToStaticMarkup(
      <LanguageProvider lang="en" setLang={() => {}}>
        <MediniApp theme="light" onToggleTheme={() => {}} onSwitchMode={() => {}} />
      </LanguageProvider>
    );
    expect(appHtml).toContain('AV MEDINI – WORLD ASTROLOGY');
  });
});
