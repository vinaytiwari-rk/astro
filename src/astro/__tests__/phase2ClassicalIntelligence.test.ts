import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import { DEFAULT_SETTINGS, SAMPLE_CHARTS } from '../../data/cities';
import { CLASSICAL_TREATISES, evaluateClassicalTextRules } from '../research/classicalTextRulesLibrary';
import { runBenchmarkSampleSuite, runRuleTestingSuite } from '../research/ruleTestingCentreEngine';

describe('Phase 2 Classical Intelligence & Rule Testing Centre', () => {
  const chart = calculateChart(SAMPLE_CHARTS[0], DEFAULT_SETTINGS);

  it('evaluates rules covering all 7 required Classical Treatises', () => {
    const rules = evaluateClassicalTextRules(chart);
    expect(rules.length).toBeGreaterThanOrEqual(12);

    const coveredTreatises = new Set(rules.map((r) => r.treatise));
    for (const t of CLASSICAL_TREATISES) {
      expect(coveredTreatises.has(t.id)).toBe(true);
    }

    for (const rule of rules) {
      expect(rule.ruleId).toMatch(/^RULE-/);
      expect(rule.simpleMeaningEn.length).toBeGreaterThan(20);
      expect(rule.conditionsEn.length).toBeGreaterThan(10);
      expect(rule.exceptionsBhangaEn.length).toBeGreaterThan(10);
      expect(rule.sampleChartNoteEn.length).toBeGreaterThan(10);
      expect(['Active', 'Partial / Bhanga', 'Inactive']).toContain(rule.evaluation.status);
    }
  });

  it('runs unified Rule Testing Suite with 1,001 Yogas traceability and Conflict Detector', () => {
    const suite = runRuleTestingSuite(chart);
    expect(suite.totalStructuredRules).toBeGreaterThanOrEqual(12);
    expect(suite.total1001YogasEvaluated).toBeGreaterThanOrEqual(900);
    expect(suite.traceItems.length).toBeGreaterThanOrEqual(suite.totalStructuredRules);

    const bench = runBenchmarkSampleSuite();
    expect(bench).toHaveLength(5);
    for (const row of bench) {
      expect(row.passedAssertions).toBe(true);
    }
  });
});
