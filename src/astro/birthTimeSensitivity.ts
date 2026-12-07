import { calculateChart } from './calculator';
import { SIGNS } from './constants';
import type { CalcSettings, ChartData } from './types';
import { shiftBirthInputTime } from './workstationUtils';

export interface BirthTimeSensitivityReport {
  windowMinutes: number;
  isSensitive: boolean;
  severity: 'high' | 'moderate' | 'stable';
  lagnaChanges: boolean;
  navamshaChanges: boolean;
  dashaChanges: boolean;
  changesEn: string[];
  changesHi: string[];
}

/**
 * Evaluates whether a ±15 minute birth-time uncertainty shifts Lagna (D1),
 * Navamsha Lagna (D9), or active Vimshottari Mahadasha/Antardasha.
 */
export function computeBirthTimeSensitivity(
  chart: ChartData,
  settings: CalcSettings,
  windowMinutes: number = 15,
): BirthTimeSensitivityReport {
  const deltaSec = windowMinutes * 60;
  const earlierChart = calculateChart(shiftBirthInputTime(chart.input, -deltaSec), settings);
  const laterChart = calculateChart(shiftBirthInputTime(chart.input, deltaSec), settings);

  const baseLagna = chart.ascendant.signIndex;
  const baseD9 = chart.divisionalCharts.D9.lagnaSignIndex;

  const nowMs = Date.now();
  const activeDashaKey = (ch: ChartData) => {
    const md = ch.vimshottari.find((d) => nowMs >= d.startMs && nowMs <= d.endMs) ?? ch.vimshottari[0];
    const ad = md?.children?.find((d) => nowMs >= d.startMs && nowMs <= d.endMs) ?? md?.children?.[0];
    return `${md?.lord ?? ''}-${ad?.lord ?? ''}`;
  };

  const baseDasha = activeDashaKey(chart);
  const lagnaChanges =
    earlierChart.ascendant.signIndex !== baseLagna || laterChart.ascendant.signIndex !== baseLagna;
  const navamshaChanges =
    earlierChart.divisionalCharts.D9.lagnaSignIndex !== baseD9 ||
    laterChart.divisionalCharts.D9.lagnaSignIndex !== baseD9;
  const dashaChanges =
    activeDashaKey(earlierChart) !== baseDasha || activeDashaKey(laterChart) !== baseDasha;

  const changesEn: string[] = [];
  const changesHi: string[] = [];

  if (lagnaChanges) {
    changesEn.push(
      `D1 Lagna shifts within ±${windowMinutes}m (${SIGNS[earlierChart.ascendant.signIndex].name} / ${SIGNS[baseLagna].name} / ${SIGNS[laterChart.ascendant.signIndex].name})`,
    );
    changesHi.push(
      `±${windowMinutes} मिनट में D1 लग्न बदल रहा है (${SIGNS[earlierChart.ascendant.signIndex].name} / ${SIGNS[baseLagna].name} / ${SIGNS[laterChart.ascendant.signIndex].name})`,
    );
  }
  if (navamshaChanges) {
    changesEn.push(`D9 Navamsha Lagna shifts within ±${windowMinutes}m`);
    changesHi.push(`±${windowMinutes} मिनट में D9 नवांश लग्न बदल रहा है`);
  }
  if (dashaChanges) {
    changesEn.push(`Current Vimshottari Antardasha boundary lies within ±${windowMinutes}m`);
    changesHi.push(`±${windowMinutes} मिनट में वर्तमान विंशोत्तरी अंतरदशा बदल रही है`);
  }

  const isSensitive = lagnaChanges || navamshaChanges || dashaChanges;
  const severity: BirthTimeSensitivityReport['severity'] = lagnaChanges
    ? 'high'
    : navamshaChanges || dashaChanges
      ? 'moderate'
      : 'stable';

  return {
    windowMinutes,
    isSensitive,
    severity,
    lagnaChanges,
    navamshaChanges,
    dashaChanges,
    changesEn,
    changesHi,
  };
}
