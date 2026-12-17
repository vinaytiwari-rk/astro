import { describe, expect, it } from 'vitest';
import type { ChartData } from '../types';
import { clearMuhurtaCandidateChartCache, getMuhurtaCandidateChartCacheSize, scanLocalDayCandidateWindows } from '../muhurtaCandidateEngine';

describe('canonical sunrise-anchored Muhurta candidate scanner', () => {
  it('scans the actual local daylight interval and refines predicate boundaries', () => {
    let reportSunrise = 0;
    const report = scanLocalDayCandidateWindows({
      dateIso: '2027-01-15',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      sampleStepMinutes: 15,
      boundaryPrecisionMinutes: 1,
      evaluate: (_chart, utcMs) => {
        if (reportSunrise === 0) reportSunrise = utcMs;
        const elapsed = utcMs - reportSunrise;
        const eligible = elapsed >= 90 * 60_000 && elapsed < 150 * 60_000;
        return {
          eligible,
          score: 80,
          reasons: eligible ? ['test-eligible'] : [],
          cautions: [],
          stateKey: eligible ? 'eligible' : 'not-eligible',
        };
      },
    });
    expect(report.sunriseLocal).toMatch(/^\d{2}:\d{2}$/);
    expect(report.sunsetLocal).toMatch(/^\d{2}:\d{2}$/);
    expect(report.windows).toHaveLength(1);
    expect(Math.abs(report.windows[0].startUtcMs - (report.sunriseUtcMs + 90 * 60_000))).toBeLessThanOrEqual(60_000);
    expect(Math.abs(report.windows[0].endUtcMs - (report.sunriseUtcMs + 150 * 60_000))).toBeLessThanOrEqual(60_000);
    expect(report.windows[0].reasons).toContain('test-eligible');
  });

  it('splits contiguous eligible time when the evaluated rule state changes', () => {
    let reportSunrise = 0;
    const report = scanLocalDayCandidateWindows({
      dateIso: '2027-01-15',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      sampleStepMinutes: 15,
      evaluate: (_chart, utcMs) => {
        if (reportSunrise === 0) reportSunrise = utcMs;
        const elapsed = utcMs - reportSunrise;
        const eligible = elapsed >= 30 * 60_000 && elapsed < 180 * 60_000;
        const stateKey = elapsed < 105 * 60_000 ? 'state-a' : 'state-b';
        return { eligible, score: 75, reasons: [stateKey], cautions: [], stateKey };
      },
    });
    expect(report.windows).toHaveLength(2);
    expect(report.windows[0].endUtcMs).toBeLessThanOrEqual(report.windows[1].startUtcMs);
    expect(report.windows[0].reasons).toContain('state-a');
    expect(report.windows[1].reasons).toContain('state-b');
  });

  it('reuses the same timestamp charts across independent purpose evaluations', () => {
    clearMuhurtaCandidateChartCache();
    const base = {
      dateIso: '2027-01-16',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      sampleStepMinutes: 30,
      boundaryPrecisionMinutes: 1,
    };
    const evaluate = (eligible: boolean) => (_chart: ChartData, _utcMs: number) => ({
      eligible, score: eligible ? 80 : 20, reasons: [], cautions: [],
      stateKey: eligible ? 'eligible' : 'not-eligible',
    });
    scanLocalDayCandidateWindows({ ...base, evaluate: evaluate(true) });
    const chartsAfterFirstPurpose = getMuhurtaCandidateChartCacheSize();
    scanLocalDayCandidateWindows({ ...base, evaluate: evaluate(false) });
    expect(chartsAfterFirstPurpose).toBeGreaterThan(0);
    expect(getMuhurtaCandidateChartCacheSize()).toBe(chartsAfterFirstPurpose);
  });

  it('returns no fabricated daylight window when solar rise/set is unavailable', () => {
    const report = scanLocalDayCandidateWindows({
      dateIso: '2027-06-21',
      latitude: 89,
      longitude: 0,
      timezone: 'UTC',
      evaluate: () => ({ eligible: true, score: 100, reasons: [], cautions: [], stateKey: 'always' }),
    });
    expect(report.windows).toHaveLength(0);
  });
});
