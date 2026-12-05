import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { calculateChart } from '../../astro/calculator';
import { TAROT_DECK_78 } from '../tarotDeckCatalog';
import { analyzeTarotSpread, drawTarotSpread, TAROT_SPREADS } from '../tarotReadingEngine';
import { TarotOracleView } from '../TarotOracleView';

describe('Astro-Tarot Oracle (78-Card Deck, Spreads & Kundli Resonance)', () => {
  it('contains all 78 Tarot cards (22 Major + 56 Minor Arcana across 4 suits)', () => {
    expect(TAROT_DECK_78).toHaveLength(78);
    expect(TAROT_DECK_78.filter((c) => c.arcana === 'major')).toHaveLength(22);
    expect(TAROT_DECK_78.filter((c) => c.suit === 'wands')).toHaveLength(14);
    expect(TAROT_DECK_78.filter((c) => c.suit === 'cups')).toHaveLength(14);
    expect(TAROT_DECK_78.filter((c) => c.suit === 'swords')).toHaveLength(14);
    expect(TAROT_DECK_78.filter((c) => c.suit === 'pentacles')).toHaveLength(14);
  });

  it('draws unique cards for all spreads and computes Elemental, Yes/No & Birth Chart resonance', () => {
    expect(TAROT_SPREADS).toHaveLength(5);
    const drawn = drawTarotSpread('celtic_cross', true, () => 0.15);
    expect(drawn).toHaveLength(10);
    const ids = new Set(drawn.map((d) => d.card.id));
    expect(ids.size).toBe(10);

    const chart = calculateChart({
      id: 'tarot-test',
      name: 'Tarot Native',
      date: '1992-08-15',
      time: '09:45:00',
      city: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      utcOffsetMinutes: 330,
    });
    const analysis = analyzeTarotSpread(drawn, chart);
    expect(['Fire', 'Water', 'Air', 'Earth']).toContain(analysis.dominantElement);
    expect(['Yes', 'No', 'Balanced / Maybe']).toContain(analysis.yesNoVerdict);
    expect(analysis.astroResonanceEn.length).toBeGreaterThan(0);

    const html = renderToStaticMarkup(<TarotOracleView chart={chart} lang="en" />);
    expect(html).toContain('Astro-Tarot Oracle');
    expect(html).toContain('Tarot Native');
  });
});
