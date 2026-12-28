import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import { computeHolisticRemediesV2 } from '../holisticRemediesV2';
import type { BirthInput } from '../types';

const AASHISH: BirthInput = {
  id: 'aashish-test',
  name: 'aashish',
  city: 'New Delhi',
  date: '1989-07-30',
  time: '01:47',
  latitude: 28.6139,
  longitude: 77.209,
  timezone: 'Asia/Kolkata',
};

describe('Holistic Remedies v2 (3-Bucket Classical Engine)', () => {
  const chart = calculateChart(AASHISH);

  it('classifies all 9 planets into 3 buckets and returns top 3 priority planets', () => {
    const r = computeHolisticRemediesV2(chart, 'dasha_gochar', Date.parse('2026-12-28T06:00:00Z'));
    expect(r.allDiagnoses).toHaveLength(9);
    expect(r.priorityPlanets).toHaveLength(3);
    expect(r.priorityPlanets[0].priorityScore).toBeGreaterThanOrEqual(r.priorityPlanets[1].priorityScore);
    expect(r.priorityPlanets.some((p) => p.planet === r.activeMd)).toBe(true);
  });

  it('never lists the same color in both favorable and avoid lists', () => {
    const r = computeHolisticRemediesV2(chart, 'dasha_gochar', Date.parse('2026-12-28T06:00:00Z'));
    const avoidNames = new Set(r.colors.avoid.map((c) => c.nameEn));
    for (const fav of r.colors.favorable) {
      expect(avoidNames.has(fav.nameEn)).toBe(false);
    }
  });

  it('includes corrected Mahamrityunjaya Mantra with no Latin typo', () => {
    const r = computeHolisticRemediesV2(chart, 'health_stress', Date.parse('2026-12-28T06:00:00Z'));
    const mm = r.stotras.find((s) => s.id === 'mahamrityunjaya');
    expect(mm).toBeDefined();
    expect(mm!.sanskritVerse).not.toContain('pushyee');
    expect(mm!.sanskritVerse).toContain('बन्धनान्मृत्योर्मुक्षीय');
  });

  it('routes problem focus dynamically to relevant houses', () => {
    const fin = computeHolisticRemediesV2(chart, 'finance_wealth', Date.parse('2026-12-28T06:00:00Z'));
    expect(fin.focusHouses).toEqual([2, 11, 6]);
    const mar = computeHolisticRemediesV2(chart, 'marriage_harmony', Date.parse('2026-12-28T06:00:00Z'));
    expect(mar.focusHouses).toEqual([7]);
  });

  it('includes start/duration timing, Shakun cue & verified scientific citations on every planet card', () => {
    const r = computeHolisticRemediesV2(chart, 'dasha_gochar', Date.parse('2026-12-28T06:00:00Z'));
    for (const p of r.priorityPlanets) {
      expect(p.startTimingEn.length).toBeGreaterThan(5);
      expect(p.durationEn.length).toBeGreaterThan(5);
      expect(p.shakunCueEn.length).toBeGreaterThan(10);
      expect(p.scienceCitation.length).toBeGreaterThan(10);
      expect(p.reasonsEn.length).toBeGreaterThan(0);
    }
  });

  it('populates sign-element remedy mode, 6-factor affliction, rudraksha, mala/yantra, vrata & deity traditions with ZERO author names', () => {
    const r = computeHolisticRemediesV2(chart, 'dasha_gochar', Date.parse('2026-12-28T06:00:00Z'));
    const serialized = JSON.stringify(r);
    for (const forbidden of ['Kapoor', 'Bansal', 'Yashkaran', 'Goswami', 'Vashisth']) {
      expect(serialized).not.toContain(forbidden);
    }
    expect(r.gemstoneCompatibility.groupA.stonesEn).toContain('Ruby');
    expect(r.gemstoneCompatibility.groupB.stonesEn).toContain('Blue Sapphire');
    expect(r.mandalaRule.standardDays).toBe('40–43');
    for (const d of r.allDiagnoses) {
      expect(['Fire', 'Earth', 'Air', 'Water']).toContain(d.elementRemedyMode.element);
      expect(typeof d.sixFactorAffliction.afflictionCount).toBe('number');
      expect(d.rudraksha.nameEn.length).toBeGreaterThan(5);
      expect(d.malaYantra.traditionalJapaCount).toBeGreaterThan(0);
      expect(d.vrataGuide.fastCountEn.length).toBeGreaterThan(3);
      expect(d.deityTraditions.vishnuAvatarEn.length).toBeGreaterThan(3);
    }
  });
});
