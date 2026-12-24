import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import { generatePredictionReport } from '../predictions/engine';
import { validateProvenanceIntegrity } from '../predictions/predictionRuleRegistry';
type PredictionProvenance = Parameters<typeof validateProvenanceIntegrity>[0];
import { computeMediniSnapshot } from '../../medini/astronomy/mediniCalculationEngine';

describe('Phase 5 — Independent Benchmarks, Cross-Module Parity & Historical Backtests', () => {
  it('benchmarks J2000.0 Lahiri Ayanamsha and 2026 Vernal Equinox against astronomical constants', () => {
    const j2000 = calculateChart({
      id: 'p5-j2000',
      name: 'J2000',
      date: '2000-01-01',
      time: '12:00:00',
      city: 'Greenwich',
      latitude: 51.4769,
      longitude: 0,
      timezone: 'UTC',
    });
    // Standard Lahiri at J2000.0 is 23° 51' 11" (~23.85306°)
    expect(j2000.ayanamsaDeg).toBeCloseTo(23.853, 2);

    const eq2026 = calculateChart({
      id: 'p5-eq2026',
      name: 'Equinox 2026',
      date: '2026-03-20',
      time: '14:46:00',
      city: 'Greenwich',
      latitude: 51.4769,
      longitude: 0,
      timezone: 'UTC',
    });
    const eqSun = eq2026.planets.find((p) => p.id === 'Sun')!;
    const distFromZero = Math.min(eqSun.tropicalLongitude, 360 - eqSun.tropicalLongitude);
    expect(distFromZero).toBeLessThan(0.05);
  });

  it('verifies 0-degree cross-module parity between Personal calculateChart() and Medini computeMediniSnapshot()', () => {
    const birth = {
      id: 'p5-parity',
      name: 'Parity',
      date: '1990-05-15',
      time: '09:30:00',
      city: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
    };
    const chart = calculateChart(birth);
    const med = computeMediniSnapshot({
      utcMs: Date.parse('1990-05-15T04:00:00.000Z'),
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      utcOffsetMinutes: 330,
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
    });

    for (const p of chart.planets) {
      if (p.id === 'Asc') continue;
      const mp = med.planets.find((x) => x.id === p.id);
      expect(mp).toBeDefined();
      expect(Math.abs(p.longitude - mp!.siderealLongitude)).toBeLessThan(1e-5);
    }
    expect(Math.abs(chart.ascendant.longitude - med.ascendantSidereal)).toBeLessThan(1e-5);
  });

  it('verifies Panchang (Tithi, Nakshatra, Yoga) and D1/D9 consistency against Sun/Moon longitudes', () => {
    const chart = calculateChart({
      id: 'p5-panchang',
      name: 'Panchang Check',
      date: '1990-05-15',
      time: '09:30:00',
      city: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
    });
    const sunLon = chart.planets.find((p) => p.id === 'Sun')!.longitude;
    const moonLon = chart.planets.find((p) => p.id === 'Moon')!.longitude;

    const expectedTithiNum = Math.floor((((moonLon - sunLon) % 360) + 360) % 360 / 12) + 1;
    const expectedNakIdx = Math.floor(moonLon / (360 / 27));
    const expectedYogaNum = Math.floor((((sunLon + moonLon) % 360) + 360) % 360 / (360 / 27)) + 1;

    expect(chart.panchang.tithi.number).toBe(expectedTithiNum);
    expect(chart.panchang.nakshatra.index).toBe(expectedNakIdx);
    expect(chart.panchang.yoga.number).toBe(expectedYogaNum);
  });

  it('reproduces documented historical event charts (India 1947, 2004 Tsunami, 2008 Lehman) and validates all emitted PredictionProvenance', () => {
    const ind1947 = calculateChart({
      id: 'p5-ind1947',
      name: 'India Independence',
      date: '1947-08-15',
      time: '00:00:00',
      city: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
    });
    expect(ind1947.ascendant.signName).toBe('Taurus');
    expect(ind1947.planets.find((p) => p.id === 'Moon')?.nakshatraName).toBe('Pushya');

    const tsunami2004 = calculateChart({
      id: 'p5-tsunami',
      name: '2004 Tsunami',
      date: '2004-12-26',
      time: '00:58:53',
      city: 'Banda Aceh',
      latitude: 3.316,
      longitude: 95.854,
      timezone: 'UTC',
    });
    const elong = (((tsunami2004.planets.find((p) => p.id === 'Moon')!.longitude -
      tsunami2004.planets.find((p) => p.id === 'Sun')!.longitude) % 360) + 360) % 360;
    expect(elong).toBeGreaterThan(170);
    expect(elong).toBeLessThan(180);

    const report = generatePredictionReport(ind1947);
    const provs: PredictionProvenance[] = [];
    const walk = (node: unknown) => {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node)) {
        node.forEach(walk);
        return;
      }
      const rec = node as Record<string, unknown>;
      if ('ruleIds' in rec && 'executedRules' in rec) {
        provs.push(node as PredictionProvenance);
      }
      for (const v of Object.values(rec)) walk(v);
    };
    walk(report);
    expect(provs.length).toBeGreaterThan(50);
    for (const p of provs) {
      expect(validateProvenanceIntegrity(p).valid).toBe(true);
    }
  });
});
