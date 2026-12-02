import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import { DEFAULT_SETTINGS, SAMPLE_CHARTS } from '../../data/cities';
import { analyzeAllGrahaRelationships, analyzeGrahaRelationship } from '../research/planetaryRelationshipEngine';
import { computeCombinedEventPredictions } from '../research/combinedEventPredictionEngine';
import { analyzeLifeEventTiming, summarizeLifeEventsResearch, type LoggedLifeEvent } from '../research/lifeEventsResearchLab';

describe('Phase 1 Core Research Engines', () => {
  const chart = calculateChart(SAMPLE_CHARTS[0], DEFAULT_SETTINGS);

  it('analyzes all 9 Graha relationship profiles with Dispositor Chains & 6-Varga comparison', () => {
    const profiles = analyzeAllGrahaRelationships(chart);
    expect(profiles).toHaveLength(9);

    for (const profile of profiles) {
      expect(profile.dispositorChain.length).toBeGreaterThanOrEqual(1);
      expect(profile.housesAspected).toContain(((profile.body.rasiHouseNumber - 1 + 6) % 12) + 1);
      expect(profile.vargaSnapshots.map((v) => v.vargaId)).toEqual(['D1', 'D9', 'D10', 'D7', 'D12', 'D60']);
      expect(profile.vargaConsistencyScore).toBeGreaterThanOrEqual(10);
      expect(profile.vargaConsistencyScore).toBeLessThanOrEqual(100);
      expect(profile.resultModifiers.length).toBeGreaterThanOrEqual(1);
    }

    const jup = analyzeGrahaRelationship(chart, 'Jupiter');
    expect(jup).not.toBeNull();
    expect(jup!.housesAspected.length).toBe(3); // 5th, 7th, 9th
  });

  it('computes Combined Event Predictions with 4-pillar scores & Transparent Explanations', () => {
    const report = computeCombinedEventPredictions(chart, '2026-12-01');
    expect(report.targetDate).toBe('2026-12-01');
    expect(report.activeDasha.mahadasha).not.toBeNull();
    expect(report.predictions).toHaveLength(8);

    for (const pred of report.predictions) {
      expect(pred.natalScore).toBeGreaterThanOrEqual(0);
      expect(pred.dashaScore).toBeGreaterThanOrEqual(0);
      expect(pred.transitScore).toBeGreaterThanOrEqual(0);
      expect(pred.vargaScore).toBeGreaterThanOrEqual(0);
      expect(pred.combinedScore).toBeGreaterThanOrEqual(1);
      expect(pred.combinedScore).toBeLessThanOrEqual(100);
      expect(pred.explanation.whySummaryEn.length).toBeGreaterThan(20);
      expect(pred.explanation.whySummaryHi.length).toBeGreaterThan(20);
      expect(pred.explanation.activeHouses.length).toBeGreaterThanOrEqual(3);
      expect(pred.explanation.opposingSignals.length).toBeGreaterThanOrEqual(1);
      expect(pred.explanation.uncertaintyEn).toBeTruthy();
      expect(pred.explanation.uncertaintyHi).toBeTruthy();
    }
  });

  it('reconstructs historical Dasha & Gochar signatures cleanly in Life Events Timing Research Lab', () => {
    const events: LoggedLifeEvent[] = [
      { id: 'ev1', category: 'job_switch', title: 'Career Transition', dateIso: '2022-05-15', notes: 'Role upgrade' },
      { id: 'ev2', category: 'marriage', title: 'Marriage', dateIso: '2024-02-20' },
      { id: 'ev3', category: 'property_vehicle', title: 'Car Purchase', dateIso: '2025-10-12' },
    ];

    const single = analyzeLifeEventTiming(chart, events[0]);
    expect(single.dashaPath.mahadasha).not.toBeNull();
    expect(single.alignmentScore).toBeGreaterThanOrEqual(25);
    expect(single.alignmentScore).toBeLessThanOrEqual(100);
    expect(single.activatedSignalsEn.length).toBeGreaterThanOrEqual(1);

    const summary = summarizeLifeEventsResearch(chart, events);
    expect(summary.analyzedEvents).toHaveLength(3);
    expect(summary.averageAlignment).toBeGreaterThan(0);
    expect(summary.topDashaLords.length).toBeGreaterThanOrEqual(1);
    expect(summary.topTargetHousesHit.length).toBeGreaterThanOrEqual(1);
  });
});
