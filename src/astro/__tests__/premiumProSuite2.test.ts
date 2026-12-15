import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../../data/cities';
import { computeAyanamsaHouseComparison } from '../ayanamsaHouseComparator';
import { computeAyurvedicPrakriti } from '../ayurvedicPrakritiEngine';
import { computeBhriguChakraReport } from '../bhriguChakraEngine';
import { calculateChart } from '../calculator';
import {
  buildBrandedCommercialReportHtml,
  exportDashasToIcs,
  exportToJhd,
  parseFromJhd,
} from '../commercialExportEngine';
import { computeGraphicEphemeris } from '../graphicEphemerisEngine';
import type { BirthInput } from '../types';
import { computeWesternHellenisticPro } from '../westernHellenisticPro';

const SAMPLE_INPUT: BirthInput = {
  id: 'pro2-test-1',
  name: 'Test Native',
  gender: 'male',
  date: '1989-07-30',
  time: '01:47:00',
  city: 'New Delhi',
  latitude: 28.6139,
  longitude: 77.209,
  timezone: 'Asia/Kolkata',
};

const PARTNER_INPUT: BirthInput = {
  id: 'pro2-test-2',
  name: 'Partner Native',
  gender: 'female',
  date: '1992-05-14',
  time: '08:20:00',
  city: 'Mumbai',
  latitude: 19.076,
  longitude: 72.8777,
  timezone: 'Asia/Kolkata',
};

describe('Premium Pro Suite 2 (Bhrigu, Graphic Ephemeris, Western/Hellenistic, Ayanamsa, Prakriti, Commercial)', () => {
  const chart = calculateChart(SAMPLE_INPUT, DEFAULT_SETTINGS);
  const partner = calculateChart(PARTNER_INPUT, DEFAULT_SETTINGS);

  it('computes Bhrigu Chakra (BCP) & Saral Paddhati (BSP) activations', () => {
    const rep = computeBhriguChakraReport(chart, '2026-12-15');
    expect(rep.currentAge).toBe(38);
    expect(rep.currentBcp.house).toBe(((38 - 1) % 12) + 1);
    expect(rep.upcomingBcp.length).toBe(6);
    expect(rep.bspTriggers.some((t) => t.id === 'bsp-sat-36')).toBe(true);
  });

  it('computes 90-degree Graphic Ephemeris series and transit hits', () => {
    const ephem = computeGraphicEphemeris(chart, '2026-01-01', 2, 90);
    expect(ephem.series.length).toBe(5);
    expect(ephem.series[0].points.length).toBeGreaterThan(20);
    expect(ephem.natalLines.length).toBeGreaterThanOrEqual(8);
  });

  it('computes Western Progressions, Solar Arc, Profections, Zodiacal Releasing, Firdaria & Composite', () => {
    const wh = computeWesternHellenisticPro(chart, partner, '2026-12-15');
    expect(wh.progressedBodies.length).toBe(8);
    expect(wh.profection.profectedHouse).toBeGreaterThanOrEqual(1);
    expect(wh.profection.profectedHouse).toBeLessThanOrEqual(12);
    expect(wh.zrFortune.length).toBe(12);
    expect(wh.firdaria.length).toBe(9);
    expect(wh.composite?.partnerName).toBe('Partner Native');
  });

  it('compares 5 Ayanamsas and 3 House Systems', () => {
    const cmp = computeAyanamsaHouseComparison(SAMPLE_INPUT, DEFAULT_SETTINGS);
    expect(cmp.ayanamsaRows.length).toBe(5);
    expect(cmp.houseShifts.length).toBe(9);
  });

  it('computes Ayurvedic Tridosha Prakriti summing to 100%', () => {
    const pk = computeAyurvedicPrakriti(chart, '2026-12-15');
    expect(pk.vataPct + pk.pittaPct + pk.kaphaPct).toBe(100);
    expect(pk.dinacharyaEn.length).toBeGreaterThan(0);
    expect(pk.dietHi.length).toBeGreaterThan(0);
  });

  it('round-trips JHora (.jhd), generates .ics calendar & branded commercial HTML', () => {
    const jhd = exportToJhd(SAMPLE_INPUT);
    const parsed = parseFromJhd(jhd);
    expect(parsed).not.toBeNull();
    expect(parsed?.date).toBe('1989-07-30');
    expect(parsed?.time).toBe('01:47:00');
    expect(parsed?.name).toBe('Test Native');

    const ics = exportDashasToIcs(chart, 36);
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('BEGIN:VEVENT');

    const html = buildBrandedCommercialReportHtml(chart, {
      clinicName: 'Test Jyotish Clinic',
      astrologerName: 'Acharya Demo',
      contactInfo: 'test@example.com',
      includeBhrigu: true,
      includePrakriti: true,
      includeWesternHellenistic: true,
      includePinda: true,
    });
    expect(html).toContain('Test Jyotish Clinic');
    expect(html).toContain('30-07-1989');
  });
});
