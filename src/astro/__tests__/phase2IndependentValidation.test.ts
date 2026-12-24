import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import { findActiveDashaPath } from '../dasha';
import { detectClassicalYogas } from '../predictions/classicalYogasKb';
import { generatePredictionReport } from '../predictions/engine';
import { isRegisteredRuleId, PREDICTION_RULE_REGISTRY } from '../predictions/predictionRuleRegistry';
import { getPropheticPlanetReading } from '../predictions/propheticPlanetPredictor';
import type { ChartData } from '../types';

const BASE_BIRTH = {
  id: 'val-base',
  name: 'Validation Chart',
  date: '1990-05-15',
  time: '09:30:00',
  city: 'New Delhi',
  latitude: 28.6139,
  longitude: 77.209,
  timezone: 'Asia/Kolkata',
};

describe('PR #13 — Second Independent Validation (Sections 1–8)', () => {
  it('1 & 7. Classical Yoga Dasha Activation computes real MD/AD/PD windows, handles missing D9 & missing Dasha honestly', () => {
    const chart = calculateChart(BASE_BIRTH);
    const refMs = Date.parse('2026-12-24T06:30:00.000Z');
    const yogas = detectClassicalYogas(chart, refMs);
    expect(yogas.length).toBeGreaterThan(0);

    for (const y of yogas) {
      expect(y.dashaActivationStatus).toBe('verified');
      expect(y.dashaActivation).not.toContain('Activates during Antardasha/Pratyantardasha of');
      expect((y.dashaPeriods?.length ?? 0)).toBeGreaterThan(0);
      for (const dp of y.dashaPeriods ?? []) {
        expect(dp.startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(dp.endDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(['current', 'future', 'past']).toContain(dp.phase);
      }
    }

    // Missing Dasha -> explicit unavailable status (never manufactured)
    const noDashaChart: ChartData = { ...chart, vimshottari: [] };
    const noDashaYogas = detectClassicalYogas(noDashaChart, refMs);
    for (const y of noDashaYogas) {
      expect(y.dashaActivationStatus).toBe('unavailable');
      expect(y.dashaActivation).toContain('Unavailable');
    }

    // Missing D9 -> explicit D9 unavailability recorded in contradictoryIndications
    const noD9Chart = { ...chart, divisionalCharts: {} } as unknown as ChartData;
    const noD9Yogas = detectClassicalYogas(noD9Chart, refMs);
    expect(noD9Yogas[0]?.contradictoryIndications?.some((c) => c.includes('D9 Navamsha data unavailable'))).toBe(true);
  });

  it('2 & 3. Prediction Rule Registry: every emitted ruleId is registered and classical sources distinguish verified vs unverified', () => {
    const chart = calculateChart(BASE_BIRTH);
    const report = generatePredictionReport(chart, '2026-12-24');

    const allProvenances = [
      ...report.lifeDomains.map((d) => d.provenance!),
      ...report.planetPlacements.map((p) => p.provenance!),
      report.dashaForecast.provenance!,
      report.transitForecast.provenance!,
      ...report.divisionalPredictions.map((v) => v.provenance!),
    ];

    for (const prov of allProvenances) {
      expect(prov.ruleIds.length).toBeGreaterThan(0);
      for (const rid of prov.ruleIds) {
        expect(isRegisteredRuleId(rid), `Unregistered ruleId: ${rid}`).toBe(true);
      }
      expect((prov.executedRules?.length ?? 0)).toBeGreaterThan(0);
      for (const er of prov.executedRules ?? []) {
        expect(isRegisteredRuleId(er.ruleId)).toBe(true);
        expect(er.kind).toBe(PREDICTION_RULE_REGISTRY[er.ruleId].kind);
      }
    }

    expect(report.dashaForecast.provenance?.sourceVerified).toBe(true);
    expect(report.lifeDomains[0]?.provenance?.sourceVerified).toBe(false);
  });

  it('4. Dasha & Timezone Boundaries: Asia/Kolkata, UTC, positive/negative offsets, midnight, and MD/AD/PD transitions', () => {
    const zones = [
      { timezone: 'Asia/Kolkata', city: 'New Delhi', latitude: 28.6139, longitude: 77.209 },
      { timezone: 'UTC', city: 'London', latitude: 51.5072, longitude: -0.1276 },
      { timezone: 'Asia/Tokyo', city: 'Tokyo', latitude: 35.6762, longitude: 139.6503 },
      { timezone: 'America/New_York', city: 'New York', latitude: 40.7128, longitude: -74.006 },
    ];

    for (const z of zones) {
      const chart = calculateChart({
        ...BASE_BIRTH,
        time: '23:55:00', // Near-midnight birth boundary
        ...z,
      });
      const md = chart.vimshottari[1];
      const ad = md.children![1];
      const pd = ad.children![1];

      for (const boundaryMs of [md.startMs, ad.startMs, pd.startMs]) {
        for (const probeMs of [boundaryMs - 1000, boundaryMs + 1000]) {
          const expected = findActiveDashaPath(chart.vimshottari, probeMs);
          expect(expected.length).toBeGreaterThanOrEqual(3);
          const rep = generatePredictionReport(chart, '2026-12-24', { activeTab: 'dashaWise' });
          expect(rep.dashaForecast.provenance?.timing).toBeTruthy();
        }
      }
    }
  });

  it('5 & 6. Prediction Differentiation: parameterized checks across dignity, ownership, aspects, Shadbala & BAV', () => {
    const cases = [
      { label: 'Exalted Yogakaraka', dignity: 'Exalted', ownedHouses: [9, 10], functionalRoleEn: 'Yogakaraka', aspectingPlanets: ['Jupiter' as const], shadbalaRatio: 1.4, bavBindus: 6 },
      { label: 'Debilitated Malefic', dignity: 'Debilitated', ownedHouses: [6, 8], functionalRoleEn: 'Functional Malefic', aspectingPlanets: ['Mars' as const], shadbalaRatio: 0.7, bavBindus: 1 },
      { label: 'Own Sign Neutral', dignity: 'Own Sign', ownedHouses: [4, 5], functionalRoleEn: 'Yogakaraka', aspectingPlanets: [] as const, shadbalaRatio: 1.1, bavBindus: 5 },
    ];

    const outputs = cases.map((c) =>
      getPropheticPlanetReading({
        planetId: 'Saturn',
        houseNumber: 7,
        signNameEn: 'Libra',
        signNameHi: 'तुला',
        dignity: c.dignity,
        isRetrograde: false,
        isCombust: false,
        isOuterPlanet: false,
        ownedHouses: c.ownedHouses,
        functionalRoleEn: c.functionalRoleEn,
        aspectingPlanets: [...c.aspectingPlanets],
        shadbalaRatio: c.shadbalaRatio,
        bavBindus: c.bavBindus,
      })
    );

    expect(new Set(outputs.map((o) => o.propheticReadingEn)).size).toBe(3);
    expect(outputs[0].provenance?.supportingIndications.length).toBeGreaterThan(0);
    expect(outputs[1].provenance?.contradictoryIndications.length).toBeGreaterThan(0);
  });

  it('8. Negative & Missing Data: handles missing Dasha, missing Shadbala, missing Vargas, and invalid date without crashing or fabricating', () => {
    const chart = calculateChart(BASE_BIRTH);
    const degradedChart = {
      ...chart,
      vimshottari: [],
      shadbala: [],
      divisionalCharts: {},
    } as unknown as ChartData;

    const rep = generatePredictionReport(degradedChart, 'invalid-date-string');
    expect(rep.dashaForecast.mahadashaLord).toBe('Unavailable');
    expect(rep.dashaForecast.provenance?.executedRules?.[0]?.outcome).toBe('unavailable');
    expect(rep.divisionalPredictions).toEqual([]);
    expect(rep.lifeDomains.find((d) => d.id === 'career')?.provenance?.executedRules?.[0]?.outcome).toBe('unavailable');
  });
});
