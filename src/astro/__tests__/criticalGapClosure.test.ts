import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import { evaluateRuleCode } from '../predictions/parashara1001YogasEngine';
import { runMediniHistoricalBacktest } from '../../medini/events/mediniBacktestEngine';
import { build81PadaGrid } from '../../vastu/VastuPurushaMandala81';
import { mapFloorPlanPointToZone } from '../../vastu/VastuFloorPlanMapper';
import { auditPropertyVastu } from '../../vastu/astroVastuEngine';

describe('Critical Gap Closure — Medini Controls, 1001 Yogas L<h>i<p>, Vastu 81-Pada & CV Benchmarks', () => {
  it('Priority 1: Medini backtest uses 1:1 balanced 20+20 dataset, 3-way split, rule benchmarks & Wilson 95% CIs', () => {
    const sb = runMediniHistoricalBacktest({ maxEvents: 20, cutoffYear: 2000 });
    expect(sb.positiveCount).toBe(20);
    expect(sb.negativeControlCount).toBe(20);
    expect(sb.totalEvaluated).toBe(40);
    expect(sb.multiFactorMetrics.tn).toBeGreaterThan(0);
    expect(sb.ruleBenchmarks.length).toBe(3);
    expect(sb.categoryMatrices.length).toBeGreaterThan(5);
    expect(sb.threeWaySplit.train.tp + sb.threeWaySplit.train.fn).toBeGreaterThan(0);
    expect(sb.threeWaySplit.validation.tp + sb.threeWaySplit.validation.fn).toBeGreaterThan(0);
    expect(sb.threeWaySplit.test.tp + sb.threeWaySplit.test.fn).toBeGreaterThan(0);
    expect(sb.precisionCi95).toHaveLength(2);
    expect(sb.specificityCi95).toHaveLength(2);
  });

  it('Priority 2: 1001 Yoga L<h>i<p> evaluates Lagna lord identity (IDs 714/718) and fails closed on unknown tokens', () => {
    const chart = calculateChart({
      id: 'y714',
      name: 'Capricorn Lagna',
      date: '1990-05-15',
      time: '09:30:00',
      city: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
    });
    // Capricorn (9) -> Lagna lord is Saturn (7)
    chart.ascendant.signIndex = 9;
    expect(evaluateRuleCode('L1i7', chart)).toMatchObject({ evalStatus: 'evaluated', matched: true });
    // Aries (0) -> Lagna lord is Mars (3), not Saturn (7)
    chart.ascendant.signIndex = 0;
    expect(evaluateRuleCode('L1i7', chart)).toMatchObject({ evalStatus: 'evaluated', matched: false });
    // Unknown token still fails closed even when negated
    expect(evaluateRuleCode('-UNKNOWN_XYZ*L1i7', chart)).toMatchObject({ evalStatus: 'unsupported', matched: false });
  });

  it('Priority 3: Vastu 81-Pada grid maps all 81 coordinates uniquely and floor-plan mapper resolves N/E/S/W', () => {
    const grid = build81PadaGrid();
    expect(grid.length).toBe(81);
    const nums = new Set(grid.map((c) => c.padaNumber));
    expect(nums.size).toBe(81);
    expect(grid.filter((c) => c.ring === 'Brahmasthan')).toHaveLength(9);
    expect(grid.filter((c) => c.ring === 'Outer 32 Pada')).toHaveLength(32);
    expect(grid.filter((c) => c.ring === 'Inner Devata')).toHaveLength(40);

    expect(mapFloorPlanPointToZone(0.5, 0.1, 0).zoneId).toBe('N');
    expect(mapFloorPlanPointToZone(0.9, 0.5, 0).zoneId).toBe('E');
    expect(mapFloorPlanPointToZone(0.5, 0.9, 0).zoneId).toBe('S');
    expect(mapFloorPlanPointToZone(0.1, 0.5, 0).zoneId).toBe('W');

    const audit = auditPropertyVastu({
      entranceZone: 'NE',
      kitchenZone: 'SE',
      toiletZone: 'NW',
      masterBedroomZone: 'SW',
      poojaZone: 'NE',
      studyOrDeskZone: 'WSW',
      cashSafeZone: 'SW',
      hasExternalVedha: false,
    });
    expect(audit.score).toBe(100);
    expect(audit.grade).toBe('Excellent');
  });
});
