import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import { DEFAULT_SETTINGS } from '../../data/cities';
import { computeFamilyAndChildhood, computeKundaliDoshas } from '../predictions/familyDoshas';
import { computeActiveDashaTransitOverlay, computeUnifiedDomainScore } from '../predictions/domainStrengthCore';
import { computeClassicalVerificationReport } from '../predictions/classicalVerificationGate';

const SAMPLE_BIRTH = {
  id: 'test-family-1',
  name: 'Test Native',
  date: '1989-07-30',
  time: '01:47:00',
  city: 'New Delhi',
  latitude: 28.6139,
  longitude: 77.209,
  timezone: 'Asia/Kolkata',
  utcOffsetMinutes: 330,
};

describe('familyDoshas & Unified Domain Strength Core', () => {
  const chart = calculateChart(SAMPLE_BIRTH, DEFAULT_SETTINGS);

  it('computes family & childhood readings for father, mother, siblings, extendedFamily & inLaws', () => {
    const fam = computeFamilyAndChildhood(chart);
    expect(fam.father.role.length).toBeGreaterThan(0);
    expect(fam.mother.role.length).toBeGreaterThan(0);
    expect(fam.siblings.role.length).toBeGreaterThan(0);
    expect(fam.extendedFamily.role.length).toBeGreaterThan(0);
    expect(fam.inLaws.role.length).toBeGreaterThan(0);
    expect(fam.childhood.balyaSummary.length).toBeGreaterThan(10);
  });

  it('evaluates classical kundali doshas cleanly', () => {
    const doshas = computeKundaliDoshas(chart);
    expect(doshas.doshas.length).toBeGreaterThanOrEqual(4);
    for (const item of doshas.doshas) {
      expect(['Present', 'Mitigated (Cancelled)', 'Clear']).toContain(item.status);
    }
  });

  it('computes bounded unified domain score & active Dasha-Transit overlay', () => {
    const career = computeUnifiedDomainScore(chart, [10, 6, 2, 11], ['Sun', 'Saturn', 'Mercury'], 'D10');
    expect(career.score).toBeGreaterThanOrEqual(20);
    expect(career.score).toBeLessThanOrEqual(96);

    const overlay = computeActiveDashaTransitOverlay(chart, '2026-12-14');
    expect(overlay.mahadasha.length).toBeGreaterThan(0);
    expect(overlay.activatedHouses.length).toBeGreaterThan(0);
    expect(overlay.summaryEn).toContain('Dasha:');
    expect(overlay.summaryHi).toContain('सक्रिय दशा:');
  });

  it('computes Classical Verification (Bhanga/D9, Multi-Dasha Convergence & Birth-Time Sensitivity)', () => {
    const cv = computeClassicalVerificationReport(chart, '2026-12-14');
    expect(['High', 'Moderate', 'Stable']).toContain(cv.sensitivity.level);
    expect(cv.convergence.vimshottariLabel.length).toBeGreaterThan(3);
    expect(cv.convergence.yoginiLabel.length).toBeGreaterThan(3);
    expect(cv.convergence.charaDashaLabel.length).toBeGreaterThan(3);
    expect(Array.isArray(cv.bhangaItems)).toBe(true);
  });
});
