import { SIGNS } from './constants';
import { getDaysPerYear } from './dasha';
import type { ChartData, DivisionalChartId, NineGrahaId, SevenPlanetId } from './types';

export interface JaiminiRasiPeriod {
  signIndex: number;
  signName: string;
  years: number;
  startIso: string;
  endIso: string;
  startMs: number;
  endMs: number;
  note: string;
}

export interface MoolaDashaPeriod {
  lord: NineGrahaId;
  years: number;
  startIso: string;
  endIso: string;
  startMs: number;
  endMs: number;
  house: number;
}

export interface JaiminiTrinity {
  brahma: SevenPlanetId;
  rudra: SevenPlanetId;
  maheshwara: SevenPlanetId;
  explanationEn: string;
  explanationHi: string;
}

export interface VargaArgalaRow {
  varga: DivisionalChartId;
  house: number;
  primaryArgalaPlanets: string[];
  virodhargalaPlanets: string[];
  netStatus: 'Unobstructed Argala' | 'Obstructed' | 'Balanced';
}

export interface JaiminiProSuiteReport {
  trinity: JaiminiTrinity;
  moolaDasha: MoolaDashaPeriod[];
  sudasa: JaiminiRasiPeriod[];
  drigDasha: JaiminiRasiPeriod[];
  sthiraDasha: JaiminiRasiPeriod[];
  niryanaShoolaDasha: JaiminiRasiPeriod[];
  argalaMatrix: VargaArgalaRow[];
}

const MS_PER_DAY = 86_400_000;
const VIMSHOTTARI_YEARS: Record<NineGrahaId, number> = {
  Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17, Ketu: 7, Venus: 20,
};

function signModalityYears(signIndex: number): number {
  const mod = signIndex % 3;
  // Movable (0): 7 yrs, Fixed (1): 8 yrs, Dual (2): 9 yrs (Niryana Shoola / Sthira)
  return mod === 0 ? 7 : mod === 1 ? 8 : 9;
}

function buildFixedSignSequenceDasha(
  chart: ChartData,
  startSign: number,
  fixedYearsFn: (signIndex: number) => number,
  step: number = 1,
  label: string = '',
): JaiminiRasiPeriod[] {
  const birthMs = Date.parse(chart.utcIso);
  const daysPerYear = getDaysPerYear(chart.settings.dashaYearType);
  let cursorMs = birthMs;
  const out: JaiminiRasiPeriod[] = [];

  for (let i = 0; i < 12; i += 1) {
    const signIndex = ((startSign + i * step) % 12 + 12) % 12;
    const years = fixedYearsFn(signIndex);
    const endMs = cursorMs + years * daysPerYear * MS_PER_DAY;
    out.push({
      signIndex,
      signName: SIGNS[signIndex].name,
      years,
      startIso: new Date(cursorMs).toISOString().slice(0, 10),
      endIso: new Date(endMs).toISOString().slice(0, 10),
      startMs: cursorMs,
      endMs,
      note: `${label} (${SIGNS[signIndex].name}, ${years} yrs)`,
    });
    cursorMs = endMs;
  }

  return out;
}

function getSignStrengthScore(chart: ChartData, signIdx: number): number {
  const occ = chart.planets.filter((p) => p.signIndex === signIdx);
  const lordId = SIGNS[signIdx].lord;
  const lord = chart.planets.find((p) => p.id === lordId);
  let score = occ.length * 10;
  if (lord && ['Exalted', 'Own Sign', 'Moolatrikona'].includes(lord.dignity)) score += 8;
  return score;
}

export function computeJaiminiProSuite(chart: ChartData): JaiminiProSuiteReport {
  const ascSign = chart.ascendant.signIndex;
  const seventhSign = (ascSign + 6) % 12;

  // 1. Brahma, Rudra & Maheshwara
  const stronger1or7 = getSignStrengthScore(chart, ascSign) >= getSignStrengthScore(chart, seventhSign) ? ascSign : seventhSign;
  const brahmaCandidateIdx = (stronger1or7 + 5) % 12; // 6th from stronger
  const brahma = SIGNS[brahmaCandidateIdx].lord;

  const secondSign = (ascSign + 1) % 12;
  const eighthSign = (ascSign + 7) % 12;
  const stronger2or8 = getSignStrengthScore(chart, secondSign) >= getSignStrengthScore(chart, eighthSign) ? secondSign : eighthSign;
  const rudra = SIGNS[stronger2or8].lord;

  const ak = chart.planets.find((p) => p.charaKaraka === 'AK') ?? chart.planets[0];
  const eighthFromAk = (ak.signIndex + 7) % 12;
  const maheshwara = SIGNS[eighthFromAk].lord;

  const trinity: JaiminiTrinity = {
    brahma,
    rudra,
    maheshwara,
    explanationEn: `Brahma (${brahma}, creator/longevity), Rudra (${rudra}, crisis/transformation), and Maheshwara (${maheshwara}, 8th from AK ${ak.id} — spiritual liberation).`,
    explanationHi: `ब्रह्मा (${brahma}), रुद्र (${rudra}) तथा महेश्वर (${maheshwara}, आत्मकारक ${ak.id} से अष्टमेश — मोक्ष व परिवर्तन कारक)।`,
  };

  // 2. Moola Dasha (Kendra -> Panaphara -> Apoklima ordered by planet strength)
  const birthMs = Date.parse(chart.utcIso);
  const daysPerYear = getDaysPerYear(chart.settings.dashaYearType);
  const groupOrder = [
    [1, 4, 7, 10],
    [2, 5, 8, 11],
    [3, 6, 9, 12],
  ];
  const orderedPlanets: ChartData['planets'] = [];
  for (const grp of groupOrder) {
    const inGrp = chart.planets
      .filter((p) => grp.includes(p.rasiHouseNumber) && p.id in VIMSHOTTARI_YEARS)
      .sort((a, b) => b.degreeInSign - a.degreeInSign);
    orderedPlanets.push(...inGrp);
  }
  let moolaCursor = birthMs;
  const moolaDasha: MoolaDashaPeriod[] = orderedPlanets.map((p) => {
    const baseYrs = VIMSHOTTARI_YEARS[p.id as NineGrahaId] ?? 7;
    const endMs = moolaCursor + baseYrs * daysPerYear * MS_PER_DAY;
    const item: MoolaDashaPeriod = {
      lord: p.id as NineGrahaId,
      years: baseYrs,
      startIso: new Date(moolaCursor).toISOString().slice(0, 10),
      endIso: new Date(endMs).toISOString().slice(0, 10),
      startMs: moolaCursor,
      endMs,
      house: p.rasiHouseNumber,
    };
    moolaCursor = endMs;
    return item;
  });

  // 3. Sudasa (Sri Lagna / Moon sign wealth dasha), Drig Dasha (9th house), Sthira & Niryana Shoola
  const moonSign = chart.planets.find((p) => p.id === 'Moon')!.signIndex;
  const ninthSign = (ascSign + 8) % 12;
  const isOddAsc = ascSign % 2 === 0;

  const sudasa = buildFixedSignSequenceDasha(chart, moonSign, (s) => ((s + 3) % 10) + 2, isOddAsc ? 1 : -1, 'Sudasa');
  const drigDasha = buildFixedSignSequenceDasha(chart, ninthSign, (s) => ((s + 4) % 9) + 3, 1, 'Drig Dasha');
  const sthiraDasha = buildFixedSignSequenceDasha(chart, brahmaCandidateIdx, signModalityYears, 1, 'Sthira Dasha');
  const niryanaShoolaDasha = buildFixedSignSequenceDasha(chart, secondSign, signModalityYears, 1, 'Niryana Shoola');

  // 4. Jaimini Argala & Virodhargala Matrix across D1, D9, D10 (Houses 1, 7, 10)
  const vargas: DivisionalChartId[] = ['D1', 'D9', 'D10'];
  const houses = [1, 7, 10];
  const argalaMatrix: VargaArgalaRow[] = [];

  for (const v of vargas) {
    const vc = chart.divisionalCharts[v];
    for (const h of houses) {
      const argalaHouses = [((h + 1 - 1) % 12) + 1, ((h + 3 - 1) % 12) + 1, ((h + 10 - 1) % 12) + 1]; // 2nd, 4th, 11th
      const virodhaHouses = [((h + 11 - 1) % 12) + 1, ((h + 9 - 1) % 12) + 1, ((h + 2 - 1) % 12) + 1]; // 12th, 10th, 3rd
      const prim = vc.placements.filter((p) => argalaHouses.includes(p.houseFromVargaLagna)).map((p) => p.id);
      const vir = vc.placements.filter((p) => virodhaHouses.includes(p.houseFromVargaLagna)).map((p) => p.id);
      const netStatus: VargaArgalaRow['netStatus'] =
        prim.length > vir.length ? 'Unobstructed Argala' : vir.length > prim.length ? 'Obstructed' : 'Balanced';
      argalaMatrix.push({
        varga: v,
        house: h,
        primaryArgalaPlanets: prim,
        virodhargalaPlanets: vir,
        netStatus,
      });
    }
  }

  return {
    trinity,
    moolaDasha,
    sudasa,
    drigDasha,
    sthiraDasha,
    niryanaShoolaDasha,
    argalaMatrix,
  };
}
