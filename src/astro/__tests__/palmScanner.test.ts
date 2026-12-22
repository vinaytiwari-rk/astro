import { describe, expect, it } from 'vitest';
import {
  computeComprehensiveSamudrikaReading,
  computeDualHandComparison,
  computeKundaliPalmistrySync,
  computeMinorLinesSummary,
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

  it('computes Kundali-Palmistry mount sync, dual-hand comparison, and minor lines summary', () => {
    const sync = computeKundaliPalmistrySync(
      [
        { id: 'jupiter', planetEn: 'Jupiter', planetHi: 'बृहस्पति', score: 78 },
        { id: 'saturn', planetEn: 'Saturn', planetHi: 'शनि', score: 70 },
        { id: 'venus', planetEn: 'Venus', planetHi: 'शुक्र', score: 45 },
      ],
      {
        shadbala: [
          { planet: 'Jupiter', ratio: 1.25, isStrong: true },
          { planet: 'Saturn', ratio: 0.82, isStrong: false },
          { planet: 'Venus', ratio: 1.15, isStrong: true },
        ],
      },
    );
    expect(sync).toHaveLength(7);
    expect(sync.find((s) => s.planet === 'Jupiter')?.alignmentStatus).toBe('Amplified (Both Strong)');
    expect(sync.find((s) => s.planet === 'Saturn')?.alignmentStatus).toBe('Earned Through Karma');
    expect(sync.find((s) => s.planet === 'Venus')?.alignmentStatus).toBe('Latent Kundali Potential');

    const dual = computeDualHandComparison(
      [{ id: 'fate', labelEn: 'Fate Line', labelHi: 'भाग्य रेखा', confidence: 55 }],
      [{ id: 'fate', labelEn: 'Fate Line', labelHi: 'भाग्य रेखा', confidence: 78 }],
    );
    expect(dual.harmonyScore).toBeGreaterThanOrEqual(40);
    expect(dual.verdictEn).toContain('Karma Exceeds Prarabdha');

    const minor = computeMinorLinesSummary({ moneyTriangleDetected: true, manibandhaCount: 3 });
    expect(minor.moneyEn).toContain('Dhan Trikona');
    expect(minor.manibandhaEn).toContain('3 Manibandha');
  });
});
