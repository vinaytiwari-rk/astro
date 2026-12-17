import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import { DEFAULT_SETTINGS, SAMPLE_CHARTS } from '../../data/cities';
import { buildDashaTransitLabReport } from '../research/dashaTransitLabEngine';
import { buildMuhurtaResearchReport } from '../research/muhurtaResearchEngine';
import { buildMatchingResearchReport } from '../research/matchingResearchEngine';

describe('Phase 3 Advanced Dasha, Muhurta & Matching Research Engines', () => {
  const chartA = calculateChart(SAMPLE_CHARTS[3], DEFAULT_SETTINGS);
  const chartB = calculateChart(SAMPLE_CHARTS[4], DEFAULT_SETTINGS);

  it('builds Synchronized Multi-Dasha, 24M Sandhi Transitions, Ingress/Vakri Scanner & Snapshot Chart', () => {
    const lab = buildDashaTransitLabReport(chartA, '2026-12-01', '10:30:00');
    expect(lab.synchronizedSystems).toHaveLength(4);
    expect(lab.vimshottariChain.mahadasha).not.toBeNull();
    expect(lab.upcomingDashaTransitions.length).toBeGreaterThanOrEqual(1);
    expect(lab.planetaryTransitions12M.length).toBeGreaterThanOrEqual(5);
    expect(lab.rebuiltSnapshotChart.planets.length).toBeGreaterThanOrEqual(9);
  });

  it('builds Daily/Monthly Panchang, Choghadiya, Tarabala/Chandrabala & 45-Day Muhurta Finder', () => {
    const muhurta = buildMuhurtaResearchReport(chartA, '2026-12-01', 'marriage');
    expect(muhurta.dayChoghadiya).toHaveLength(8);
    expect(muhurta.nightChoghadiya).toHaveLength(8);
    expect(muhurta.monthlyDays.length).toBe(31);
    expect(muhurta.tarabalaName).toBeTruthy();
    expect(muhurta.chandrabalaHouse).toBeGreaterThanOrEqual(1);
    expect(muhurta.chandrabalaHouse).toBeLessThanOrEqual(12);
    expect(Array.isArray(muhurta.purposeCandidates)).toBe(true);
  }, 45000);;

  it('builds Deep Partner Comparison & 6-Year Dasha Synchronization Research Report', () => {
    const match = buildMatchingResearchReport(chartA, chartB, 2026);
    expect(match.ashtakoota.totalMax).toBe(36);
    expect(match.crossComparisonRows).toHaveLength(5);
    expect(match.dashaSyncYears).toHaveLength(6);
    expect(match.progenyHarmonyNoteEn.length).toBeGreaterThan(20);
  });
});
