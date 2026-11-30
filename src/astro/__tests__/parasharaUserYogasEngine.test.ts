import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import { evaluateParasharaUserInterpretations } from '../predictions/parasharaUserYogasEngine';

describe('Parashara User Yogas & 5,794 Interpretations Engine', () => {
  const chart = calculateChart({
    id: 'test_native',
    name: 'Native Test',
    gender: 'male',
    date: '30-11-2026',
    time: '12:16:10',
    city: 'New Delhi',
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
  });

  it('evaluates comprehensive interpretations for native chart', () => {
    const report = evaluateParasharaUserInterpretations(chart);
    expect(report).toBeDefined();
    expect(report.ascendantProfile.items.length).toBeGreaterThan(0);
    expect(report.bhaveshaLords.items.length).toBeGreaterThanOrEqual(10);
    expect(report.planetsInSigns.items.length).toBeGreaterThanOrEqual(7);
    expect(report.panchangaNature.items.length).toBeGreaterThan(0);
    expect(report.allSections.length).toBeGreaterThanOrEqual(8);
  });

  it('correctly extracts bhavesha house lord rules from Chapter 3', () => {
    const report = evaluateParasharaUserInterpretations(chart);
    expect(report.bhaveshaLords.items.some((i) => i.title?.includes('Lord of House'))).toBe(true);
    expect(report.bhaveshaLords.items[0].text.length).toBeGreaterThan(15);
  });

  it('provides lucky factors and gemstones tailored to ascendant', () => {
    const report = evaluateParasharaUserInterpretations(chart);
    expect(report.luckyFactorsAndRemedies.items.length).toBeGreaterThan(0);
  });
});
