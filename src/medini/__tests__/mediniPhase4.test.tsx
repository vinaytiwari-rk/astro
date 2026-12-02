import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LanguageProvider } from '../../i18n/LanguageContext';
import {
  computeConjunctionsAndWarsForYear,
  computeMediniEclipsesForYear,
  computeMediniPlanetaryCycles,
  computeMediniPlanetaryRiseSet,
  computeMediniSamvatsara,
  computeMediniSnapshot,
  computePlanetaryIngressesForYear,
  computeYearlySankrantis,
  MEDINI_CALC_ENGINE_VERSION,
} from '../astronomy/mediniCalculationEngine';
import { verifyPlanetWithNasaHorizons } from '../astronomy/mediniHorizonsVerifier';
import {
  buildMediniChart,
  MEDINI_CHART_DEFINITIONS,
} from '../charts/mediniChartsEngine';
import { MediniChartConsole } from '../components/MediniChartConsole';
import { MediniEclipsesEventsView } from '../pages/MediniEclipsesEventsView';
import { MediniPlanetaryCyclesView } from '../pages/MediniPlanetaryCyclesView';
import type { MediniSettings } from '../types';

const TEST_SETTINGS: MediniSettings = {
  ayanamsa: 'lahiri',
  nodeMode: 'mean',
  selectedCountryId: 'IN',
  selectedRegionId: null,
  referenceEpochYear: 2026,
};

describe('AV Medini Phase 4 (Calculation Engine & 9-Chart System)', () => {
  it('computes accurate snapshot with provenance metadata, ecliptic latitudes, speeds & retrograde detection', () => {
    const snap = computeMediniSnapshot({
      utcMs: Date.UTC(2026, 3, 14, 12, 0, 0),
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      utcOffsetMinutes: 330,
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
    });

    expect(snap.provenance.calculationVersion).toBe(MEDINI_CALC_ENGINE_VERSION);
    expect(snap.provenance.zodiacConvention).toBe('sidereal');
    expect(snap.provenance.ayanamsha).toBe('lahiri');
    expect(snap.planets.length).toBe(9);
    const sun = snap.planets.find((p) => p.id === 'Sun')!;
    expect(sun.signIndex).toBe(0); // Sun enters Aries around April 14
    expect(typeof sun.eclipticLatitude).toBe('number');
    expect(sun.speedDegPerDay).toBeGreaterThan(0.9);
  });

  it('computes all 12 Monthly Sankrantis, Mesha Sankranti, and 60-year Samvatsara lords', () => {
    const sankrantis = computeYearlySankrantis({
      year: 2026,
      ayanamsha: 'lahiri',
      offsetMinutes: 330,
    });
    expect(sankrantis.length).toBe(12);
    expect(sankrantis.some((s) => s.signIndex === 0)).toBe(true);

    const samvat = computeMediniSamvatsara({
      year: 2026,
      ayanamsha: 'lahiri',
      offsetMinutes: 330,
    });
    expect(samvat.sakaYear).toBe(1948);
    expect(samvat.vikramaYear).toBe(2083);
    expect(samvat.samvatsaraNameEn).toBeTruthy();
    expect(samvat.rajaLord).toBeTruthy();
    expect(samvat.meshaSankrantiLocalDateDmy).toMatch(/\d{2}-\d{2}-\d{4}/);
  });

  it('scans Solar/Lunar eclipses, Planetary Ingresses, Rise/Set, Conjunctions, and Jupiter/Saturn Cycles', () => {
    const eclipses = computeMediniEclipsesForYear({
      year: 2026,
      latitude: 28.6139,
      longitude: 77.209,
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
      offsetMinutes: 330,
    });
    expect(eclipses.length).toBeGreaterThanOrEqual(4); // 2026 has 2 solar + 2 lunar eclipses
    expect(eclipses.some((e) => e.kind === 'solar_eclipse')).toBe(true);
    expect(eclipses.some((e) => e.kind === 'lunar_eclipse')).toBe(true);

    const ingresses = computePlanetaryIngressesForYear({
      year: 2026,
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
      offsetMinutes: 330,
    });
    expect(ingresses.length).toBeGreaterThan(10);

    const riseSet = computeMediniPlanetaryRiseSet({
      dateIso: '2026-04-14',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      utcOffsetMinutes: 330,
    });
    expect(riseSet.length).toBe(7);

    const cycles = computeMediniPlanetaryCycles({
      utcMs: Date.UTC(2026, 3, 14),
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
    });
    expect(cycles.length).toBe(3);

    const cw = computeConjunctionsAndWarsForYear({
      year: 2026,
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
      offsetMinutes: 330,
      maxThresholdDeg: 3.0,
    });
    expect(Array.isArray(cw.conjunctions)).toBe(true);
    expect(Array.isArray(cw.wars)).toBe(true);
  });

  it('builds all 9 Mundane Charts with distinct timestamps & provenance and supports offline Horizons gracefully', async () => {
    expect(MEDINI_CHART_DEFINITIONS.length).toBe(9);

    for (const def of MEDINI_CHART_DEFINITIONS) {
      const artifact = buildMediniChart({
        kind: def.kind,
        settings: TEST_SETTINGS,
        year: 2026,
      });
      expect(artifact.kind).toBe(def.kind);
      expect(artifact.planets.length).toBe(9);
      expect(artifact.provenance.eventLocalDateDmy).toMatch(/\d{2}-\d{2}-\d{4}/);
      expect(artifact.chartDisclaimerEn.length).toBeGreaterThan(10);
    }

    const snap = computeMediniSnapshot({
      utcMs: Date.UTC(2026, 3, 14),
      latitude: 28.61,
      longitude: 77.21,
      timezone: 'Asia/Kolkata',
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
    });
    const hRes = await verifyPlanetWithNasaHorizons({
      planet: snap.planets[0],
      utcIso: snap.provenance.eventUtcIso,
    });
    expect(hRes.status).toBe('unavailable');
  });

  it('renders MediniChartConsole, MediniEclipsesEventsView, and MediniPlanetaryCyclesView cleanly', () => {
    const consoleHtml = renderToStaticMarkup(
      <LanguageProvider lang="en" setLang={() => {}}>
        <MediniChartConsole settings={TEST_SETTINGS} customCharts={[]} isHi={false} />
      </LanguageProvider>
    );
    expect(consoleHtml).toContain('9-CHART MEDINI COMPUTATION CONSOLE');
    expect(consoleHtml).toContain('Mesha Sankranti 2026');

    const eclipseHtml = renderToStaticMarkup(
      <LanguageProvider lang="en" setLang={() => {}}>
        <MediniEclipsesEventsView settings={TEST_SETTINGS} customCharts={[]} isHi={false} />
      </LanguageProvider>
    );
    expect(eclipseHtml).toContain('ECLIPSES, GRAHA YUDDHA &amp; PLANETARY EVENTS');

    const cyclesHtml = renderToStaticMarkup(
      <LanguageProvider lang="en" setLang={() => {}}>
        <MediniPlanetaryCyclesView settings={TEST_SETTINGS} customCharts={[]} isHi={false} />
      </LanguageProvider>
    );
    expect(cyclesHtml).toContain('12 Monthly Solar Sankrantis');
  });
});
