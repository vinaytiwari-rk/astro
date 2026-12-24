import React from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { calculateChart } from '../../astro/calculator';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { ParasharaClassicalInterpretationsPanel } from '../predictions/ParasharaClassicalInterpretationsPanel';

describe('ParasharaClassicalInterpretationsPanel — Dasha Forecast Tab UI', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  const baseChart = calculateChart({
    id: 'dasha_ui_test',
    name: 'Dasha UI Test',
    gender: 'male',
    date: '2000-01-01',
    time: '05:00:00',
    city: 'New Delhi',
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
  });

  it('7. renders chart-specific Dasha Phala interpretation cards when valid Dasha data is available', () => {
    const saturnMd = baseChart.vimshottari.find((m) => m.lord === 'Saturn')!;
    const saturnAd = saturnMd.children!.find((a) => a.lord === 'Saturn')!;
    const midMs = Math.floor((saturnAd.startMs + saturnAd.endMs) / 2);
    vi.spyOn(Date, 'now').mockReturnValue(midMs);

    const html = renderToString(
      <LanguageProvider>
        <ParasharaClassicalInterpretationsPanel chart={baseChart} initialSubTab="dasha" />
      </LanguageProvider>
    );

    expect(html).toContain('Vimshottari Dasha Phala (Saturn - Saturn)');
    expect(html).toContain('Mahadasha: Saturn');
    expect(html).toContain('Antardasha: Saturn – Saturn');
    expect(html).not.toContain('Dasha Phala Unavailable');
  });

  it('8. renders explicit Unavailable diagnostic state instead of a blank section when Dasha data is missing', () => {
    const noDashaChart = { ...baseChart, vimshottari: [] };

    const html = renderToString(
      <LanguageProvider>
        <ParasharaClassicalInterpretationsPanel chart={noDashaChart} initialSubTab="dasha" />
      </LanguageProvider>
    );

    expect(html).toContain('Vimshottari Dasha Phala (Unavailable)');
    expect(html).toContain('Dasha Phala Unavailable');
    expect(html).toContain('Dasha timeline or required planetary placement data is missing');
  });
});
