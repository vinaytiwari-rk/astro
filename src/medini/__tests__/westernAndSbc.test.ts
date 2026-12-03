import { describe, expect, it } from 'vitest';
import { computeSarvatobhadraReport, SBC_28_NAKSHATRAS } from '../classical/sarvatobhadraEngine';
import { computeLiveSkyRadar } from '../classical/liveSkyRadarEngine';
import { computeCountrySimpleOutlook, MAIN_PREDICTION_COUNTRIES } from '../forecasts/countryOutlookEngine';
import {
  computeMonthlyLunationTrigger,
  computeMundaneAstrocartography,
  computeOuterPlanetCycles,
  computeTropicalIngressChart,
} from '../western/westernMundaneEngine';

describe('Western + Vedic Sarvatobhadra & Country Outlook Engines', () => {
  it('computes Tropical Aries Ingress, Monthly Lunation, Outer Cycles and ACG lines', () => {
    const aries = computeTropicalIngressChart({ year: 2026, ingressType: 'aries' });
    expect(aries.ingressUtcIso).toMatch(/^2026-03-2[01]/);
    expect(['Cardinal', 'Fixed', 'Mutable']).toContain(aries.ascendantModality);

    const lun = computeMonthlyLunationTrigger({ year: 2026, monthZeroIndexed: 11 });
    expect(lun.newMoonUtcIso).toMatch(/^2026-12-/);
    expect(lun.newMoonHouseInIngress).toBeGreaterThanOrEqual(1);
    expect(lun.newMoonHouseInIngress).toBeLessThanOrEqual(12);

    const cycles = computeOuterPlanetCycles(Date.UTC(2026, 11, 3));
    expect(cycles).toHaveLength(4);

    const acg = computeMundaneAstrocartography(Date.UTC(2026, 11, 3));
    expect(Array.isArray(acg)).toBe(true);
  });

  it('computes 28-Nakshatra Sarvatobhadra Chakra Vedha report for 10 countries and 4 markets', () => {
    expect(SBC_28_NAKSHATRAS).toHaveLength(28);
    const sbc = computeSarvatobhadraReport({ utcMs: Date.UTC(2026, 11, 3) });
    expect(sbc.countryScores).toHaveLength(10);
    expect(sbc.commodityAlerts).toHaveLength(4);
    expect(sbc.hits.length).toBeGreaterThan(0);
  });

  it('produces plain-language Daily, Monthly and Annual predictions for 20 main countries', () => {
    expect(MAIN_PREDICTION_COUNTRIES.length).toBeGreaterThanOrEqual(20);
    const india = computeCountrySimpleOutlook({
      country: MAIN_PREDICTION_COUNTRIES[0],
      utcMs: Date.UTC(2026, 11, 3),
    });
    expect(['positive', 'mixed', 'negative']).toContain(india.daily.overallPolarity);
    expect(india.daily.sections.length).toBeGreaterThanOrEqual(4);
    expect(india.daily.sections[0].detailEn.length).toBeGreaterThan(40);
    expect(india.daily.sections[0].detailHi.length).toBeGreaterThan(40);
    expect(india.monthly.sections.length).toBeGreaterThanOrEqual(3);
    expect(india.annual.sections.length).toBeGreaterThanOrEqual(3);
  });

  it('computes Live Sky Watchtower Radar with Strain Score, Mars AU distance and Volatility meter', () => {
    const radar = computeLiveSkyRadar({ utcMs: Date.UTC(2026, 11, 3) });
    expect(radar.strainScore).toBeGreaterThanOrEqual(0);
    expect(radar.strainScore).toBeLessThanOrEqual(100);
    expect(radar.marsDistanceAu).toBeGreaterThan(0.3);
    expect(radar.volatilityPct).toBeGreaterThanOrEqual(5);
  });
});
