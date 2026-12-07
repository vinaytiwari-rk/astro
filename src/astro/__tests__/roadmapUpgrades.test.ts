import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import { computeBirthTimeSensitivity } from '../birthTimeSensitivity';
import {
  computeAshtamangalaPrashna,
  computeBaZiChart,
  computeFengShuiFlyingStar,
  computeIChingHexagram,
  computeZiWeiDouShu,
} from '../easternAndPrashnaEngine';
import type { BirthInput, CalcSettings } from '../types';
import { exportProfilesToCsv, parseCsvBirthProfiles, parseJhdChart } from '../../utils/chartImporters';
import { computeTodayForYouSummary, generateAstroCalendarIcs } from '../../utils/dailyAlertsAndCache';

const SETTINGS: CalcSettings = {
  ayanamsa: 'lahiri',
  nodeMode: 'true',
  houseSystem: 'whole_sign',
  dashaYearType: 'tropical',
  karakaCount: 7,
  chartStyle: 'north',
  includeOuterPlanets: false,
  horaMode: 'parashara',
};

const SAMPLE_INPUT: BirthInput = {
  id: 'roadmap-test-native',
  name: 'Test Native',
  gender: 'male',
  date: '1995-05-15',
  time: '08:30:00',
  city: 'New Delhi',
  country: 'India',
  latitude: 28.6139,
  longitude: 77.209,
  timezone: 'Asia/Kolkata',
};

describe('Roadmap Upgrades Suite', () => {
  const chart = calculateChart(SAMPLE_INPUT, SETTINGS);

  it('computes Today for You summary and valid RFC 5545 .ics calendar export', () => {
    const today = computeTodayForYouSummary(chart);
    expect(today.dailyScore).toBeGreaterThanOrEqual(15);
    expect(today.dailyScore).toBeLessThanOrEqual(98);
    expect(today.chandraHouse).toBeGreaterThanOrEqual(1);
    expect(today.chandraHouse).toBeLessThanOrEqual(12);
    expect(today.activeMahadasha).toBeTruthy();

    const ics = generateAstroCalendarIcs(chart, 7);
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('Rahu Kalam');
    expect(ics).toContain('END:VCALENDAR');
  });

  it('evaluates birth-time sensitivity across ±15 minutes', () => {
    const report = computeBirthTimeSensitivity(chart, SETTINGS, 15);
    expect(report.windowMinutes).toBe(15);
    expect(['high', 'moderate', 'stable']).toContain(report.severity);
  });

  it('computes BaZi, Zi Wei Dou Shu, Ashtamangala Prashna, I Ching, and Flying Star', () => {
    const bazi = computeBaZiChart(chart);
    expect(bazi.pillars.length).toBe(4);
    expect(bazi.dayMaster).toContain(bazi.dayMasterElement);

    const ziwei = computeZiWeiDouShu(chart);
    expect(ziwei.palaces.length).toBe(12);
    expect(ziwei.palaces.some((p) => p.isLife)).toBe(true);

    const prashna = computeAshtamangalaPrashna([5, 8, 4]);
    expect(prashna.arudhaSignIndex).toBeGreaterThanOrEqual(0);
    expect(prashna.arudhaSignIndex).toBeLessThan(12);

    const iching = computeIChingHexagram([7, 8, 9, 6, 7, 8]);
    expect(iching.changingLines).toEqual([3, 4]);
    expect(iching.hexagramNumber).toBeGreaterThan(0);

    const fs = computeFengShuiFlyingStar('N', 9, 2026);
    expect(fs.grid.length).toBe(9);
  });

  it('parses JHora .jhd files and round-trips CSV bulk profiles', () => {
    const jhdSample = ['5', '15', '1995', '8.30', '-5.30', '-77.12', '28.36'].join('\n');
    const parsedJhd = parseJhdChart(jhdSample, 'Sample.jhd');
    expect(parsedJhd).not.toBeNull();
    expect(parsedJhd?.date).toBe('1995-05-15');
    expect(parsedJhd?.time).toBe('08:30:00');
    expect(parsedJhd?.utcOffsetMinutes).toBe(330);

    const csv = exportProfilesToCsv([SAMPLE_INPUT]);
    const { profiles, skipped } = parseCsvBirthProfiles(csv);
    expect(skipped).toBe(0);
    expect(profiles.length).toBe(1);
    expect(profiles[0].name).toBe('Test Native');
  });
});
