import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import { DEFAULT_SETTINGS } from '../../data/cities';
import { computeWesternHellenisticPro } from '../westernHellenisticPro';
import { computeClassicalDoshas } from '../predictions/classicalDoshasEngine';
import { computeChartYutiReport } from '../predictions/yutiPredictions';
import {
  computeMarakaAndVulnerabilityCycles,
  computeMarriageTimingAndTransit,
} from '../relationshipCalculatorsEngine';
import { computeAyanamsaDeg } from '../ephemeris';
import * as Astronomy from 'astronomy-engine';

const SAMPLE_INPUT = {
  id: 'audit-regression-1',
  name: 'Audit Test Chart',
  gender: 'male' as const,
  date: '1990-05-15',
  time: '09:30:00',
  timezone: 'Asia/Kolkata',
  city: 'New Delhi',
  country: 'India',
  latitude: 28.6139,
  longitude: 77.209,
};

describe('Phase 1 Audit Remediation Regressions', () => {
  it('BUG-01: westernHellenisticPro computes tropical progressed longitudes without subtracting sidereal ayanamsa', () => {
    const chart = calculateChart(SAMPLE_INPUT, DEFAULT_SETTINGS);
    const pro = computeWesternHellenisticPro(chart, null, '2026-05-15');
    const progSun = pro.progressedBodies.find((b) => b.id === 'Sun')!;
    const natalAyan = computeAyanamsaDeg(
      Astronomy.MakeTime(new Date(chart.utcMs)),
      chart.settings.ayanamsa,
    );
    const siderealSun = chart.planets.find((p) => p.id === 'Sun')!.longitude;
    const expectedNatalTrop = ((siderealSun + natalAyan) % 360 + 360) % 360;
    expect(Math.abs(progSun.natalLon - expectedNatalTrop)).toBeLessThan(0.05);
    // ~36 years => solar arc ~35 degrees (not shifted backward by ~24° ayanamsa!)
    expect(pro.solarArcDeg).toBeGreaterThan(30);
    expect(pro.solarArcDeg).toBeLessThan(42);
  });

  it('removes hardcoded fixed Kaal Sarp / Manglik / Pitra / Guru Chandal ages', () => {
    const chart = calculateChart(SAMPLE_INPUT, DEFAULT_SETTINGS);
    const doshas = computeClassicalDoshas(chart);
    for (const d of doshas.doshas) {
      expect(d.activeAgeYears).not.toMatch(/Active till age \d+/i);
      expect(d.activeAgeYears).not.toMatch(/Age (16|18|20|25) to (28|32|35|40|45)/i);
    }
  });

  it('removes Concrete Event Alert wording from yutiPredictions', () => {
    const chart = calculateChart(SAMPLE_INPUT, DEFAULT_SETTINGS);
    const report = computeChartYutiReport(chart);
    for (const g of report.groups) {
      expect(g.incidentRiskEn).not.toContain('Concrete Event Alert');
    }
  });

  it('removes hardcoded base-65 upcoming marriage year scores & fixed vulnerability ages', () => {
    const chart = calculateChart(SAMPLE_INPUT, DEFAULT_SETTINGS);
    const mt = computeMarriageTimingAndTransit(chart);
    expect(mt.upcomingFavorableYears.every((y) => y.score === 0)).toBe(true);
    const mv = computeMarakaAndVulnerabilityCycles(chart);
    expect(mv.vulnerableAgeMilestones).toEqual([]);
  });
});
