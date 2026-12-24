import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../utils/lazyWithRetry', () => ({
  lazyWithRetry: (loader: () => Promise<{ default: React.ComponentType<Record<string, unknown>> }>) => {
    const src = loader.toString();
    if (src.includes('MediniApp')) {
      return () => <div data-testid="mock-medini-app">MediniApp</div>;
    }
    if (src.includes('AstroVastuApp')) {
      return () => <div data-testid="mock-vastu-app">AstroVastuApp</div>;
    }
    return () => <div data-testid="mock-personal-app">PersonalApp</div>;
  },
}));

vi.mock('../AstrologyModeSelector', () => ({
  AstrologyModeSelector: () => <div data-testid="mock-mode-selector">ModeSelector</div>,
}));

import { DUAL_MODE_STORAGE_KEYS, loadPreferredMode } from '../ModePreferenceService';
import { ModeRouter } from '../ModeRouter';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() { return store.size; },
    clear() { store.clear(); },
    getItem(k) { return store.get(k) ?? null; },
    key(i) { return Array.from(store.keys())[i] ?? null; },
    removeItem(k) { store.delete(k); },
    setItem(k, v) { store.set(k, String(v)); },
  };
}

describe('ModeRouter Screen Switching (P0-3 Regression)', () => {
  const originalWindow = (globalThis as { window?: unknown }).window;
  const originalLocalStorage = (globalThis as { localStorage?: unknown }).localStorage;

  beforeEach(() => {
    const storage = createMemoryStorage();
    (globalThis as { window?: unknown }).window = {
      localStorage: storage,
      location: { hash: '' },
      addEventListener: () => {},
      removeEventListener: () => {},
    };
    (globalThis as { localStorage?: unknown }).localStorage = storage;
  });

  afterEach(() => {
    (globalThis as { window?: unknown }).window = originalWindow;
    (globalThis as { localStorage?: unknown }).localStorage = originalLocalStorage;
  });

  it('renders MediniApp when hash is #medini/world-dashboard', () => {
    (globalThis as { window: { location: { hash: string } } }).window.location.hash = '#medini/world-dashboard';
    const html = renderToStaticMarkup(<ModeRouter />);
    expect(html).toContain('mock-medini-app');
    expect(html).not.toContain('mock-personal-app');
  });

  it('renders AstroVastuApp when hash is #vastu', () => {
    (globalThis as { window: { location: { hash: string } } }).window.location.hash = '#vastu';
    const html = renderToStaticMarkup(<ModeRouter />);
    expect(html).toContain('mock-vastu-app');
    expect(html).not.toContain('mock-personal-app');
  });

  it('renders AstrologyModeSelector when hash is #mode-selector', () => {
    (globalThis as { window: { location: { hash: string } } }).window.location.hash = '#mode-selector';
    const html = renderToStaticMarkup(<ModeRouter />);
    expect(html).toContain('mock-mode-selector');
    expect(html).not.toContain('mock-personal-app');
  });

  it('persists and restores vastu, world, and personal modes across refresh', () => {
    const storage = (globalThis as { localStorage: Storage }).localStorage;
    storage.setItem(DUAL_MODE_STORAGE_KEYS.preferredMode, 'vastu');
    expect(loadPreferredMode()).toBe('vastu');
    const vastuHtml = renderToStaticMarkup(<ModeRouter />);
    expect(vastuHtml).toContain('mock-vastu-app');

    storage.setItem(DUAL_MODE_STORAGE_KEYS.preferredMode, 'personal');
    expect(loadPreferredMode()).toBe('personal');
    const personalHtml = renderToStaticMarkup(<ModeRouter />);
    expect(personalHtml).toContain('mock-personal-app');
  });
});
