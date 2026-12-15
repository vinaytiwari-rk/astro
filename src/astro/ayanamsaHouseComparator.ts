import { calculateChart } from './calculator';
import { SIGNS } from './constants';
import type { AyanamsaId, BirthInput, CalcSettings, HouseSystem, NineGrahaId } from './types';

export interface AyanamsaCompareRow {
  ayanamsa: AyanamsaId;
  label: string;
  ayanamsaDeg: string;
  lagnaSign: string;
  d9Lagna: string;
  d10Lagna: string;
  moonSign: string;
  moonSubLord: string;
  diffsFromLahiri: string[];
}

export interface HouseSystemShiftRow {
  planet: NineGrahaId;
  wholeSignHouse: number;
  equalHouse: number;
  sripatiHouse: number;
  shifted: boolean;
}

export interface AyanamsaHouseComparisonReport {
  ayanamsaRows: AyanamsaCompareRow[];
  houseShifts: HouseSystemShiftRow[];
  summaryEn: string;
  summaryHi: string;
}

const AYANAMSA_LIST: Array<{ id: AyanamsaId; label: string }> = [
  { id: 'lahiri', label: 'Lahiri (Chitra Paksha)' },
  { id: 'true_chitra', label: 'True Chitra' },
  { id: 'kp', label: 'KP (Krishnamurti)' },
  { id: 'raman', label: 'B.V. Raman' },
  { id: 'yukteswar', label: 'Sri Yukteswar' },
];

const HOUSE_SYSTEMS: HouseSystem[] = ['whole_sign', 'equal', 'sripati'];

/**
 * Compares 5 major Ayanamsas and 3 House Systems side-by-side to flag any
 * D-1, D-9, D-10, Bhava, or KP Sub-Lord flips.
 */
export function computeAyanamsaHouseComparison(
  input: BirthInput,
  baseSettings: CalcSettings,
): AyanamsaHouseComparisonReport {
  const chartsByAyan = AYANAMSA_LIST.map((a) => ({
    ...a,
    chart: calculateChart(input, { ...baseSettings, ayanamsa: a.id }),
  }));

  const lahiri = chartsByAyan[0].chart;
  const lahiriD9 = lahiri.divisionalCharts.D9?.lagnaSignIndex ?? lahiri.ascendant.signIndex;
  const lahiriD10 = lahiri.divisionalCharts.D10?.lagnaSignIndex ?? lahiri.ascendant.signIndex;
  const lahiriMoon = lahiri.planets.find((p) => p.id === 'Moon')!;

  const ayanamsaRows: AyanamsaCompareRow[] = chartsByAyan.map(({ id, label, chart }) => {
    const d9 = chart.divisionalCharts.D9?.lagnaSignIndex ?? chart.ascendant.signIndex;
    const d10 = chart.divisionalCharts.D10?.lagnaSignIndex ?? chart.ascendant.signIndex;
    const moon = chart.planets.find((p) => p.id === 'Moon')!;
    const moonSub = moon.subLord;
    const diffs: string[] = [];

    if (id !== 'lahiri') {
      if (chart.ascendant.signIndex !== lahiri.ascendant.signIndex) diffs.push('D-1 Lagna');
      if (d9 !== lahiriD9) diffs.push('D-9 Lagna');
      if (d10 !== lahiriD10) diffs.push('D-10 Lagna');
      if (moon.signIndex !== lahiriMoon.signIndex) diffs.push('Moon Rashi');
      if (moonSub !== lahiriMoon.subLord) diffs.push('Moon KP Sub');
    }

    return {
      ayanamsa: id,
      label,
      ayanamsaDeg: chart.ayanamsaDms,
      lagnaSign: SIGNS[chart.ascendant.signIndex].name,
      d9Lagna: SIGNS[d9].name,
      d10Lagna: SIGNS[d10].name,
      moonSign: SIGNS[moon.signIndex].name,
      moonSubLord: moonSub,
      diffsFromLahiri: diffs,
    };
  });

  const chartsByHouse = HOUSE_SYSTEMS.map((hs) =>
    calculateChart(input, { ...baseSettings, houseSystem: hs }),
  );
  const planets: NineGrahaId[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  const houseShifts: HouseSystemShiftRow[] = planets.map((pl) => {
    const hW = chartsByHouse[0].planets.find((p) => p.id === pl)?.houseNumber ?? 1;
    const hE = chartsByHouse[1].planets.find((p) => p.id === pl)?.houseNumber ?? 1;
    const hS = chartsByHouse[2].planets.find((p) => p.id === pl)?.houseNumber ?? 1;
    return {
      planet: pl,
      wholeSignHouse: hW,
      equalHouse: hE,
      sripatiHouse: hS,
      shifted: !(hW === hE && hE === hS),
    };
  });

  const totalAyanFlips = ayanamsaRows.reduce((acc, r) => acc + r.diffsFromLahiri.length, 0);
  const totalHouseFlips = houseShifts.filter((s) => s.shifted).length;

  return {
    ayanamsaRows,
    houseShifts,
    summaryEn: `${totalAyanFlips} ayanamsa sensitivity shift(s) and ${totalHouseFlips} Bhava shift(s) across Whole Sign / Equal / Sripati.`,
    summaryHi: `विभिन्न अयनांश में ${totalAyanFlips} संवेदनशील बदलाव तथा भाव-चलित में ${totalHouseFlips} ग्रह भाव परिवर्तन पाए गए।`,
  };
}
