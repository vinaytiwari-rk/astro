import { describe, expect, it } from 'vitest';
import {
  addDaysToIsoDate,
  formatEpochMsToLocalIso,
  formatLocalIsoDate,
  getLocalTodayIso,
  resolveUtcFromBirth,
} from '../time';

describe('Local Date & Timezone Off-By-One Prevention', () => {
  it('computes calendar date in Asia/Kolkata (+05:30) past IST midnight before UTC midnight', () => {
    // 2026-12-01 20:00 UTC === 2026-12-02 01:30 IST
    const instant = new Date('2026-12-01T20:00:00.000Z');
    expect(getLocalTodayIso('Asia/Kolkata', instant)).toBe('2026-12-02');
    expect(formatEpochMsToLocalIso(instant.getTime(), 330)).toBe('2026-12-02');
  });

  it('computes calendar date in America/New_York (-05:00) late evening after UTC midnight', () => {
    // 2026-12-02 03:30 UTC === 2026-12-01 22:30 EST
    const instant = new Date('2026-12-02T03:30:00.000Z');
    expect(getLocalTodayIso('America/New_York', instant)).toBe('2026-12-01');
    expect(formatEpochMsToLocalIso(instant.getTime(), -300)).toBe('2026-12-01');
  });

  it('handles DST transitions cleanly in local zone formatting and civil date stepping', () => {
    // US Eastern Daylight Saving Time active in July (-04:00)
    const julyInstant = new Date('2026-07-10T02:30:00.000Z'); // 22:30 EDT on July 9
    expect(getLocalTodayIso('America/New_York', julyInstant)).toBe('2026-07-09');

    // Leap-year and DST spring-forward boundaries in pure civil date stepping
    expect(addDaysToIsoDate('2024-02-28', 2)).toBe('2024-03-01');
    expect(addDaysToIsoDate('2025-02-28', 1)).toBe('2025-03-01');
    expect(addDaysToIsoDate('2026-03-08', 1)).toBe('2026-03-09');
  });

  it('falls back safely when timezone string is invalid without throwing', () => {
    const sample = new Date(2026, 4, 15, 1, 15, 0);
    expect(getLocalTodayIso('Invalid/Zone', sample)).toBe(formatLocalIsoDate(sample));
  });

  it('rejects nonexistent DST spring-forward local birth times explicitly', () => {
    expect(() => resolveUtcFromBirth('2026-03-08', '02:30:00', 'America/New_York')).toThrow(RangeError);
  });
});
