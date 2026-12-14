import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import {
  computeHyperPersonalizedForecast,
  computeTargetedKarmaRemedies,
} from '../predictions/premiumActionForecast';
import {
  computeCareerNicheReport,
  computeForeignSettlementReport,
  computeWealthAndPropertyReport,
} from '../predictions/premiumCareerWealthForeign';
import {
  compute24MonthEventCalendar,
  computeLifeTrajectoryCurve,
} from '../predictions/premiumLifeTrajectory';
import { computeRelationshipArchetypeAndSync } from '../predictions/premiumRelationshipSync';

const nativeChart = calculateChart({
  id: 'vip-native',
  name: 'VIP Native',
  date: '1990-05-15',
  time: '09:30:00',
  timezone: 'Asia/Kolkata',
  city: 'New Delhi',
  latitude: 28.6139,
  longitude: 77.209,
});

const partnerChart = calculateChart({
  id: 'vip-partner',
  name: 'VIP Partner',
  date: '1992-11-22',
  time: '16:45:00',
  timezone: 'Asia/Kolkata',
  city: 'Mumbai',
  latitude: 19.076,
  longitude: 72.8777,
});

describe('Premium Predictive Suite (8 VIP Forecast Modules)', () => {
  it('1. computes Age 0–85 5-Domain Life Trajectory Curve with peak & caution years', () => {
    const res = computeLifeTrajectoryCurve(nativeChart, 85);
    expect(res.points).toHaveLength(86);
    expect(res.peakYears).toHaveLength(5);
    expect(res.cautionYears).toHaveLength(5);
    for (const pt of res.points) {
      expect(pt.composite).toBeGreaterThanOrEqual(20);
      expect(pt.composite).toBeLessThanOrEqual(98);
    }
  });

  it('2. computes hyper-personalized Daily / Weekly / Monthly Action Forecasts', () => {
    const forecasts = computeHyperPersonalizedForecast(nativeChart, Date.UTC(2026, 11, 14, 9, 0, 0));
    expect(forecasts).toHaveLength(3);
    expect(forecasts.map((f) => f.horizon)).toEqual(['Daily', 'Weekly', 'Monthly']);
    for (const f of forecasts) {
      expect(f.doListEn.length).toBeGreaterThan(0);
      expect(f.avoidListEn.length).toBeGreaterThan(0);
    }
  });

  it('3. ranks 20+ Career & Business Niches with Job vs Business verdict', () => {
    const career = computeCareerNicheReport(nativeChart);
    expect(career.allNiches.length).toBeGreaterThanOrEqual(20);
    expect(career.topNiches).toHaveLength(5);
    expect(career.jobVsBusiness).toBeTruthy();
  });

  it('4. computes Wealth, Trading Risk & 10-Year Property Windows', () => {
    const wealth = computeWealthAndPropertyReport(nativeChart);
    expect(wealth.induLagnaSign).toBeTruthy();
    expect(wealth.d2Score).toBeGreaterThanOrEqual(40);
    expect(wealth.d4PropertyScore).toBeGreaterThanOrEqual(40);
    expect(wealth.propertyWindows10Yr.length).toBeGreaterThan(0);
  });

  it('5. computes Foreign Settlement, Visa & Relocation Timing', () => {
    const foreign = computeForeignSettlementReport(nativeChart);
    expect(foreign.score).toBeGreaterThanOrEqual(45);
    expect(foreign.settlementLikelihood).toBeTruthy();
  });

  it('6. computes Relationship Archetype & Couple Dasha Sync', () => {
    const rel = computeRelationshipArchetypeAndSync(nativeChart, partnerChart);
    expect(rel.partnerArchetypeEn).toBeTruthy();
    expect(rel.synastryTimeline).toHaveLength(6);
    for (const row of rel.synastryTimeline) {
      expect(row.harmonyScore).toBeGreaterThanOrEqual(35);
      expect(row.harmonyScore).toBeLessThanOrEqual(96);
    }
  });

  it('7. computes 24-Month Pratyantardasha & Eclipse Event Calendar', () => {
    const cal = compute24MonthEventCalendar(nativeChart, Date.UTC(2026, 11, 14, 9, 0, 0));
    expect(cal).toHaveLength(24);
    expect(cal.some((m) => m.eclipseProximity !== null)).toBe(true);
  });

  it('8. computes Targeted Karma & Remedy Urgency List', () => {
    const rem = computeTargetedKarmaRemedies(nativeChart, Date.UTC(2026, 11, 14, 9, 0, 0));
    expect(rem.length).toBeGreaterThan(0);
    for (const r of rem) {
      expect(r.mantra).toBeTruthy();
      expect(r.remedyEn).toBeTruthy();
    }
  });
});
