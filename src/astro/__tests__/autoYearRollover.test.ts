import { describe, expect, it } from 'vitest';
import { getRollingAstroYearContext } from '../autoYearRollover';

describe('Auto-Rolling Year & Near-Year Astronomical Engine', () => {
  it('promotes upcoming year when current year is ending (Dec 2026 -> 2026–2027)', () => {
    const ctx = getRollingAstroYearContext(new Date('2026-12-16T10:00:00Z'));
    expect(ctx.currentYear).toBe(2026);
    expect(ctx.nextYear).toBe(2027);
    expect(ctx.isNearYearTransition).toBe(true);
    expect(ctx.featuredYear).toBe(2027);
    expect(ctx.activeHeadlineYearsLabel).toBe('2026–2027');
    expect(ctx.daysUntilNextYear).toBeGreaterThan(0);
    expect(ctx.daysUntilNextYear).toBeLessThanOrEqual(20);
    expect(ctx.makarSankrantiNextYearDmy).toMatch(/^\d{2}-01-2027$/);
    expect(ctx.meshaSankrantiNextYearDmy).toMatch(/^\d{2}-04-2027$/);
    expect(ctx.upcomingYearEvents.length).toBeGreaterThan(0);
    expect(ctx.upcomingEclipses.length).toBeGreaterThan(0);
  });

  it('stays on currentYear in mid-year (July 2027 -> 2027)', () => {
    const ctx = getRollingAstroYearContext(new Date('2027-07-15T10:00:00Z'));
    expect(ctx.currentYear).toBe(2027);
    expect(ctx.nextYear).toBe(2028);
    expect(ctx.isNearYearTransition).toBe(false);
    expect(ctx.featuredYear).toBe(2027);
    expect(ctx.activeHeadlineYearsLabel).toBe('2027');
  });
});
