import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import { generatePredictionReport } from '../predictions/engine';
import { detectClassicalYogas } from '../predictions/classicalYogasKb';
import { getPropheticPlanetReading } from '../predictions/propheticPlanetPredictor';

describe('Phase 2 Prediction Engine Integrity & Provenance (Regression)', () => {
  it('PE-01: getPropheticPlanetReading differentiates dignity, lordship, aspects, and emits provenance', () => {
    const exaltedYogakaraka = getPropheticPlanetReading({
      planetId: 'Saturn',
      houseNumber: 7,
      signNameEn: 'Libra',
      signNameHi: 'तुला',
      dignity: 'Exalted',
      isRetrograde: false,
      isCombust: false,
      isOuterPlanet: false,
      ownedHouses: [9, 10],
      functionalRoleEn: 'Yogakaraka',
      aspectingPlanets: ['Jupiter'],
      shadbalaRatio: 1.35,
      bavBindus: 6,
    });

    const debilitatedEnemy = getPropheticPlanetReading({
      planetId: 'Saturn',
      houseNumber: 7,
      signNameEn: 'Aries',
      signNameHi: 'मेष',
      dignity: 'Debilitated',
      isRetrograde: false,
      isCombust: true,
      isOuterPlanet: false,
      ownedHouses: [6, 8],
      functionalRoleEn: 'Functional Malefic',
      aspectingPlanets: ['Mars'],
      shadbalaRatio: 0.72,
      bavBindus: 1,
    });

    expect(exaltedYogakaraka.propheticReadingEn).not.toBe(debilitatedEnemy.propheticReadingEn);
    expect(exaltedYogakaraka.propheticReadingEn).toContain('Yogakaraka');
    expect(debilitatedEnemy.propheticReadingEn).toContain('Debilitated');
    expect(exaltedYogakaraka.provenance?.predictionId).toContain('planet_Saturn_H7');
    expect(exaltedYogakaraka.provenance?.supportingIndications.length).toBeGreaterThan(0);
    expect(debilitatedEnemy.provenance?.contradictoryIndications.length).toBeGreaterThan(0);
  });

  it('PE-02 & PE-03 & PE-04: engine.ts provides safe defaults on skipped tabs, timezone-aware Dasha/Transit separation, and provenance', () => {
    const chart = calculateChart({
      id: 'pe-test',
      name: 'PE Test',
      date: '1990-05-15',
      time: '09:30:00',
      city: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
    });

    const skippedTabReport = generatePredictionReport(chart, '2026-12-24', { activeTab: 'planetInHouse' });
    // PE-03: No undefined required fields from unsafe `as unknown as` stubs
    expect(skippedTabReport.transitForecast.sadeSatiStatus).toBeDefined();
    expect(skippedTabReport.transitForecast.janmaRasi).toBeTruthy();
    expect(Array.isArray(skippedTabReport.transitForecast.sources)).toBe(true);
    expect(Array.isArray(skippedTabReport.deepGochar.doubleTransitHouses)).toBe(true);

    // PE-02 & PE-04: Full report provenance & Dasha/Transit independence
    const fullReport = generatePredictionReport(chart, '2026-12-24', { activeTab: 'deep_life' });
    expect(fullReport.dashaForecast.provenance?.predictionId).toContain('dasha_');
    expect(fullReport.dashaForecast.provenance?.dashaActivation).toBeTruthy();
    expect(fullReport.dashaForecast.provenance?.transitActivation).toBeNull();
    expect(fullReport.dashaForecast.provenance?.timing).toContain('–');

    expect(fullReport.transitForecast.provenance?.predictionId).toContain('transit_');
    expect(fullReport.transitForecast.provenance?.transitActivation).toBeTruthy();
    expect(fullReport.transitForecast.provenance?.dashaActivation).toBeNull();

    for (const dom of fullReport.lifeDomains) {
      expect(dom.provenance?.predictionId).toBe(`domain_${dom.id}`);
      expect(dom.provenance?.chartEvidence.length).toBeGreaterThan(0);
      expect(dom.provenance?.ruleIds.length).toBeGreaterThan(0);
      expect(dom.provenance?.limitations).toBeTruthy();
    }

    for (const div of fullReport.divisionalPredictions) {
      expect(div.provenance?.predictionId).toBe(`varga_${div.vargaId}`);
    }
  });

  it('PE-05: detectClassicalYogas attaches Bhanga/D9 cancellation/confirmation and Dasha activation', () => {
    const chart = calculateChart({
      id: 'pe-yoga-test',
      name: 'PE Yoga Test',
      date: '1991-05-15',
      time: '06:00:00',
      city: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
    });

    const yogas = detectClassicalYogas(chart);
    expect(yogas.length).toBeGreaterThan(0);
    for (const y of yogas) {
      expect(Array.isArray(y.supportingIndications)).toBe(true);
      expect(Array.isArray(y.contradictoryIndications)).toBe(true);
      expect(y.dashaActivation).toBeTruthy();
    }
  });
});
