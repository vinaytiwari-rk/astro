import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import { computeAnnualHinduCalendar } from '../panchangExtra';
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

  it('never emits truncated mid-word headings or unplaced Chapter 7 planet-in-house rules', () => {
    const scorpioChart = calculateChart({
      id: 'scorpio_test',
      name: 'Scorpio Test',
      gender: 'male',
      date: '02-12-2026',
      time: '06:30:00',
      city: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
    });
    const report = evaluateParasharaUserInterpretations(scorpioChart);
    const titles = report.ascendantProfile.items.map((i) => i.title ?? '');
    expect(titles.some((t) => t.endsWith('fond of inv') || t.endsWith('quick, keen, sh') || t.endsWith('Success and pr'))).toBe(false);
    // Chapter 7 planet-in-house rules in ascendantProfile must only reflect actual chart placements (<= 9), not all 108
    const ch7Items = report.ascendantProfile.items.filter((i) => i.chapter === 7);
    expect(ch7Items.length).toBeLessThanOrEqual(9);
    for (const item of ch7Items) {
      expect(item.title).toMatch(/in House \d+/);
    }
  });

  it('emits Pradosham Vrat events in computeAnnualHinduCalendar for 2026', () => {
    const events = computeAnnualHinduCalendar(2026, 'lahiri');
    const pradoshEvents = events.filter((e) => e.category === 'pradosham' || e.nameEn.toLowerCase().includes('pradosh'));
    expect(pradoshEvents.length).toBeGreaterThanOrEqual(22);
    expect(pradoshEvents.every((e) => e.nameHi.includes('प्रदोष'))).toBe(true);
  });
});
