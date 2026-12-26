import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import { DEFAULT_SETTINGS, SAMPLE_CHARTS } from '../../data/cities';
import { computeWesternHellenisticPro } from '../westernHellenisticPro';
import { computeCanonicalMarriageTiming } from '../predictions/canonicalMarriageTiming';
import { computeComprehensiveMarriageReport } from '../predictions/marriageAstrologyEngine';
import { computeMarriageTimingAndTransit } from '../relationshipCalculatorsEngine';
import { computeBhriguSaralPaddhati } from '../predictions/bhriguSaralPaddhati';
import { computeChartYutiReport } from '../predictions/yutiPredictions';

describe('Phase 2 P0 Complete Remediation Verification', () => {
  it('TASK 1: Western tropical progressions & Lots are ayanamsa-independent', () => {
    const lahiri = calculateChart(SAMPLE_CHARTS[0], { ...DEFAULT_SETTINGS, ayanamsa: 'lahiri' });
    const raman = calculateChart(SAMPLE_CHARTS[0], { ...DEFAULT_SETTINGS, ayanamsa: 'raman' });

    const proL = computeWesternHellenisticPro(lahiri, null, '2026-05-15');
    const proR = computeWesternHellenisticPro(raman, null, '2026-05-15');

    // Tropical solar arc, progressed Sun/Moon/Asc, and Fortune/Spirit signs must match across ayanamsa choices
    expect(Math.abs(proL.solarArcDeg - proR.solarArcDeg)).toBeLessThan(0.01);
    const sunL = proL.progressedBodies.find((b) => b.id === 'Sun')!;
    const sunR = proR.progressedBodies.find((b) => b.id === 'Sun')!;
    expect(Math.abs(sunL.progressedLon - sunR.progressedLon)).toBeLessThan(0.01);
    expect(proL.profection.profectedSign).toBe(proR.profection.profectedSign);
    expect(proL.zrFortune[0]?.signName).toBe(proR.zrFortune[0]?.signName);
    expect(proL.zrSpirit[0]?.signName).toBe(proR.zrSpirit[0]?.signName);
  });

  it('TASK 2: Marriage timing uses ONE canonical source across engines and returns Timing Unavailable on missing data', () => {
    const chart = calculateChart(SAMPLE_CHARTS[0], DEFAULT_SETTINGS);
    const canonical = computeCanonicalMarriageTiming(chart);
    const relTiming = computeMarriageTimingAndTransit(chart);
    const marReport = computeComprehensiveMarriageReport(chart);

    expect(relTiming.primeAgeWindowEn).toBe(canonical.displayWindowEn);
    expect(marReport.timingAndDoubleTransit.primeMarriageAgeWindowEn).toBe(canonical.displayWindowEn);
    expect(canonical.displayWindowEn).not.toMatch(/Age (22|24|26|28) to (26|28|30|34)/i);

    const emptyChart = { ...chart, vimshottari: [] };
    const unavailable = computeCanonicalMarriageTiming(emptyChart);
    expect(unavailable.timingStatus).toBe('timing_unavailable');
    expect(unavailable.displayWindowEn).toContain('Timing Unavailable');
  });

  it('TASK 3: BSP traditional rules are preserved and explicitly labelled as source verification pending', () => {
    const chart = calculateChart(SAMPLE_CHARTS[0], DEFAULT_SETTINGS);
    const bsp = computeBhriguSaralPaddhati(chart);
    expect(bsp.lifetimeTimeline.length).toBeGreaterThanOrEqual(20);
    expect(bsp.lifetimeTimeline[0].readingEn).toContain('Traditional Heuristic — Source Verification Pending');
    expect(bsp.lifetimeTimeline[0].readingHi).toContain('मूल ग्रंथ सत्यापन लंबित');
  });

  it('TASK 5: Yuti report contains no Concrete Event Alert guarantees', () => {
    const chart = calculateChart(SAMPLE_CHARTS[0], DEFAULT_SETTINGS);
    const yuti = computeChartYutiReport(chart);
    for (const g of yuti.groups) {
      expect(g.incidentRiskEn).not.toContain('Concrete Event Alert');
    }
  });
});
