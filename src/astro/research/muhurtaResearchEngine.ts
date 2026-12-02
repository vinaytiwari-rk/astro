import { calculateChart } from '../calculator';
import { getLocalTodayIso } from '../time';
import { NAKSHATRAS, SIGNS } from '../constants';
import { findAuspiciousMuhurtas, computeMultiYearCalendar, type EclipseAlert, type MuhurtaCandidate, type MuhurtaPurpose } from '../muhurtaCalendar';
import { computeAnnualHinduCalendar, computeDailyChoghadiyaAndGowri, type ChoghadiyaSlot, type HinduCalendarEvent } from '../panchangExtra';
import type { ChartData, PanchangInfo } from '../types';
import { computeMonthlyPanchang, type MonthlyPanchangDay } from '../vedicUtilities';

export interface MuhurtaResearchReport {
  targetDateIso: string;
  panchang: PanchangInfo;
  tarabalaName: string;
  tarabalaGood: boolean;
  chandrabalaHouse: number;
  chandrabalaGood: boolean;
  dayChoghadiya: ChoghadiyaSlot[];
  nightChoghadiya: ChoghadiyaSlot[];
  monthlyDays: MonthlyPanchangDay[];
  annualFestivals: HinduCalendarEvent[];
  upcomingEclipses: EclipseAlert[];
  purposeCandidates: MuhurtaCandidate[];
}

const TARA_LABELS = [
  { name: 'Janma (Caution)', good: false },
  { name: 'Sampat (Wealth & Gain)', good: true },
  { name: 'Vipat (Obstacle)', good: false },
  { name: 'Kshema (Prosperity)', good: true },
  { name: 'Pratyak (Friction)', good: false },
  { name: 'Sadhana (Achievement)', good: true },
  { name: 'Naidhana (Avoid)', good: false },
  { name: 'Mitra (Friendly)', good: true },
  { name: 'Parama Mitra (Supreme)', good: true },
];

export function buildMuhurtaResearchReport(
  natalChart: ChartData,
  targetDateIso?: string,
  purpose: MuhurtaPurpose = 'marriage'
): MuhurtaResearchReport {
  const iso =
    targetDateIso && /^\d{4}-\d{2}-\d{2}$/.test(targetDateIso)
      ? targetDateIso
      : getLocalTodayIso(natalChart.input.timezone);

  const [year, month] = iso.split('-').map(Number);

  const dayChart = calculateChart(
    { ...natalChart.input, date: iso, time: '08:00:00' },
    natalChart.settings
  );
  const panchang = dayChart.panchang;

  const natalMoon = natalChart.planets.find((p) => p.id === 'Moon') ?? natalChart.ascendant;
  const transitMoon = dayChart.planets.find((p) => p.id === 'Moon') ?? dayChart.ascendant;

  const taraOffset = ((transitMoon.nakshatraIndex - natalMoon.nakshatraIndex + 27) % 27) % 9;
  const taraMeta = TARA_LABELS[taraOffset] ?? TARA_LABELS[1];

  const chandrabalaHouse = ((transitMoon.signIndex - natalMoon.signIndex + 12) % 12) + 1;
  const chandrabalaGood = [1, 3, 6, 7, 10, 11].includes(chandrabalaHouse);

  const chogSuite = computeDailyChoghadiyaAndGowri(
    iso,
    natalChart.input.latitude,
    natalChart.input.longitude,
    dayChart.offsetMinutesUsed
  );

  const monthlyDays = computeMonthlyPanchang(year, month, natalChart.input, natalChart.settings);
  const annualFestivals = computeAnnualHinduCalendar(
    year,
    natalChart.settings.ayanamsa,
    dayChart.offsetMinutesUsed,
    natalChart.input.latitude,
    natalChart.input.longitude
  );

  const cal2Yr = computeMultiYearCalendar(natalChart, iso, 2);
  const purposeCandidates = findAuspiciousMuhurtas(natalChart, purpose, iso, 45);

  return {
    targetDateIso: iso,
    panchang,
    tarabalaName: `${taraMeta.name} (${NAKSHATRAS[transitMoon.nakshatraIndex].name})`,
    tarabalaGood: taraMeta.good,
    chandrabalaHouse,
    chandrabalaGood,
    dayChoghadiya: chogSuite.dayChoghadiya,
    nightChoghadiya: chogSuite.nightChoghadiya,
    monthlyDays,
    annualFestivals: annualFestivals.slice(0, 40),
    upcomingEclipses: cal2Yr.eclipses,
    purposeCandidates,
  };
}
