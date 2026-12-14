import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import { RESEARCH_BENCHMARK_CHARTS } from '../../data/researchCharts';
import {
  evaluateBhangaAndD9Gate,
  evaluateBirthTimeSensitivity,
  evaluateMultiDashaConvergence,
  rectifyBirthTimeFromEvents,
} from '../predictions/classicalVerificationGate';
import { computeUnifiedDomainScore } from '../predictions/domainStrengthCore';
import { generatePredictionReport } from '../predictions/engine';
import { computeHouseWisePredictions } from '../predictions/houseWise';

describe('Classical Benchmark Backtesting Suite', () => {
  it('evaluates unified domain scores, Bhanga/D9 gate, and convergence across all benchmark charts', () => {
    let chartsWithBhanga = 0;

    for (const entry of RESEARCH_BENCHMARK_CHARTS) {
      const chart = calculateChart(entry.birthInput);

      const career = computeUnifiedDomainScore(chart, [10], ['Sun', 'Saturn', 'Mercury'], 'D10');
      const marriage = computeUnifiedDomainScore(chart, [7], ['Venus', 'Jupiter'], 'D9');
      const wealth = computeUnifiedDomainScore(chart, [2, 11], ['Jupiter'], 'D2');
      const health = computeUnifiedDomainScore(chart, [1, 6, 8], ['Sun', 'Moon'], 'D9');

      for (const dom of [career, marriage, wealth, health]) {
        expect(dom.score).toBeGreaterThanOrEqual(25);
        expect(dom.score).toBeLessThanOrEqual(96);
        expect(dom.verdictEn).toBeTruthy();
        expect(dom.verdictHi).toBeTruthy();
      }

      const bhanga = evaluateBhangaAndD9Gate(chart);
      if (bhanga.length > 0) chartsWithBhanga += 1;

      const conv = evaluateMultiDashaConvergence(chart, '2026-12-14');
      expect(conv.vimshottariLabel).toContain('→');
      expect(conv.yoginiLabel).toContain('→');
      expect(conv.charaDashaLabel).toContain('→');
      for (const h of conv.highConfidenceHouses) {
        expect(h).toBeGreaterThanOrEqual(1);
        expect(h).toBeLessThanOrEqual(12);
      }

      const sens = evaluateBirthTimeSensitivity(chart);
      expect(['High', 'Moderate', 'Stable']).toContain(sens.level);
    }

    expect(chartsWithBhanga).toBeGreaterThan(5);
  });

  it('syncs domainStrengthCore scores and inline Bhanga/D9 notes into engine.ts and houseWise.ts', () => {
    const chart = calculateChart({
      id: 'backtest-modern',
      name: 'Backtest Modern',
      date: '1990-05-15',
      time: '09:30:00',
      timezone: 'Asia/Kolkata',
      city: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
    });

    const report = generatePredictionReport(chart, '2026-12-14', { activeTab: 'deep_life' });
    const careerCard = report.lifeDomains.find((d) => d.id === 'career')!;
    const canonicalCareer = computeUnifiedDomainScore(chart, [10], ['Sun', 'Saturn', 'Mercury'], 'D10');
    expect(careerCard.rating).toBe(canonicalCareer.score);

    const bhanga = evaluateBhangaAndD9Gate(chart);
    const houseWise = computeHouseWisePredictions(chart);
    expect(houseWise).toHaveLength(12);

    if (bhanga.length > 0) {
      const sample = bhanga[0];
      const placement = report.planetPlacements.find((p) => p.planet === sample.planet)!;
      expect(placement.dignityModifier).toContain(sample.noteEn);
    }
  });

  it('runs ±15m birth-time rectification and returns top 3 ranked candidates', () => {
    const vivekananda = RESEARCH_BENCHMARK_CHARTS.find((c) => c.id === 'rc-vivekananda')!;
    const chart = calculateChart(vivekananda.birthInput);

    const btr = rectifyBirthTimeFromEvents(chart, [
      { dateIso: '1893-09-11', type: 'career' },
    ]);

    expect(btr.originalTime).toBe(vivekananda.birthInput.time);
    expect(btr.candidates).toHaveLength(3);
    expect(btr.candidates[0].score).toBeGreaterThanOrEqual(btr.candidates[1].score);
    expect(btr.candidates[1].score).toBeGreaterThanOrEqual(btr.candidates[2].score);
    for (const c of btr.candidates) {
      expect(c.offsetMin).toBeGreaterThanOrEqual(-15);
      expect(c.offsetMin).toBeLessThanOrEqual(15);
      expect(c.d1Lagna).toBeTruthy();
      expect(c.d9Lagna).toBeTruthy();
      expect(c.d10Lagna).toBeTruthy();
    }
  });
});
