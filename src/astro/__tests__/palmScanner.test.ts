import { describe, expect, it } from 'vitest';
import {
  computeComprehensiveSamudrikaReading,
  DEFAULT_PALMISTRY_ANSWERS,
} from '../palmistryEngine';

describe('Offline Samudrika Shastra & Palm Scanner Engine', () => {
  it('computes comprehensive Samudrika reading with thumb, finger ratios, and special signs', () => {
    const report = computeComprehensiveSamudrikaReading(DEFAULT_PALMISTRY_ANSWERS, {
      signs: ['matsya', 'trishul', 'til_jupiter'],
      thumbType: 'firm_balanced',
      fingerRatio: 'index_longer',
    });

    expect(report.handClassificationEn).toContain('Earth Hand');
    expect(report.thumbAndFingersEn).toContain('Willpower');
    expect(report.thumbAndFingersEn).toContain('Index (Jupiter) Finger');
    expect(report.signsSummaryEn).toHaveLength(3);
    expect(report.samudrikaYogasIdentifiedEn).toContain('Fish Sign (Matsya)');
    expect(report.samudrikaYogasIdentifiedEn).toContain('Trident (Trishul)');
    expect(report.samudrikaYogasIdentifiedEn).not.toContain('Mole on Palm / Mount');
  });
});
