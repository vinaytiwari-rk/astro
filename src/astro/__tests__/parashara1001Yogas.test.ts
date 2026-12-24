import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import {
  evaluate1001ParasharaYogas,
  evaluateRuleCode,
  getAll1001ParasharaYogas,
  search1001ParasharaYogas,
} from '../predictions/parashara1001YogasEngine';

describe('Parashara 1001 Yogas Engine', () => {
  it('loads all 1001 classical yogas from PL7 dataset', () => {
    const all = getAll1001ParasharaYogas();
    expect(all.length).toBe(1001);
    expect(all[0].name).toBe('Ashraya Rajju Yoga');
    expect(all[1000].name).toBe('Jatakacinha Yoga');
  });

  it('searches yogas by name and keyword', () => {
    const rajaMatches = search1001ParasharaYogas('Rajju');
    expect(rajaMatches.length).toBeGreaterThan(0);
    expect(rajaMatches[0].name).toContain('Rajju');

    const gajakesari = search1001ParasharaYogas('Gajakesari');
    expect(gajakesari.length).toBeGreaterThanOrEqual(1);
  });

  it('evaluates active yogas for a test birth chart', () => {
    const chart = calculateChart({
      id: 'test_1',
      name: 'Test Chart',
      gender: 'male',
      date: '30-07-1989',
      time: '01:47:00',
      city: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
    });

    const res = evaluate1001ParasharaYogas(chart);
    expect(res.allYogas.length).toBe(1001);
    expect(res.totalActive).toBeGreaterThan(0);
    expect(res.activeYogas.length).toBe(res.totalActive);
  });

  it('never flips unknown negated tokens to true (P0-1 regression: IDs 519 & 537)', () => {
    const chart = calculateChart({
      id: 'p0-1-test',
      name: 'P0-1 Test',
      gender: 'male',
      date: '1990-05-15',
      time: '09:30:00',
      city: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
    });

    const unknownNeg = evaluateRuleCode('-UNKNOWN_TOKEN', chart);
    expect(unknownNeg.matched).toBe(false);
    expect(unknownNeg.unsupportedTokens).toContain('UNKNOWN_TOKEN');

    // ID 519: Buddhmaturya yoga ("L5iB**L5DB+-L5IRa") and ID 537: Satkirti Yoga ("L10iB**L10E+L10F+L10O+-L10ISC")
    const r519 = evaluateRuleCode('L5iB**L5DB+-L5IRa', chart);
    expect(r519.matched).toBe(false);
    expect((r519.unsupportedTokens?.length ?? 0)).toBeGreaterThan(0);

    const r537 = evaluateRuleCode('L10iB**L10E+L10F+L10O+-L10ISC', chart);
    expect(r537.matched).toBe(false);
    expect((r537.unsupportedTokens?.length ?? 0)).toBeGreaterThan(0);

    // Partially parsed OR-branch (supported true OR unsupported) must never succeed
    const partialOr = evaluateRuleCode('(%I1+-UNKNOWN_TOKEN)'.replace(/[()]/g, ''), chart);
    expect(partialOr.matched).toBe(false);
    expect(partialOr.evalStatus).toBe('unsupported');

    // Supported rules retain their original behaviour (Phase 3 Batch 3A expanded support from 304 -> 504 rules)
    const res = evaluate1001ParasharaYogas(chart);
    expect(res.totalActive).toBeGreaterThan(0);
    expect(res.unsupportedCount).toBeGreaterThan(400);
    expect(res.unsupportedCount).toBeLessThan(550);
    expect(res.activeYogas.every((y) => y.evalStatus === 'evaluated')).toBe(true);
  });

  // Parameterized regression test across all 98 negation-affected Yogas
  const negAffected = getAll1001ParasharaYogas().filter((y) => {
    const clean = (y.ruleCode || '').replace(/~[a-z0-9]+/gi, '').trim();
    return clean.split('+').some((blk) =>
      blk.split('*').some((raw) => {
        const t = raw.trim();
        if (!t.startsWith('-')) return false;
        const inner = t.slice(1);
        return ![
          /^LniR[MFd]$/, /^%IR[MFd]$/, /^%IR\d+$/, /^%I\d+$/, /^%I![KTDA]$/,
          /^BI\d+$/, /^BI![KTDA]$/, /^mI\d+$/, /^mI![KTDA]$/, /^\(?\.?DI\d+\)?\d$/,
          /^L\d+I\d+$/, /^L\d+I![KTD]$/, /^L\d+Y\d+$/, /^\dI\d+$/, /^\dI![KTD]$/,
          /^\dY\d$/, /^\dR\d+$/, /^\dD\d$/,
        ].some((re) => re.test(inner));
      })
    );
  });

  it('identifies all 98 negation-affected rules and ensures none evaluate true', () => {
    expect(negAffected.length).toBe(98);
    const chart = calculateChart({
      id: 'p0-1-batch',
      name: 'P0-1 Batch',
      gender: 'male',
      date: '1990-05-15',
      time: '09:30:00',
      city: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
    });

    for (const y of negAffected) {
      const res = evaluateRuleCode(y.ruleCode, chart);
      expect(res.matched, `Yoga ID ${y.id} (${y.name}) must not match`).toBe(false);
      if (res.evalStatus === 'unsupported') {
        expect((res.unsupportedTokens?.length ?? 0)).toBeGreaterThan(0);
      }
    }
  });
});
