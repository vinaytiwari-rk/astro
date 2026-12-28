import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import { computeSuperDynamicRemedies, getConstructiveChanneling } from '../superDynamicRemedies';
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

describe('Super-Dynamic Remedies Engine', () => {
  const chart = calculateChart(AASHISH);

  it('computes 5-level Dasha (MD, AD, PD, SD, PRD), 12 houses, 9 planets, Rashi/Nakshatra & Medical Therapy plan', () => {
    const r = computeSuperDynamicRemedies(chart, Date.parse('2026-12-28T06:00:00Z'));

    expect(r.dashaFiveLevels.map((d) => d.level)).toEqual(['MD', 'AD', 'PD', 'SD', 'PRD']);
    expect(r.houseMatrix).toHaveLength(12);
    expect(r.planetStrengthSummary).toHaveLength(9);
    expect(r.rashiProfile).toHaveLength(3);
    expect(r.nakshatraProfile).toHaveLength(3);
    expect(['Vata', 'Pitta', 'Kapha']).toContain(r.medicalPlan.dominantDosha);
    expect(r.medicalPlan.therapyRecommendations.length).toBeGreaterThanOrEqual(2);
    expect(r.medicalPlan.ayurvedaLifestyleEn.length).toBeGreaterThan(20);
    expect(r.medicalPlan.yogaPranayamaEn.length).toBeGreaterThan(20);
    expect(r.medicalPlan.mantraTantraEn.length).toBeGreaterThan(20);

    const serialized = JSON.stringify(r);
    for (const forbidden of ['Kapoor', 'Bansal', 'Yashkaran', 'Goswami', 'Vashisth', 'Beck', 'Hayes', 'Kabat-Zinn']) {
      expect(serialized).not.toContain(forbidden);
    }
  });

  it('redirects Mars in H8 constructively to voluntary blood donation with medical qualifier (no guarantee claims)', () => {
    const marsH8 = getConstructiveChanneling('Mars', 8, [1, 8]);
    expect(marsH8.isDusthanaChanneling).toBe(true);
    expect(marsH8.actionEn.toLowerCase()).toContain('blood donation');
    expect(marsH8.actionEn.toLowerCase()).toContain('medically eligible');
    expect(marsH8.reasonEn.toLowerCase()).toContain('not a guarantee');
  });
});
