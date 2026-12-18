import { describe, expect, it } from 'vitest';
import { computeShraddhaAndVarshiki } from '../panchangExtra';

describe('Hindu Shraddha Tithi & Varshiki Calculator (Dharma Sindhu Aparahna Kala)', () => {
  it('computes death lunar panchang, annual Varshiki, and Pitru Paksha 16-day calendar', () => {
    const report = computeShraddhaAndVarshiki({
      deathDate: '2025-09-15',
      deathTime: '14:00',
      targetYear: 2026,
      latitude: 28.6139,
      longitude: 77.209,
      offsetMinutes: 330,
      ayanamsa: 'lahiri',
    });

    expect(report.targetYear).toBe(2026);
    expect(report.deathTithiNum).toBeGreaterThanOrEqual(1);
    expect(report.deathTithiNum).toBeLessThanOrEqual(30);
    expect(report.varshikiDate).toMatch(/^2026-\d{2}-\d{2}$/);
    expect(report.pitruPakshaShraddhaDate).toMatch(/^2026-\d{2}-\d{2}$/);
    expect(report.varshikiKutapMuhurta).toMatch(/^\d{2}:\d{2} – \d{2}:\d{2}$/);
    expect(report.varshikiAparahnaKala).toMatch(/^\d{2}:\d{2} – \d{2}:\d{2}$/);
    expect(report.pitruPakshaCalendar).toHaveLength(16);
    expect(report.pitruPakshaCalendar[0].tithiNameEn).toBe('Purnima Shraddha');
    expect(report.pitruPakshaCalendar[15].tithiNameEn).toBe('Sarva Pitru Amavasya');
  });
});
