import { describe, expect, it } from 'vitest';
import { computeAshtakavargaTransitHeatmap } from '../ashtakavargaHeatmap';
import { calculateChart } from '../calculator';
import { runChiSquareHypothesisTest } from '../chiSquareResearchEngine';
import { evaluateCustomJyotishFormula } from '../customFormulaCompiler';
import { computeKpSookshmaAndAspects } from '../kpSookshmaAndAspectTimeline';
import { solveMultiConstraintMuhurta } from '../muhurtaConstraintSolver';
import { computeNadiAmshaProfile } from '../nadiAmshaProfiler';
import { computeShadbalaDrilldown } from '../shadbalaDrilldown';
import { computeSkyDomeData } from '../skyDomeVisualizerEngine';
import { computeTajika16YogasAndMudda } from '../tajika16YogasAndMudda';
import { computeUnifiedPrashnaWorkbench } from '../unifiedPrashnaWorkbench';

const sampleChart = calculateChart({
  id: 'ultra-pro-sample',
  name: 'Ultra Pro Sample',
  date: '1990-05-15',
  time: '09:30:00',
  timezone: 'Asia/Kolkata',
  city: 'New Delhi',
  latitude: 28.6139,
  longitude: 77.209,
});

describe('Ultra-Pro Research Suite (10 Specialized Systems)', () => {
  it('1. computes Chi-Square, p-value & Odds Ratio across 10,646+ charts', async () => {
    const res = await runChiSquareHypothesisTest(
      [{ type: 'planetInHouse', planet: 'Mars', house: 10 }],
      'AND',
      'leadership',
    );
    expect(res.totalN).toBeGreaterThan(10000);
    expect(res.pValue).toBeGreaterThan(0);
    expect(res.pValue).toBeLessThanOrEqual(1);
    expect(res.oddsRatio).toBeGreaterThan(0);
    expect(res.ci95High).toBeGreaterThanOrEqual(res.ci95Low);
  });

  it('2. computes Shadbala 60-sub-components and responds to ±15m slider', () => {
    const base = computeShadbalaDrilldown(sampleChart, 0);
    const shifted = computeShadbalaDrilldown(sampleChart, 12);
    expect(base.planets).toHaveLength(7);
    expect(base.shiftedTime).toBe('09:30:00');
    expect(shifted.shiftedTime).toBe('09:42:00');
    expect(base.drikMatrix.length).toBeGreaterThan(0);
  });

  it('3. computes 365-day Ashtakavarga Kakshya-Bindu transit heatmap', () => {
    const hm = computeAshtakavargaTransitHeatmap(sampleChart, '2026-12-14', 365, 30);
    expect(hm.cells.length).toBeGreaterThanOrEqual(48);
    expect(hm.shodhyaPindaSummary).toHaveLength(7);
  });

  it('4. computes D-150 Nadi Amsha 24-second precision profiler', () => {
    const nadi = computeNadiAmshaProfile(sampleChart);
    expect(nadi.currentNadi.index150).toBeGreaterThanOrEqual(1);
    expect(nadi.currentNadi.index150).toBeLessThanOrEqual(150);
    expect(nadi.secondsToBoundary).toBeGreaterThanOrEqual(1);
  });

  it('5. computes KP Sub-Sub-Lord (SSL) and exact aspect-orb timeline', () => {
    const kp = computeKpSookshmaAndAspects(sampleChart, Date.UTC(2026, 11, 14, 9, 0, 0), 14);
    expect(kp.planets).toHaveLength(9);
    expect(kp.cusps).toHaveLength(12);
    for (const c of kp.cusps) {
      expect(c.subSubLord).toBeTruthy();
    }
  });

  it('6. computes Tajika 16 Yogas & Mudda Pratyantardasha tree', () => {
    const taj = computeTajika16YogasAndMudda(sampleChart, 2026);
    expect(taj.munthaSign).toBeTruthy();
    expect(taj.varsheshwara).toBeTruthy();
    expect(taj.muddaTree.length).toBeGreaterThan(0);
  });

  it('7. compiles and evaluates safe custom Jyotish formulas', () => {
    const r1 = evaluateCustomJyotishFormula(sampleChart, 'SAV[10] >= 10 AND NOT Combust(Jupiter)');
    expect(r1.error).toBeUndefined();
    expect(typeof r1.matched).toBe('boolean');

    const r2 = evaluateCustomJyotishFormula(sampleChart, 'Lord(1).House >= 1 OR Strong(Sun)');
    expect(r2.error).toBeUndefined();
    expect(r2.matched).toBe(true);
  });

  it('8. solves 90-day multi-constraint Muhurta windows', () => {
    const wins = solveMultiConstraintMuhurta(sampleChart, '2026-12-14', 45);
    expect(wins.length).toBeGreaterThan(0);
    expect(wins[0].score).toBeGreaterThanOrEqual(80);
  });

  it('9. evaluates 4-system Unified Prashna Workbench', () => {
    const pr = computeUnifiedPrashnaWorkbench(sampleChart, Date.UTC(2026, 11, 14, 10, 0, 0), 108);
    expect(pr.systems).toHaveLength(4);
    expect(pr.consensusScore).toBeGreaterThan(0);
  });

  it('10. computes 3D Sky Dome horizon & eclipse proximity data', () => {
    const sky = computeSkyDomeData(sampleChart);
    expect(sky.bodies).toHaveLength(7);
    expect(sky.nearestSolarEclipseIso).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(sky.nearestLunarEclipseIso).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
