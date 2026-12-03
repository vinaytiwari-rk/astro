import React from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { MEDINI_MENUS, MediniApp, type MediniMenuId } from '../MediniApp';
import {
  applyIndiaCompleteNorthernBoundary,
  getWorldAtlasCountryShapes,
} from '../geography/worldAtlasGeometry';
import { searchCountriesStatesAndCities } from '../geography/globalGeographyCatalog';
import {
  COUNTRY_CLASSICAL_RULING_SIGNS,
  MUNDANE_PLANET_SIGNIFICATIONS,
  MUNDANE_TWELVE_HOUSES,
  computeLunationMultiCountryImpact,
  computeMundaneCabinetAndHouseBrief,
} from '../classical/mundaneSignificationsCatalog';
import {
  evaluateLiveSkyTopicalDomains,
  evaluateNationalVarshaAndMuntha,
} from '../classical/liveTopicalMundaneEngine';
import { MediniLiveSkyTopicalPanel } from '../components/MediniLiveSkyTopicalPanel';
import { MediniMundaneSynthesisPanel } from '../components/MediniMundaneSynthesisPanel';
import { AstrologyModeSelector } from '../../modes/AstrologyModeSelector';
import {
  DUAL_MODE_STORAGE_KEYS,
  clearPreferredMode,
  loadPreferredMode,
  resolveInitialScreenState,
  savePreferredMode,
} from '../../modes/ModePreferenceService';
import { MediniWorldDashboard } from '../pages/MediniWorldDashboard';
import { MediniCountryChartsView } from '../pages/MediniCountryChartsView';
import { MediniRuleAnalysisView } from '../pages/MediniRuleAnalysisView';
import { MediniEconomyComparisonView } from '../pages/MediniEconomyComparisonView';
import { MediniWeatherAgriComparisonView } from '../pages/MediniWeatherAgriComparisonView';
import { MediniEclipsesEventsView } from '../pages/MediniEclipsesEventsView';
import { MediniPlanetaryCyclesView } from '../pages/MediniPlanetaryCyclesView';
import { MediniGeographyExplorer } from '../pages/MediniGeographyExplorer';
import { MediniForecastsView } from '../pages/MediniForecastsView';
import { MediniClassicalLibraryView } from '../pages/MediniClassicalLibraryView';
import { MediniHistoricalEventsView } from '../pages/MediniHistoricalEventsView';
import { MediniVerificationCenterView } from '../pages/MediniVerificationCenterView';
import { MediniSettingsPanel } from '../pages/MediniSettingsPanel';
import type { MediniBackendHealth, MediniSettings } from '../types';

function installInMemoryWindowAndStorage() {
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
  Object.defineProperty(globalThis, 'window', {
    value: { localStorage: mockStorage, location: { hash: '' } },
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

const OFFLINE_HEALTH: MediniBackendHealth = {
  storageMode: 'fallback_offline',
  postgresConfigured: false,
  mediniSchemaReady: false,
  adminWritesEnabled: false,
  checkedAtIso: '2026-01-01T00:00:00Z',
  note: 'Offline store verified.',
};

describe('AV Medini Phase 10 — End-to-End Platform & Dual-Mode Integration Sign-Off', () => {
  beforeEach(() => {
    installInMemoryWindowAndStorage();
  });

  it('registers all 15 baseline AV Medini modules cleanly inside the 7-department navigation', () => {
    expect(MEDINI_MENUS.length).toBeGreaterThanOrEqual(15);
    for (const item of MEDINI_MENUS) {
      expect(item.phaseTarget).toContain('Active');
    }

    const expectedBaselineIds: MediniMenuId[] = [
      'world-dashboard',
      'global-events',
      'india-analysis',
      'country-analysis',
      'geopolitical',
      'economy-financial',
      'weather-agriculture',
      'eclipse-planetary-events',
      'planetary-cycles',
      'regional-analysis',
      'annual-monthly-forecast',
      'classical-library',
      'historical-events',
      'prediction-verification',
      'data-sources-settings',
    ];
    const actualIds = MEDINI_MENUS.map((m) => m.id);
    for (const baseId of expectedBaselineIds) {
      expect(actualIds).toContain(baseId);
    }
  });

  it('preserves strict Dual-Mode storage isolation without altering Personal Astrology preferences', () => {
    // Seed personal preference key first
    localStorage.setItem(DUAL_MODE_STORAGE_KEYS.settings, JSON.stringify({ language: 'en', ayanamsa: 'lahiri' }));

    expect(resolveInitialScreenState()).toBe('selector');
    savePreferredMode('world');
    expect(loadPreferredMode()).toBe('world');
    expect(resolveInitialScreenState()).toBe('world');

    savePreferredMode('personal');
    expect(resolveInitialScreenState()).toBe('personal');

    clearPreferredMode();
    expect(resolveInitialScreenState()).toBe('selector');

    // Personal settings remain intact across all mode operations
    expect(JSON.parse(localStorage.getItem(DUAL_MODE_STORAGE_KEYS.settings) || '{}').ayanamsa).toBe('lahiri');
  });

  it('renders Mode Selector, full MediniApp shell, and every interactive view across all 15 sections without throwing', () => {
    const selectorHtml = renderToStaticMarkup(
      <LanguageProvider>
        <AstrologyModeSelector
          currentSavedMode={null}
          theme="dark"
          onToggleTheme={() => undefined}
          onSelectMode={() => undefined}
        />
      </LanguageProvider>,
    );
    expect(selectorHtml).toContain('AV ASTRO VIBE');
    expect(selectorHtml).toContain('PERSONAL ASTROLOGY');
    expect(selectorHtml).toContain('WORLD ASTROLOGY');

    const shellHtml = renderToStaticMarkup(
      <LanguageProvider>
        <MediniApp theme="light" onToggleTheme={() => undefined} onSwitchMode={() => undefined} />
      </LanguageProvider>,
    );
    expect(shellHtml).toContain('AV MEDINI');
    expect(shellHtml).toContain('SWITCH TO PERSONAL ASTROLOGY');
    expect(shellHtml).toContain('Print / PDF');
    expect(shellHtml).toContain('Natural Earth 110m Vector Atlas');
    expect(shellHtml).toContain('Search Country, State or City');

    const shapes = getWorldAtlasCountryShapes();
    expect(shapes.length).toBeGreaterThanOrEqual(170);
    // India (356) renders last on top of neighbors with complete Jammu & Kashmir + Ladakh boundary (37.08°N crown)
    expect(shapes[shapes.length - 1].countryId).toBe('IN');
    expect(shapes[shapes.length - 1].pathData).toContain('M');
    expect(shapes.some((s) => s.countryId === 'US')).toBe(true);

    const patchedInd = applyIndiaCompleteNorthernBoundary([
      [74.41, 31.69],
      [74.45, 32.77],
      [75.76, 34.51],
      [79.21, 32.99],
      [79.18, 32.48],
    ]);
    expect(patchedInd.some(([, lat]) => lat >= 37.0)).toBe(true);
    expect(patchedInd.some(([lon, lat]) => lon >= 79.8 && lat >= 35.0)).toBe(true);

    const kashmirHits = searchCountriesStatesAndCities('Kashmir', 10);
    expect(kashmirHits.some((h) => h.kind === 'state' && h.countryId === 'IN')).toBe(true);
    const srinagarHits = searchCountriesStatesAndCities('Srinagar', 10);
    expect(srinagarHits.some((h) => h.kind === 'city' && h.countryId === 'IN')).toBe(true);
    const japanHits = searchCountriesStatesAndCities('Tokyo', 10);
    expect(japanHits.some((h) => h.kind === 'city' && h.countryId === 'JP')).toBe(true);

    expect(MUNDANE_TWELVE_HOUSES).toHaveLength(12);
    expect(MUNDANE_PLANET_SIGNIFICATIONS).toHaveLength(12);
    expect(COUNTRY_CLASSICAL_RULING_SIGNS.some((c) => c.countryId === 'IN' && c.rulingSignName.includes('Virgo'))).toBe(true);

    const lunation = computeLunationMultiCountryImpact({ year: 2026, month: 6, settings: DEFAULT_IN_SETTINGS });
    expect(lunation.countryImpacts).toHaveLength(18);
    expect(lunation.countryImpacts.every((row) => row.houseAffected >= 1 && row.houseAffected <= 12)).toBe(true);

    const cabinet = computeMundaneCabinetAndHouseBrief({ year: 2026, countryId: 'IN', settings: DEFAULT_IN_SETTINGS });
    expect(cabinet.tenthLordEval.tenthLordHousePlaced).toBeGreaterThanOrEqual(1);
    expect(cabinet.tenthLordEval.tenthLordHousePlaced).toBeLessThanOrEqual(12);

    const synthHtml = renderToStaticMarkup(<MediniMundaneSynthesisPanel year={2026} settings={DEFAULT_IN_SETTINGS} isHi={false} />);
    expect(synthHtml).toContain('MUNDANE 12 HOUSES, PLANETARY CABINET, LUNATION MATRIX &amp; RULER COMPARISON');
    expect(synthHtml).toContain('1st House — Nation Body, Cabinet &amp; Public Health');

    // Verify 30-nation border click mapping & live sky evaluation on 2011-03-11 Sendai Japan earthquake
    expect(shapes.some((s) => s.countryId === 'IL')).toBe(true);
    expect(shapes.some((s) => s.countryId === 'UA')).toBe(true);
    expect(shapes.some((s) => s.countryId === 'NP')).toBe(true);

    const japan2011Report = evaluateLiveSkyTopicalDomains({
      utcMs: Date.parse('2011-03-11T05:46:24Z'),
      countryId: 'JP',
      settings: { ...DEFAULT_IN_SETTINGS, selectedCountryId: 'JP' },
    });
    expect(japan2011Report.weekdayName).toBe('Friday');
    expect(japan2011Report.d9Placements.find((p) => p.bodyId === 'Saturn')?.nakshatraName).toBe('Hasta');
    expect(japan2011Report.d9Placements.find((p) => p.bodyId === 'Mars')?.nakshatraName).toBe('Shatabhisha');
    expect(japan2011Report.panchangAlerts.length).toBeGreaterThanOrEqual(2);
    expect(japan2011Report.topicalDomains).toHaveLength(5);

    const inVarsha = evaluateNationalVarshaAndMuntha({ countryId: 'IN', targetYear: 2026, settings: DEFAULT_IN_SETTINGS });
    expect(inVarsha?.munthaHouseInMesha).toBeGreaterThanOrEqual(1);
    expect(inVarsha?.munthaHouseInMesha).toBeLessThanOrEqual(12);

    const liveSkyHtml = renderToStaticMarkup(<MediniLiveSkyTopicalPanel settings={DEFAULT_IN_SETTINGS} isHi={false} />);
    expect(liveSkyHtml).toContain('LIVE SKY GRAHAS, D9 PANCHA-TATVA');
    expect(liveSkyHtml).toContain('Jupiter–Saturn Synodic Cycle Meter');
    for (const item of MEDINI_MENUS.filter((m) => m.visibleInNav !== false)) {
      expect(shellHtml).toContain(item.labelEn.replace(/&/g, '&amp;'));
    }

    const pages = [
      <MediniWorldDashboard
        key="wd"
        settings={DEFAULT_IN_SETTINGS}
        backendHealth={OFFLINE_HEALTH}
        customCharts={[]}
        experimentalRules={[]}
        selectedContinent="all"
        onSelectContinent={() => undefined}
        onSelectCountry={() => undefined}
        onNavigateMenu={() => undefined}
        isHi={false}
      />,
      <MediniRuleAnalysisView key="ge" mode="global-events" settings={DEFAULT_IN_SETTINGS} experimentalRules={[]} onSelectCountry={() => undefined} isHi={false} />,
      <MediniCountryChartsView
        key="cc"
        selectedCountryId="IN"
        customCharts={[]}
        onSelectCountry={() => undefined}
        onAddCustomChart={() => undefined}
        forceIndiaHeader={false}
        isHi={false}
      />,
      <MediniEconomyComparisonView key="ec" settings={DEFAULT_IN_SETTINGS} isHi={false} />,
      <MediniWeatherAgriComparisonView key="wa" settings={DEFAULT_IN_SETTINGS} isHi={false} />,
      <MediniEclipsesEventsView key="ep" settings={DEFAULT_IN_SETTINGS} customCharts={[]} isHi={false} />,
      <MediniPlanetaryCyclesView key="pc" settings={DEFAULT_IN_SETTINGS} customCharts={[]} isHi={false} />,
      <MediniGeographyExplorer key="rg" selectedCountryId="IN" onSelectCountry={() => undefined} isHi={false} />,
      <MediniForecastsView key="fc" settings={DEFAULT_IN_SETTINGS} experimentalRules={[]} isHi={false} />,
      <MediniClassicalLibraryView key="cl" experimentalRules={[]} onAddExperimentalRule={() => undefined} isHi={false} />,
      <MediniHistoricalEventsView key="he" selectedCountryId="IN" isHi={false} />,
      <MediniVerificationCenterView key="vc" settings={DEFAULT_IN_SETTINGS} experimentalRules={[]} isHi={false} />,
      <MediniSettingsPanel key="st" settings={DEFAULT_IN_SETTINGS} backendHealth={OFFLINE_HEALTH} onUpdateSettings={() => undefined} onReprobeBackend={() => undefined} isHi={false} />,
    ];

    for (const node of pages) {
      const rendered = renderToStaticMarkup(node);
      expect(rendered.length).toBeGreaterThan(100);
    }
  }, 30000);
});
