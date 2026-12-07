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

  it('matches known BaZi reference chart (2000-01-01 12:00 UTC+0) and solar-term LiChun boundaries', () => {
    // Reference: 2000-01-01 12:00 UTC at 0°E -> 己卯 丙子 戊午 戊午
    const ref2000 = calculateChart(
      {
        id: 'bazi-ref-2000',
        name: 'Ref 2000',
        gender: 'male',
        date: '2000-01-01',
        time: '12:00:00',
        city: 'Greenwich',
        country: 'UK',
        latitude: 51.48,
        longitude: 0,
        timezone: 'UTC',
        utcOffsetMinutes: 0,
      },
      SETTINGS,
    );
    const bazi2000 = computeBaZiChart(ref2000);
    const pillars2000 = bazi2000.pillars.map((p) => `${p.stemZh}${p.branchZh}`).join(' ');
    expect(pillars2000).toBe('己卯 丙子 戊午 戊午');
    expect(bazi2000.luckPillars.length).toBe(8);
    expect(bazi2000.pillars[0].hiddenStems.length).toBeGreaterThan(0);

    // 2024-02-04: LiChun occurs around 08:27 UTC (16:27 CST) -> before is Gui-Mao (癸卯), after is Jia-Chen (甲辰)
    const beforeLiChun = calculateChart(
      { ...SAMPLE_INPUT, date: '2024-02-04', time: '06:00:00', longitude: 120, timezone: 'UTC', utcOffsetMinutes: 480 },
      SETTINGS,
    );
    const afterLiChun = calculateChart(
      { ...SAMPLE_INPUT, date: '2024-02-04', time: '18:00:00', longitude: 120, timezone: 'UTC', utcOffsetMinutes: 480 },
      SETTINGS,
    );
    expect(computeBaZiChart(beforeLiChun).pillars[0].stemZh + computeBaZiChart(beforeLiChun).pillars[0].branchZh).toBe('癸卯');
    expect(computeBaZiChart(afterLiChun).pillars[0].stemZh + computeBaZiChart(afterLiChun).pillars[0].branchZh).toBe('甲辰');
  });

  it('computes Zi Wei Dou Shu with lunar calendar, NaYin bureau, and all 14 Major Stars', () => {
    const ziwei = computeZiWeiDouShu(chart);
    expect(ziwei.palaces.length).toBe(12);
    expect(ziwei.lunarMonth).toBeGreaterThanOrEqual(1);
    expect(ziwei.lunarMonth).toBeLessThanOrEqual(12);
    expect(ziwei.lunarDay).toBeGreaterThanOrEqual(1);
    expect(ziwei.lunarDay).toBeLessThanOrEqual(30);
    const totalMajorStars = ziwei.palaces.reduce((sum, p) => sum + p.majorStars.length, 0);
    expect(totalMajorStars).toBe(14);
  });

  it('computes exact King Wen 64-hexagram I Ching lookup, Flying Star, and Ashtamangala Prashna', () => {
    // 111/111 -> #1 Qian; 000/000 -> #2 Kun; Earth(000) over Heaven(111) -> #11 Tai; Water(010) over Fire(101) -> #63 Ji Ji
    expect(computeIChingHexagram([7, 7, 7, 7, 7, 7]).hexagramNumber).toBe(1);
    expect(computeIChingHexagram([8, 8, 8, 8, 8, 8]).hexagramNumber).toBe(2);
    expect(computeIChingHexagram([7, 7, 7, 8, 8, 8]).hexagramNumber).toBe(11);
    expect(computeIChingHexagram([7, 8, 7, 8, 7, 8]).hexagramNumber).toBe(63);

    const changing = computeIChingHexagram([7, 8, 9, 6, 7, 8]);
    expect(changing.changingLines).toEqual([3, 4]);
    expect(changing.transformedHexagramNumber).not.toBeNull();

    const prashna = computeAshtamangalaPrashna([5, 8, 4]);
    expect(prashna.arudhaSignIndex).toBe(4); // (17 - 1) % 12 = 4 (Leo)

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
