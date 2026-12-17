import { describe, expect, it } from 'vitest';
import { evaluateMuhurtaRules, type MuhurtaRule } from '../muhurtaRuleEvaluator';

const context = {
  purpose: 'marriage',
  candidateTimeUtcMs: Date.UTC(2027, 0, 1, 6),
  values: { tithi: 4 },
};

const baseEvidence = {
  title: 'Muhurta Cintamani',
  chapter: 'Chapter 6',
  verse: '6.94',
  edition: 'Test critical edition',
  status: 'primary-text-reference' as const,
};

describe('shared source-aware Muhurta rule evaluator', () => {
  it('applies only edition- and verse-verified rules as hard exclusions', () => {
    const rules: MuhurtaRule[] = [
      {
        id: 'verified-rikta-exclusion',
        purpose: 'marriage',
        effect: 'exclude',
        confidence: 'verified',
        evidence: baseEvidence,
        reasonEn: 'Rikta tithi excluded',
        reasonHi: 'रिक्ता तिथि वर्जित',
        evaluate: ({ values }) => values.tithi === 4,
      },
      {
        id: 'unverified-extra-exclusion',
        purpose: 'marriage',
        effect: 'exclude',
        confidence: 'unverified',
        evidence: { title: 'Uncollated passage', status: 'needs-edition-check' },
        reasonEn: 'Unverified exclusion',
        reasonHi: 'अपुष्ट निषेध',
        evaluate: ({ values }) => values.tithi === 4,
      },
    ];

    const result = evaluateMuhurtaRules(rules, context);
    expect(result.eligible).toBe(false);
    expect(result.excludedBy).toEqual(['verified-rikta-exclusion']);
    expect(result.cautionsEn).toContain('Unverified exclusion');
    expect(result.cautionsHi).toContain('अपुष्ट निषेध');
    expect(result.provenance).toHaveLength(2);
  });

  it('filters by purpose and preserves score contributions and bilingual reasons', () => {
    const rules: MuhurtaRule[] = [
      {
        id: 'general-benefic',
        purpose: '*',
        effect: 'score',
        weight: 12,
        confidence: 'verified',
        evidence: baseEvidence,
        reasonEn: 'Benefic support',
        reasonHi: 'शुभ ग्रह का समर्थन',
        evaluate: () => true,
      },
      {
        id: 'travel-only',
        purpose: 'travel',
        effect: 'score',
        weight: 20,
        confidence: 'verified',
        evidence: baseEvidence,
        reasonEn: 'Travel rule',
        reasonHi: 'यात्रा नियम',
        evaluate: () => true,
      },
    ];

    const result = evaluateMuhurtaRules(rules, context);
    expect(result.scoreDelta).toBe(12);
    expect(result.reasonsEn).toEqual(['Benefic support']);
    expect(result.reasonsHi).toEqual(['शुभ ग्रह का समर्थन']);
  });
});
