import { describe, expect, it } from 'vitest';
import {
  computeCondensedAnnualVimshottari,
  computeNewMoonDiwaliReport,
  computeSanghattaRashiChakra,
  computeSolarCycleContext,
} from '../classical/knRaoMundaneEngine';
import { evaluateMediniBookRulebook } from '../classical/mediniBookRulebookEngine';

describe('K.N. Rao / BVB Mundane Astrology Engine', () => {
  it('computes Diwali New Moon report with 9 condensed annual Vimshottari dasha periods summing ~365 days', () => {
    const report = computeNewMoonDiwaliReport({ year: 2026, ayanamsha: 'lahiri' });
    expect(report.amavasyaUtcIso).toMatch(/^2026-(10|11)-/);
    expect(report.condensedDasha.length).toBe(9);
    const totalDays = report.condensedDasha.reduce((acc, p) => acc + p.durationDays, 0);
    expect(totalDays).toBeGreaterThan(280);
    expect(totalDays).toBeLessThanOrEqual(366);
    expect(report.solarCycle.cycleNumber).toBe(25);
  });

  it('detects Sanghatta Rashi Chakra axis between malefics', () => {
    const links = computeSanghattaRashiChakra([
      { id: 'Saturn', signIndex: 9 },
      { id: 'Mars', signIndex: 2 },
    ]);
    // Sign 9 (Capricorn) + Sign 2 (Gemini) === 11 -> sanghatta_chakra_axis
    expect(links.length).toBe(1);
    expect(links[0].linkType).toBe('sanghatta_chakra_axis');
    expect(links[0].severity).toBe('high');
  });

  it('flags Solar Cycle junction windows accurately', () => {
    expect(computeSolarCycleContext(2019).isJunctionWindow).toBe(true);
    expect(computeSolarCycleContext(2026).isJunctionWindow).toBe(false);
    expect(computeCondensedAnnualVimshottari('2026-11-08T12:00:00Z', 200).length).toBe(9);
  });

  it('evaluates 11-chapter Mediniya Jyotish PDF Rulebook (M1, M6, M10, M11) cleanly', () => {
    const rb = evaluateMediniBookRulebook({ year: 2026, monthZeroIndexed: 11 });
    expect(rb.samvatsaraGroupLord.ruleId).toBe('M1-004');
    expect(rb.grahaCharMonthly).toHaveLength(8);
    expect(rb.nakshatraSankhyaBodhak.ruleIds).toContain('M6-003');
    expect(rb.eclipseMonthRules[0].ruleId).toBe('M11-001');
  });
});
