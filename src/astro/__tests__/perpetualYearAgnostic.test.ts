import { describe, expect, it } from 'vitest';
import { computeChineseHoroscope } from '../vedicUtilities';
import { computeMediniEclipsesForYear, computeMediniSamvatsara } from '../../medini/astronomy/mediniCalculationEngine';
import { computeSolarCycleContext } from '../../medini/classical/knRaoMundaneEngine';
import { computePersianArabicReport } from '../../medini/traditions/persianHellenisticEngine';
import { DEFAULT_MEDINI_SETTINGS } from '../../medini/services/mediniRepository';

describe('Perpetual Multi-Year Compatibility (Personal + World Astrology)', () => {
  it('DEFAULT_MEDINI_SETTINGS.referenceEpochYear tracks current system year dynamically', () => {
    expect(DEFAULT_MEDINI_SETTINGS.referenceEpochYear).toBe(new Date().getFullYear());
  });

  it.each([2027, 2032, 2045, 2060, 2075])('Personal & Medini engines compute cleanly for year %i', (year) => {
    const chinese = computeChineseHoroscope(1992, year);
    expect(chinese.targetYear).toBe(year);
    expect(chinese.targetYearAnimalEn.length).toBeGreaterThanOrEqual(2);

    const samvatsara = computeMediniSamvatsara({ year, ayanamsha: 'lahiri', offsetMinutes: 330 });
    expect(samvatsara.samvatsaraNameEn.length).toBeGreaterThan(2);
    expect(samvatsara.rajaLord.length).toBeGreaterThan(2);

    const eclipses = computeMediniEclipsesForYear({
      year,
      latitude: 28.6139,
      longitude: 77.209,
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
      offsetMinutes: 330,
    });
    expect(eclipses.length).toBeGreaterThanOrEqual(2);

    const solarCycle = computeSolarCycleContext(year);
    expect(solarCycle.cycleNumber).toBeGreaterThanOrEqual(25);
    expect(solarCycle.cycleEndYear).toBeGreaterThan(solarCycle.cycleStartYear);

    const persian = computePersianArabicReport({ year, latitude: 28.6139, longitude: 77.209, offsetMinutes: 330 });
    expect(persian.year).toBe(year);
    expect(persian.lordOfTheYear.length).toBeGreaterThan(2);
  });
});
