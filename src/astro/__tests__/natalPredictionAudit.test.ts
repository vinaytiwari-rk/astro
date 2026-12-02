import { afterEach, describe, expect, it, vi } from 'vitest';
import { calculateChart } from '../calculator';
import { DEFAULT_SETTINGS } from '../../data/cities';
import { generatePredictionReport } from '../predictions/engine';
import { computeGeneralPrediction } from '../predictions/generalPrediction';
import { getDaysPerYear } from '../dasha';
import { computeLifeDossierReport } from '../predictions/lifeDossierEngine';
import { computeLifeSnapshotDossierReport } from '../predictions/lifeSnapshotDossierEngine';
import { computeCombinedEventPredictions } from '../research/combinedEventPredictionEngine';
import { getNamaRashiFromName } from '../relationshipCalculatorsEngine';
import type { BirthInput } from '../types';

const BENCHMARK_NATIVE_A: BirthInput = {
  id: 'audit-bench-a',
  name: 'Benchmark Native A',
  gender: 'male',
  date: '1990-05-15',
  time: '10:30:00',
  city: 'New Delhi',
  country: 'India',
  latitude: 28.6139,
  longitude: 77.209,
  timezone: 'Asia/Kolkata',
};

const BENCHMARK_NATIVE_B: BirthInput = {
  id: 'audit-bench-b',
  name: 'Benchmark Native B',
  gender: 'female',
  date: '1995-11-22',
  time: '21:45:00',
  city: 'Mumbai',
  country: 'India',
  latitude: 19.076,
  longitude: 72.8777,
  timezone: 'Asia/Kolkata',
};

describe('Astrology Engine Mathematical Invariants & Natal Isolation Audit (Part G)', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('satisfies SAV=337, Vimshottari 120Y continuity, 0-360° bounds, and Varga consistency across reference charts', () => {
    for (const input of [BENCHMARK_NATIVE_A, BENCHMARK_NATIVE_B]) {
      const chart = calculateChart(input, DEFAULT_SETTINGS);

      // Ashtakavarga grand total must equal Parashara's canonical 337 bindus
      const savSum = chart.ashtakavarga.sarva.reduce((a, b) => a + b, 0);
      expect(savSum).toBe(337);

      // First 9 Vimshottari Mahadashas sum strictly to 120 years, plus contiguous 10th wraparound past age 100
      expect(chart.vimshottari.length).toBeGreaterThanOrEqual(9);
      const firstCycleSpanMs =
        chart.vimshottari[8].endMs - chart.vimshottari[0].startMs;
      const expected120YrMs = 120 * getDaysPerYear(chart.settings.dashaYearType) * 86_400_000;
      expect(Math.abs(firstCycleSpanMs - expected120YrMs)).toBeLessThan(1_000);
      for (let i = 1; i < chart.vimshottari.length; i += 1) {
        expect(Math.abs(chart.vimshottari[i].startMs - chart.vimshottari[i - 1].endMs)).toBeLessThanOrEqual(5);
      }

      // Planetary coordinates & Nakshatra bounds
      for (const body of chart.planets) {
        expect(body.longitude).toBeGreaterThanOrEqual(0);
        expect(body.longitude).toBeLessThan(360);
        expect(body.signIndex).toBe(Math.floor(body.longitude / 30) % 12);
        expect(body.pada).toBeGreaterThanOrEqual(1);
        expect(body.pada).toBeLessThanOrEqual(4);
        expect(body.houseNumber).toBeGreaterThanOrEqual(1);
        expect(body.houseNumber).toBeLessThanOrEqual(12);
      }

      // All core Divisional charts present (D1, D2, D3, D4, D7, D9, D10, D12, D24, D30, D60)
      for (const vid of ['D1', 'D2', 'D3', 'D4', 'D7', 'D9', 'D10', 'D12', 'D24', 'D30', 'D60'] as const) {
        expect(chart.divisionalCharts[vid]).toBeDefined();
        expect(chart.divisionalCharts[vid].placements.length).toBeGreaterThanOrEqual(9);
      }
    }
  });

  it('keeps core natal life prediction engines strictly deterministic and isolated from live Prashna / wall clock', () => {
    const chart = calculateChart(BENCHMARK_NATIVE_A, DEFAULT_SETTINGS);
    const fixedDate = '2026-08-15';

    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-02-01T04:10:00Z'));
    const pred1 = generatePredictionReport(chart, fixedDate);
    const general1 = computeGeneralPrediction(chart);
    const dossier1 = computeLifeDossierReport(chart);
    const snapshot1 = computeLifeSnapshotDossierReport(chart);
    const combined1 = computeCombinedEventPredictions(chart, fixedDate);

    // Jump system clock by >8 months & change hour (would shift a Prashna horary chart completely!)
    vi.setSystemTime(new Date('2026-10-19T19:45:00Z'));
    const pred2 = generatePredictionReport(chart, fixedDate);
    const general2 = computeGeneralPrediction(chart);
    const dossier2 = computeLifeDossierReport(chart);
    const snapshot2 = computeLifeSnapshotDossierReport(chart);
    const combined2 = computeCombinedEventPredictions(chart, fixedDate);

    expect(pred2.dashaForecast).toEqual(pred1.dashaForecast);
    expect(pred2.lifeDomains).toEqual(pred1.lifeDomains);
    expect(general2).toEqual(general1);
    expect(dossier2.chapters.length).toBe(dossier1.chapters.length);
    expect(dossier2.chapters[0].summaryQuoteEn).toBe(dossier1.chapters[0].summaryQuoteEn);
    expect(snapshot2.pillars.length).toBe(snapshot1.pillars.length);
    expect(snapshot2.pillars[0].attributes[0].valueEn).toBe(snapshot1.pillars[0].attributes[0].valueEn);
    expect(combined2).toEqual(combined1);
  });

  it('exposes explicit planet/house evidence trails and uncertainty notes in prediction outputs', () => {
    const chart = calculateChart(BENCHMARK_NATIVE_A, DEFAULT_SETTINGS);
    const general = computeGeneralPrediction(chart);
    const combined = computeCombinedEventPredictions(chart, '2026-08-15');

    for (const dom of general.domains) {
      expect(dom.houses.length).toBeGreaterThan(0);
      expect(dom.evidence.length).toBeGreaterThan(0);
      expect(dom.synthesisEn.length).toBeGreaterThan(10);
      expect(dom.synthesisHi.length).toBeGreaterThan(10);
    }

    for (const evt of combined.predictions) {
      expect(evt.explanation.responsiblePlanets.length).toBeGreaterThan(0);
      expect(evt.explanation.activeHouses.length).toBeGreaterThan(0);
      expect(evt.explanation.uncertaintyEn).toBeTruthy();
      expect(evt.explanation.uncertaintyHi).toBeTruthy();
    }
  });

  it('resolves Devanagari multi-codepoint syllables accurately in Nama Rashi lookup', () => {
    const chetan = getNamaRashiFromName('चेतन'); // चे -> Mesha (0)
    const chand = getNamaRashiFromName('चाँद');   // चा -> Meena (11)
    expect(chetan.rashiIndex).toBe(0);
    expect(chand.rashiIndex).toBe(11);
  });
});
