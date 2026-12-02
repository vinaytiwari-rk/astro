import { SIGNS } from '../constants';
import { findActiveDashaPath } from '../dasha';
import { computeAshtakoota } from '../matchmaking';
import type { ChartData, DignityLevel, MatchMakingResult } from '../types';
import { resolveIsoTargetMs } from './combinedEventPredictionEngine';
import { getHousesRuledByPlanet } from './planetaryRelationshipEngine';

export interface PartnerCrossPlanetRow {
  factorEn: string;
  factorHi: string;
  primaryValue: string;
  partnerValue: string;
  synergyVerdict: 'Strong Match' | 'Balanced' | 'Needs Attention';
}

export interface DashaSyncYearRow {
  year: number;
  primaryDasha: string;
  partnerDasha: string;
  jointHarmonyScore: number;
  windowLabelEn: string;
  windowLabelHi: string;
}

export interface MatchingResearchReport {
  ashtakoota: MatchMakingResult;
  primaryLagna: string;
  partnerLagna: string;
  primaryD9Lagna: string;
  partnerD9Lagna: string;
  crossComparisonRows: PartnerCrossPlanetRow[];
  dashaSyncYears: DashaSyncYearRow[];
  probableMarriageWindows: string[];
  progenyHarmonyNoteEn: string;
  progenyHarmonyNoteHi: string;
}

function scoreDignityNum(d: DignityLevel): number {
  switch (d) {
    case 'Exalted':
    case 'Moolatrikona':
    case 'Own Sign':
      return 3;
    case 'Great Friend':
    case 'Friend':
    case 'Neutral':
      return 2;
    default:
      return 1;
  }
}

function summarize7thAndKaraka(chart: ChartData) {
  const l7 = SIGNS[(chart.ascendant.signIndex + 6) % 12].lord;
  const b7 = chart.planets.find((p) => p.id === l7);
  const ven = chart.planets.find((p) => p.id === 'Venus');
  const jup = chart.planets.find((p) => p.id === 'Jupiter');
  const d9LagnaSign = chart.divisionalCharts.D9?.lagnaSignIndex ?? chart.ascendant.signIndex;
  const d9SevenLord = SIGNS[(d9LagnaSign + 6) % 12].lord;
  const d9B7 = chart.divisionalCharts.D9?.placements.find((p) => p.id === l7);
  const d9Ven = chart.divisionalCharts.D9?.placements.find((p) => p.id === 'Venus');
  const l5 = SIGNS[(chart.ascendant.signIndex + 4) % 12].lord;
  const b5 = chart.planets.find((p) => p.id === l5);
  return { l7, b7, ven, jup, d9LagnaSign, d9SevenLord, d9B7, d9Ven, l5, b5 };
}

export function buildMatchingResearchReport(
  primaryChart: ChartData,
  partnerChart: ChartData,
  startYear = new Date().getFullYear()
): MatchingResearchReport {
  const ashtakoota = computeAshtakoota(primaryChart, partnerChart);
  const p1 = summarize7thAndKaraka(primaryChart);
  const p2 = summarize7thAndKaraka(partnerChart);

  const makeVerdict = (d1?: DignityLevel, d2?: DignityLevel): PartnerCrossPlanetRow['synergyVerdict'] => {
    const sum = scoreDignityNum(d1 ?? 'Neutral') + scoreDignityNum(d2 ?? 'Neutral');
    if (sum >= 5) return 'Strong Match';
    if (sum >= 4) return 'Balanced';
    return 'Needs Attention';
  };

  const crossComparisonRows: PartnerCrossPlanetRow[] = [
    {
      factorEn: '7th House Lord & Placement',
      factorHi: 'सप्तमेश व स्थिति',
      primaryValue: `${p1.l7} in H${p1.b7?.rasiHouseNumber ?? '-'} (${p1.b7?.dignity ?? '-'})`,
      partnerValue: `${p2.l7} in H${p2.b7?.rasiHouseNumber ?? '-'} (${p2.b7?.dignity ?? '-'})`,
      synergyVerdict: makeVerdict(p1.b7?.dignity, p2.b7?.dignity),
    },
    {
      factorEn: 'Venus (Relationship Karaka)',
      factorHi: 'शुक्र (प्रेम एवं दांपत्य कारक)',
      primaryValue: `${p1.ven?.signName ?? '-'} H${p1.ven?.rasiHouseNumber ?? '-'} (${p1.ven?.dignity ?? '-'})`,
      partnerValue: `${p2.ven?.signName ?? '-'} H${p2.ven?.rasiHouseNumber ?? '-'} (${p2.ven?.dignity ?? '-'})`,
      synergyVerdict: makeVerdict(p1.ven?.dignity, p2.ven?.dignity),
    },
    {
      factorEn: 'Jupiter (Wisdom & Grace)',
      factorHi: 'गुरु (सद्भाव एवं संतुलन)',
      primaryValue: `${p1.jup?.signName ?? '-'} H${p1.jup?.rasiHouseNumber ?? '-'} (${p1.jup?.dignity ?? '-'})`,
      partnerValue: `${p2.jup?.signName ?? '-'} H${p2.jup?.rasiHouseNumber ?? '-'} (${p2.jup?.dignity ?? '-'})`,
      synergyVerdict: makeVerdict(p1.jup?.dignity, p2.jup?.dignity),
    },
    {
      factorEn: 'D9 Navamsha 7th Lord & Venus',
      factorHi: 'नवांश (D9) सप्तमेश एवं शुक्र',
      primaryValue: `${p1.d9B7?.signName ?? '-'} (${p1.d9B7?.dignity ?? '-'}) · Ven: ${p1.d9Ven?.dignity ?? '-'}`,
      partnerValue: `${p2.d9B7?.signName ?? '-'} (${p2.d9B7?.dignity ?? '-'}) · Ven: ${p2.d9Ven?.dignity ?? '-'}`,
      synergyVerdict: makeVerdict(p1.d9B7?.dignity, p2.d9B7?.dignity),
    },
    {
      factorEn: '5th House (Progeny & Family)',
      factorHi: 'पंचम भाव (संतान एवं परिवार)',
      primaryValue: `${p1.l5} in H${p1.b5?.rasiHouseNumber ?? '-'} (${p1.b5?.dignity ?? '-'})`,
      partnerValue: `${p2.l5} in H${p2.b5?.rasiHouseNumber ?? '-'} (${p2.b5?.dignity ?? '-'})`,
      synergyVerdict: makeVerdict(p1.b5?.dignity, p2.b5?.dignity),
    },
  ];

  // Multi-year Dasha Synchronization (6 years)
  const dashaSyncYears: DashaSyncYearRow[] = [];
  const probableMarriageWindows: string[] = [];

  for (let offset = 0; offset < 6; offset++) {
    const yr = startYear + offset;
    const ms1 = resolveIsoTargetMs(`${yr}-06-15`, primaryChart.offsetMinutesUsed);
    const ms2 = resolveIsoTargetMs(`${yr}-06-15`, partnerChart.offsetMinutesUsed);
    const dp1 = findActiveDashaPath(primaryChart.vimshottari, ms1);
    const dp2 = findActiveDashaPath(partnerChart.vimshottari, ms2);

    const md1 = dp1[0]?.lord as any;
    const ad1 = dp1[1]?.lord as any;
    const md2 = dp2[0]?.lord as any;
    const ad2 = dp2[1]?.lord as any;

    let syncScore = 52;
    const relHouses = new Set([1, 2, 5, 7, 9, 11]);
    const rules1 = [...getHousesRuledByPlanet(primaryChart.ascendant.signIndex, md1), ...getHousesRuledByPlanet(primaryChart.ascendant.signIndex, ad1)];
    const rules2 = [...getHousesRuledByPlanet(partnerChart.ascendant.signIndex, md2), ...getHousesRuledByPlanet(partnerChart.ascendant.signIndex, ad2)];

    if (rules1.some((h) => relHouses.has(h)) || ['Venus', 'Jupiter'].includes(md1) || ['Venus', 'Jupiter'].includes(ad1)) {
      syncScore += 18;
    }
    if (rules2.some((h) => relHouses.has(h)) || ['Venus', 'Jupiter'].includes(md2) || ['Venus', 'Jupiter'].includes(ad2)) {
      syncScore += 18;
    }
    if (md1 === ad2 || ad1 === md2) syncScore += 8;
    syncScore = Math.min(98, syncScore);

    if (syncScore >= 75) {
      probableMarriageWindows.push(String(yr));
    }

    dashaSyncYears.push({
      year: yr,
      primaryDasha: `${md1 || '-'}-${ad1 || '-'}`,
      partnerDasha: `${md2 || '-'}-${ad2 || '-'}`,
      jointHarmonyScore: syncScore,
      windowLabelEn:
        syncScore >= 75
          ? 'Peak Vivaha / Mutual Growth Window'
          : syncScore >= 62
            ? 'Supportive Joint Period'
            : 'Moderate / Needs Communication',
      windowLabelHi:
        syncScore >= 75
          ? 'विवाह एवं संयुक्त उन्नति का श्रेष्ठ काल'
          : syncScore >= 62
            ? 'सहयोगी पारिवारिक अवधि'
            : 'मध्यम काल (संवाद व धैर्य अपेक्षित)',
    });
  }

  const progenyGood =
    scoreDignityNum(p1.b5?.dignity ?? 'Neutral') + scoreDignityNum(p2.b5?.dignity ?? 'Neutral') >= 4 &&
    scoreDignityNum(p1.jup?.dignity ?? 'Neutral') + scoreDignityNum(p2.jup?.dignity ?? 'Neutral') >= 4;

  const progenyHarmonyNoteEn = progenyGood
    ? 'Balanced 5th-lord and Jupiter support across both charts promotes family continuity, warmth, and shared responsibility.'
    : 'Combined 5th-lord / Jupiter placements advise attentive timing coordination and protective Dasha periods for progeny planning.';
  const progenyHarmonyNoteHi = progenyGood
    ? 'दोनों कुंडलियों में पंचमेश एवं गुरु का संतुलन संतान सुख, पारिवारिक स्नेह और स्थिर वंश-वृद्धि का सूचक है।'
    : 'पंचमेश एवं गुरु की स्थिति के अनुसार संतान योजना हेतु शुभ दशा व गुरु-सपोर्ट का ध्यान रखना लाभकारी रहेगा।';

  return {
    ashtakoota,
    primaryLagna: primaryChart.ascendant.signName,
    partnerLagna: partnerChart.ascendant.signName,
    primaryD9Lagna: SIGNS[p1.d9LagnaSign].name,
    partnerD9Lagna: SIGNS[p2.d9LagnaSign].name,
    crossComparisonRows,
    dashaSyncYears,
    probableMarriageWindows,
    progenyHarmonyNoteEn,
    progenyHarmonyNoteHi,
  };
}
