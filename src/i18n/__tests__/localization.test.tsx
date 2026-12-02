import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  AYANAMSA_META,
  FIXED_KARANAS,
  HINDI_PLANETS,
  MOVABLE_KARANAS,
  NAKSHATRAS,
  NITYA_YOGAS,
  TITHI_NAMES,
  VARA_INFO,
} from '../../astro/constants';
import type { AyanamsaId } from '../../astro/types';
import { SettingsModal } from '../../components/SettingsModal';
import { ViewErrorBoundary } from '../../components/common/ViewErrorBoundary';
import { LanguageProvider, useLanguage } from '../LanguageContext';
import {
  CALCULATORS_I18N,
  clearMissingTranslations,
  getMissingTranslations,
  NAV_ITEMS_I18N,
  PLANET_NAMES_I18N,
  PORTAL_I18N,
  SIGN_NAMES_I18N,
  trPlanet,
  trSign,
  trTerm,
  trVarga,
  UI_TEXT_EN,
  UI_TEXT_HI,
} from '../translations';

function flattenKeys(obj: Record<string, unknown>, prefix = ''): Array<{ path: string; value: string }> {
  const out: Array<{ path: string; value: string }> = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'string') {
      out.push({ path, value: v });
    } else if (v && typeof v === 'object' && !Array.isArray(v)) {
      out.push(...flattenKeys(v as Record<string, unknown>, path));
    }
  }
  return out;
}

const DEVANAGARI_RE = /[\u0900-\u097F]/;

describe('AV Astro Vibe Central Localization (en & hi)', () => {
  it('maintains 100% key parity across UI_TEXT_EN and UI_TEXT_HI', () => {
    const enEntries = flattenKeys(UI_TEXT_EN as unknown as Record<string, unknown>);
    const hiEntries = flattenKeys(UI_TEXT_HI as unknown as Record<string, unknown>);
    const enPaths = new Set(enEntries.map((e) => e.path));
    const hiPaths = new Set(hiEntries.map((e) => e.path));

    expect([...enPaths].filter((p) => !hiPaths.has(p))).toEqual([]);
    expect([...hiPaths].filter((p) => !enPaths.has(p))).toEqual([]);
    expect(enEntries.every((e) => e.value.trim().length > 0)).toBe(true);
    expect(hiEntries.every((e) => e.value.trim().length > 0)).toBe(true);
  });

  it('never includes Devanagari script inside English UI_TEXT_EN or dictionary labels', () => {
    const enEntries = flattenKeys(UI_TEXT_EN as unknown as Record<string, unknown>);
    const badEn = enEntries.filter((e) => DEVANAGARI_RE.test(e.value));
    expect(badEn).toEqual([]);

    for (const [k, v] of Object.entries(NAV_ITEMS_I18N.en)) {
      expect(DEVANAGARI_RE.test(v), `NAV_ITEMS_I18N.en.${k}`).toBe(false);
    }
    for (const [k, v] of Object.entries(PORTAL_I18N.en)) {
      expect(DEVANAGARI_RE.test(v), `PORTAL_I18N.en.${k}`).toBe(false);
    }
    for (const [k, v] of Object.entries(CALCULATORS_I18N.en)) {
      expect(DEVANAGARI_RE.test(v), `CALCULATORS_I18N.en.${k}`).toBe(false);
    }
  });

  it('covers all ayanamsa descriptions and navigation/portal/calculator keys in Hindi', () => {
    for (const id of Object.keys(AYANAMSA_META) as AyanamsaId[]) {
      expect(UI_TEXT_EN.ayanamsaDescriptions[id]).toBeTruthy();
      expect(UI_TEXT_HI.ayanamsaDescriptions[id]).toBeTruthy();
      expect(DEVANAGARI_RE.test(UI_TEXT_HI.ayanamsaDescriptions[id])).toBe(true);
    }

    for (const dictPair of [
      [NAV_ITEMS_I18N.en, NAV_ITEMS_I18N.hi],
      [PORTAL_I18N.en, PORTAL_I18N.hi],
      [CALCULATORS_I18N.en, CALCULATORS_I18N.hi],
    ] as const) {
      const [enDict, hiDict] = dictPair;
      const missingInHi = Object.keys(enDict).filter((k) => !hiDict[k]);
      expect(missingInHi).toEqual([]);
    }
  });

  it('keeps outer planet Hindi terminology unified between constants and translations', () => {
    expect(HINDI_PLANETS.Uranus).toBe(PLANET_NAMES_I18N.hi.Uranus);
    expect(HINDI_PLANETS.Neptune).toBe(PLANET_NAMES_I18N.hi.Neptune);
    expect(HINDI_PLANETS.Pluto).toBe(PLANET_NAMES_I18N.hi.Pluto);
    expect(trPlanet('Uranus', 'hi')).toBe('अरुण');
    expect(trPlanet('Neptune', 'hi')).toBe('वरुण');
    expect(trPlanet('Pluto', 'hi')).toBe('यम');
  });

  it('translates all Panchang & Nakshatra terms into Hindi without missing-key telemetry', () => {
    clearMissingTranslations();
    for (const n of NAKSHATRAS) {
      expect(trTerm(n.name, 'hi')).not.toBe(n.name);
    }
    for (const t of TITHI_NAMES) {
      expect(trTerm(t, 'hi')).not.toBe(t);
    }
    for (const v of VARA_INFO) {
      expect(trTerm(v.name, 'hi')).not.toBe(v.name);
      expect(trTerm(v.sanskrit, 'hi')).not.toBe(v.sanskrit);
    }
    for (const y of NITYA_YOGAS) {
      expect(trTerm(y.name, 'hi')).not.toBe(y.name);
    }
    for (const k of [...MOVABLE_KARANAS, ...FIXED_KARANAS]) {
      expect(trTerm(k, 'hi')).not.toBe(k);
    }
    for (let i = 0; i < 12; i += 1) {
      expect(trSign(i, 'hi')).toBe(SIGN_NAMES_I18N.hi[i]);
    }
    expect(trVarga('D9', 'Navamsa', 'Marriage', 'hi').name).toBe('नवांश');
    expect(getMissingTranslations()).toEqual([]);
  });

  it('does not silently fall back to Hindi when non-Hindi regional mode lacks a term and reports missing keys', () => {
    clearMissingTranslations();
    const taResult = trTerm('Shukla Paksha', 'ta');
    // Tamil should not show Hindi Devanagari text for an untranslated term
    expect(DEVANAGARI_RE.test(taResult)).toBe(false);
    expect(getMissingTranslations()).toContain('ta:trTerm:Shukla Paksha');

    clearMissingTranslations();
    trTerm('__UnmappedTestKey__', 'hi');
    expect(getMissingTranslations()).toContain('hi:trTerm:__UnmappedTestKey__');
  });

  it('renders localized SettingsModal and ErrorBoundary in both English and Hindi cleanly', () => {
    const noop = () => {};
    const sampleSettings = {
      ayanamsa: 'lahiri' as const,
      chartStyle: 'north' as const,
      houseSystem: 'whole_sign' as const,
      nodeMode: 'mean' as const,
      dashaYearType: 'tropical' as const,
      karakaCount: 7 as const,
      includeOuterPlanets: false,
      horaMode: 'parashara' as const,
    };

    const enHtml = renderToStaticMarkup(
      <LanguageProvider lang="en" setLang={noop}>
        <SettingsModal open settings={sampleSettings} onChange={noop} onClose={noop} />
      </LanguageProvider>
    );
    expect(enHtml).toContain('Calculation &amp; Display Preferences');
    expect(enHtml).toContain('Official Indian Astronomical Ephemeris');
    expect(DEVANAGARI_RE.test(enHtml)).toBe(false);

    const hiHtml = renderToStaticMarkup(
      <LanguageProvider lang="hi" setLang={noop}>
        <SettingsModal open settings={sampleSettings} onChange={noop} onClose={noop} />
      </LanguageProvider>
    );
    expect(hiHtml).toContain('ज्योतिष गणना एवं प्रदर्शन प्राथमिकताएँ');
    expect(hiHtml).toContain('भारत सरकार व भारतीय खगोलीय पंचांग');

    const LangProbe: React.FC = () => {
      const { t } = useLanguage();
      return <span>{t.loadingModule}</span>;
    };
    const probeEn = renderToStaticMarkup(
      <LanguageProvider lang="en" setLang={noop}>
        <LangProbe />
      </LanguageProvider>
    );
    const probeHi = renderToStaticMarkup(
      <LanguageProvider lang="hi" setLang={noop}>
        <LangProbe />
      </LanguageProvider>
    );
    expect(probeEn).toContain('Loading module');
    expect(DEVANAGARI_RE.test(probeEn)).toBe(false);
    expect(probeHi).toContain('गणना मॉड्यूल लोड हो रहा है');

    const healthyBoundary = renderToStaticMarkup(
      <LanguageProvider lang="hi" setLang={noop}>
        <ViewErrorBoundary viewKey="test">
          <div>ok</div>
        </ViewErrorBoundary>
      </LanguageProvider>
    );
    expect(healthyBoundary).toContain('ok');
  });
});
