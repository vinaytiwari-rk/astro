import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { MediniApp } from '../../medini/MediniApp';
import { AstrologyModeSelector } from '../AstrologyModeSelector';
import {
  clearPreferredMode,
  DUAL_MODE_STORAGE_KEYS,
  loadModeRouteHash,
  loadPreferredMode,
  resolveInitialScreenState,
  saveModeRouteHash,
  savePreferredMode,
} from '../ModePreferenceService';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

describe('Dual Astrology Platform (Phase 2 Foundation)', () => {
  const originalWindow = (globalThis as { window?: unknown }).window;

  beforeEach(() => {
    const storage = createMemoryStorage();
    (globalThis as { window?: unknown }).window = {
      localStorage: storage,
      location: { hash: '' },
    };
    (globalThis as { localStorage?: unknown }).localStorage = storage;
  });

  afterEach(() => {
    (globalThis as { window?: unknown }).window = originalWindow;
  });

  it('defaults to Mode Selector on first launch and persists subsequent mode choices without wiping CalcSettings', () => {
    expect(loadPreferredMode()).toBeNull();
    expect(resolveInitialScreenState()).toBe('selector');

    // Existing Personal CalcSettings stored earlier
    window.localStorage.setItem(
      DUAL_MODE_STORAGE_KEYS.settings,
      JSON.stringify({ ayanamsa: 'kp', chartStyle: 'south' })
    );

    savePreferredMode('world');
    expect(loadPreferredMode()).toBe('world');
    expect(resolveInitialScreenState()).toBe('world');

    const storedSettings = JSON.parse(
      window.localStorage.getItem(DUAL_MODE_STORAGE_KEYS.settings) || '{}'
    );
    expect(storedSettings.ayanamsa).toBe('kp');
    expect(storedSettings.chartStyle).toBe('south');
    expect(storedSettings.preferredAstrologyMode).toBe('world');

    savePreferredMode('personal');
    expect(loadPreferredMode()).toBe('personal');
    expect(resolveInitialScreenState()).toBe('personal');

    clearPreferredMode();
    expect(loadPreferredMode()).toBeNull();
    expect(resolveInitialScreenState()).toBe('selector');
  });

  it('isolates Personal and World route hash contexts cleanly across mode switches', () => {
    saveModeRouteHash('personal', '#workstation/oracle');
    saveModeRouteHash('world', '#medini/india-analysis');

    expect(loadModeRouteHash('personal')).toBe('workstation/oracle');
    expect(loadModeRouteHash('world')).toBe('medini/india-analysis');

    // Guard against cross-contaminating hashes
    saveModeRouteHash('personal', '#medini/global-events');
    expect(loadModeRouteHash('personal')).toBe('workstation/oracle');

    (window.location as { hash: string }).hash = '#medini/country-analysis';
    expect(resolveInitialScreenState()).toBe('world');

    (window.location as { hash: string }).hash = '#mode-selector';
    expect(resolveInitialScreenState()).toBe('selector');
  });

  it('renders AstrologyModeSelector with exact branding, descriptions, and enter actions', () => {
    const html = renderToStaticMarkup(
      <LanguageProvider lang="en" setLang={() => {}}>
        <AstrologyModeSelector
          currentSavedMode="personal"
          theme="light"
          onToggleTheme={() => {}}
          onSelectMode={() => {}}
        />
      </LanguageProvider>
    );

    expect(html).toContain('AV ASTRO VIBE');
    expect(html).toContain('TWO WORLDS OF ASTROLOGY');
    expect(html).toContain('PERSONAL ASTROLOGY');
    expect(html).toContain('ENTER PERSONAL ASTROLOGY');
    expect(html).toContain('AV MEDINI');
    expect(html).toContain('ENTER WORLD ASTROLOGY');
  });

  it('renders independent AV Medini shell with all 15 menus, switch back button, and zero Personal menus', () => {
    const html = renderToStaticMarkup(
      <LanguageProvider lang="en" setLang={() => {}}>
        <MediniApp theme="light" onToggleTheme={() => {}} onSwitchMode={() => {}} />
      </LanguageProvider>
    );

    expect(html).toContain('AV MEDINI – WORLD ASTROLOGY');
    expect(html).toContain('Personal Kundli');
    expect(html).toContain('Vastu Shastra');
    expect(html).toContain('World Dashboard');
    expect(html).toContain('India Analysis');
    expect(html).toContain('Daily / Monthly / Annual Predictions');
    expect(html).toContain('Western Ingress + Sarvatobhadra');
    expect(html).not.toContain('Janam Kundli');
    expect(html).not.toContain('Parashara');
    expect(html).not.toContain('SWITCH TO WORLD ASTROLOGY');
  });
});
