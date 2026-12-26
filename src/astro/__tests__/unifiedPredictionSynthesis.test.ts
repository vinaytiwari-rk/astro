import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import { DEFAULT_SETTINGS, SAMPLE_CHARTS } from '../../data/cities';
import { buildUnifiedPredictionSynthesis } from '../predictions/unifiedPredictionSynthesis';
import { computeCanonicalMarriageTiming } from '../predictions/canonicalMarriageTiming';

describe('Unified Prediction Synthesis Engine (16 Pillars & Cross-System Integrity)', () => {
  it('produces all 16 pillars with source status, evidence strength, limitations, and Hindi/English parity', () => {
    const chart = calculateChart(SAMPLE_CHARTS[0], DEFAULT_SETTINGS);
    const report = buildUnifiedPredictionSynthesis(chart, '2026-05-15');

    expect(report.pillars).toHaveLength(16);
    expect(report.pillars.map((p) => p.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);

    for (const p of report.pillars) {
      expect(p.titleEn.length).toBeGreaterThan(2);
      expect(p.titleHi.length).toBeGreaterThan(2);
      expect(p.conclusionEn.length).toBeGreaterThan(5);
      expect(p.conclusionHi.length).toBeGreaterThan(5);
      expect(p.limitationsEn.length).toBeGreaterThan(5);
      expect(p.limitationsHi.length).toBeGreaterThan(5);
      expect(p.conclusionEn).not.toContain('Concrete Event Alert');
      expect(p.conclusionEn).not.toContain('second or third focused attempt');
    }
  });

  it('uses canonical marriage timing as the single source of truth in Pillar 4', () => {
    const chart = calculateChart(SAMPLE_CHARTS[0], DEFAULT_SETTINGS);
    const report = buildUnifiedPredictionSynthesis(chart, '2026-05-15');
    const canonical = computeCanonicalMarriageTiming(chart);
    const marriagePillar = report.pillars.find((p) => p.key === 'spouse_marriage')!;
    expect(marriagePillar.timingEn).toBe(canonical.displayWindowEn);
    expect(marriagePillar.timingHi).toBe(canonical.displayWindowHi);
  });

  it('keeps Vedic sidereal and Western tropical calculations strictly independent across ayanamsa changes', () => {
    const lahiri = calculateChart(SAMPLE_CHARTS[0], { ...DEFAULT_SETTINGS, ayanamsa: 'lahiri' });
    const raman = calculateChart(SAMPLE_CHARTS[0], { ...DEFAULT_SETTINGS, ayanamsa: 'raman' });

    const repL = buildUnifiedPredictionSynthesis(lahiri, '2026-05-15');
    const repR = buildUnifiedPredictionSynthesis(raman, '2026-05-15');

    // Vedic sidereal Sun longitude changes with ayanamsa
    expect(Math.abs(repL.vedicWesternComparison.vedicSunLon - repR.vedicWesternComparison.vedicSunLon)).toBeGreaterThan(1);
    // Western tropical Sun longitude stays invariant
    expect(Math.abs(repL.vedicWesternComparison.westernTropicalSunLon - repR.vedicWesternComparison.westernTropicalSunLon)).toBeLessThan(0.01);
    // Disclaimer is explicit
    expect(repL.vedicWesternComparison.disclaimerEn).toContain('NOT empirical scientific proof');
  });

  it('keeps Vastu, Palmistry, and Past Life Karma explicitly separated and honest', () => {
    const chart = calculateChart(SAMPLE_CHARTS[0], DEFAULT_SETTINGS);
    const report = buildUnifiedPredictionSynthesis(chart, '2026-05-15');
    const pastLife = report.pillars.find((p) => p.key === 'past_life_karma')!;
    const vastu = report.pillars.find((p) => p.key === 'vastu_lifestyle')!;
    const palm = report.pillars.find((p) => p.key === 'palmistry_gait')!;

    expect(pastLife.sourceStatus).toBe('unverified');
    expect(pastLife.evidenceStrength).toBe('insufficient_evidence');
    expect(vastu.system).toBe('independent_vastu');
    expect(palm.system).toBe('independent_samudrika');
  });
});
