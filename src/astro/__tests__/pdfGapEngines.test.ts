import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import {
  computeArudhaVargaComparison,
  computeBnnFullProgression,
  computeCrossDivisionalMatrix,
  computeDashaTransitCorrelation,
  computeJaiminiExtended,
  computeParashariJaiminiConvergence,
  computeVimshottariTimelineSegments,
} from '../pdfGapEngines';
import { computeFutureTransitIngressesAndStations } from '../transitIngressCalendar';
import type { BirthInput } from '../types';

const SAMPLE_INPUT: BirthInput = {
  id: 'test-pdf-gap',
  name: 'Nitin Test',
  city: 'Bhopal',
  date: '2026-12-28',
  time: '10:49',
  latitude: 23.2599,
  longitude: 77.4126,
  timezone: 'Asia/Kolkata',
};

describe('PDF Gap Modules (pdfGapEngines & transitIngressCalendar)', () => {
  const chart = calculateChart(SAMPLE_INPUT);

  it('computes BNN age progression 0–84 (85 rows), 9-planet sequence & +1/+3/+9 nakshatra progression', () => {
    const bnn = computeBnnFullProgression(chart);
    expect(bnn.ageRows).toHaveLength(85);
    expect(bnn.ageRows[0].age).toBe(0);
    expect(bnn.ageRows[84].age).toBe(84);
    expect(bnn.planetarySequence).toHaveLength(9);
    expect(bnn.nakshatraProgression).toHaveLength(9);
    for (const row of bnn.nakshatraProgression) {
      expect(row.plus1Index).toBe((row.natalNakshatraIndex + 1) % 27);
      expect(row.plus3Index).toBe((row.natalNakshatraIndex + 3) % 27);
      expect(row.plus9Index).toBe((row.natalNakshatraIndex + 9) % 27);
    }
  });

  it('computes Padakrama Chara Dasha, Navamsha Dasha & 6 pairwise Jaimini Raja Yogas', () => {
    const ext = computeJaiminiExtended(chart, Date.parse('2026-12-28T06:00:00Z'));
    expect(ext.padakramaCharaDasha).toHaveLength(12);
    expect(ext.navamshaDasha).toHaveLength(12);
    expect(ext.rajaYogaMatrix.map((p) => p.pairKey)).toEqual([
      'AK–AmK', 'AK–PK', 'AK–DK', 'AmK–PK', 'AmK–DK', 'PK–DK',
    ]);
  });

  it('computes Arudha D1/D9/D10 vs Bhava comparison with exception audit', () => {
    const rows = computeArudhaVargaComparison(chart);
    expect(rows).toHaveLength(12);
    expect(rows[0].label).toBe('AL');
    expect(rows[11].label).toBe('UL');
    for (const r of rows) {
      expect(r.d1PadaSignIndex).toBeGreaterThanOrEqual(0);
      expect(r.d1PadaSignIndex).toBeLessThan(12);
      expect(r.d9PadaSignIndex).toBeGreaterThanOrEqual(0);
      expect(r.d10PadaSignIndex).toBeGreaterThanOrEqual(0);
    }
  });

  it('computes Cross-Divisional Matrix (D1–D60) for Ascendant + 9 planets', () => {
    const mat = computeCrossDivisionalMatrix(chart);
    expect(mat.vargaIds).toContain('D1');
    expect(mat.vargaIds).toContain('D9');
    expect(mat.vargaIds).toContain('D10');
    expect(mat.vargaIds).toContain('D60');
    expect(mat.rows).toHaveLength(10);
  });

  it('computes Dasha vs Transit correlation, Antardasha relations & 120-yr timeline', () => {
    const nowMs = Date.parse('2027-06-15T12:00:00Z');
    const corr = computeDashaTransitCorrelation(chart, nowMs, chart.planets);
    expect(corr.activeMd).toBeTruthy();
    expect(corr.antardashaRelations.length).toBeGreaterThan(0);

    const segs = computeVimshottariTimelineSegments(chart, nowMs);
    expect(segs.length).toBeGreaterThanOrEqual(9);
    const totalW = segs.reduce((s, x) => s + x.widthPct, 0);
    expect(totalW).toBeCloseTo(100, 1);
  });

  it('computes Parashari vs Jaimini convergence rows', () => {
    const conv = computeParashariJaiminiConvergence(chart);
    expect(conv).toHaveLength(6);
  });

  it('computes real ephemeris future transit ingresses & retrograde/direct stations for 2027', () => {
    const events = computeFutureTransitIngressesAndStations(chart, 2027);
    expect(events.length).toBeGreaterThan(15);
    expect(events.some((e) => e.eventType === 'ingress')).toBe(true);
    expect(events.some((e) => e.eventType === 'retrograde_station' || e.eventType === 'direct_station')).toBe(true);
  });
});
