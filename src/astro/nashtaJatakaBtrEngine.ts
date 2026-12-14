import { computeBtrSnapshot } from './btr';
import { calculateChart } from './calculator';
import { SIGNS } from './constants';
import { findActiveDashaPath } from './dasha';
import type { BirthInput, CalcSettings, ChartData, NineGrahaId } from './types';

export interface NashtaJatakaQuestionnaire {
  // Body & Habits
  bodyBuild: 'lean' | 'athletic' | 'medium' | 'broad';
  moleOrScarZone:
    | 'none'
    | 'head_face'
    | 'neck_throat'
    | 'arms_shoulders'
    | 'chest'
    | 'stomach'
    | 'back_waist'
    | 'legs_knees'
    | 'feet';
  hobbyFocus: 'music_art' | 'tech_reading' | 'sports_fitness' | 'spiritual_travel' | 'business_networking';
  sleepRoutine: 'early_bird' | 'night_owl' | 'balanced';

  // Parents, Siblings & Extended Family
  fatherDomain: 'govt_authority' | 'business_finance' | 'tech_engineering' | 'teaching_advisory' | 'unknown';
  motherSupport: 'strong_nurturing' | 'health_struggle' | 'working_independent';
  siblingsCount: 'only_child' | 'one_or_two' | 'three_plus';
  extendedFamilySupport: 'paternal_strong' | 'maternal_strong' | 'self_made';

  // Education & Profession
  educationStream: 'tech_science' | 'commerce_finance' | 'medical_bio' | 'arts_law_humanities';
  professionMode: 'job_service' | 'business_self' | 'govt_leadership' | 'creative_healing';
  careerStartYear?: number;

  // Marriage, Spouse & Children
  maritalStatus: 'married' | 'unmarried' | 'delayed_or_separated';
  marriageYear?: number;
  childrenCount: 'none' | 'one' | 'two_plus';

  // Assets, Travel & Major Incidents
  ownsProperty: 'yes_owned' | 'rented_or_delayed';
  foreignTravel: 'settled_or_frequent' | 'short_trips' | 'none';
  pilgrimage: 'frequent' | 'rare';
  majorIncident: 'none' | 'accident_surgery' | 'hospitalization' | 'litigation' | 'exam_success';
  incidentYear?: number;
}

export interface NashtaJatakaCandidate {
  time: string; // HH:MM:SS
  d1Lagna: string;
  d9Lagna: string;
  d10Lagna: string;
  confidencePct: number;
  matchedHighlightsEn: string[];
  matchedHighlightsHi: string[];
  pranapadaAligned: boolean;
  kundaAligned: boolean;
}

export interface NashtaJatakaResult {
  candidatesScanned: number;
  topCandidates: NashtaJatakaCandidate[];
}

const MOLE_ZONE_SIGNS: Record<NashtaJatakaQuestionnaire['moleOrScarZone'], number[]> = {
  none: [],
  head_face: [0, 4], // Aries, Leo
  neck_throat: [1], // Taurus
  arms_shoulders: [2, 10], // Gemini, Aquarius
  chest: [3], // Cancer
  stomach: [4, 5], // Leo, Virgo
  back_waist: [6, 7], // Libra, Scorpio
  legs_knees: [8, 9], // Sagittarius, Capricorn
  feet: [11], // Pisces
};

function lordOfHouse(chart: ChartData, house: number): NineGrahaId {
  return SIGNS[(chart.ascendant.signIndex + house - 1) % 12].lord;
}

function scoreChartAgainstQuestionnaire(
  chart: ChartData,
  q: NashtaJatakaQuestionnaire,
): { score: number; reasonsEn: string[]; reasonsHi: string[] } {
  let score = 45;
  const reasonsEn: string[] = [];
  const reasonsHi: string[] = [];

  const ascIdx = chart.ascendant.signIndex;
  const ascEl = SIGNS[ascIdx].element;
  const l1 = lordOfHouse(chart, 1);
  const l3 = lordOfHouse(chart, 3);
  const l4 = lordOfHouse(chart, 4);
  const l5 = lordOfHouse(chart, 5);
  const l6 = lordOfHouse(chart, 6);
  const l7 = lordOfHouse(chart, 7);
  const l8 = lordOfHouse(chart, 8);
  const l9 = lordOfHouse(chart, 9);
  const l10 = lordOfHouse(chart, 10);
  const l12 = lordOfHouse(chart, 12);

  const byId = new Map(chart.planets.map((p) => [p.id, p]));
  const hasInHouse = (h: number, ids: NineGrahaId[]) =>
    chart.planets.some((p) => p.rasiHouseNumber === h && ids.includes(p.id as NineGrahaId));

  // 1. Body Build & Kala Purusha Mole/Scar
  if (q.bodyBuild === 'athletic' && (ascEl === 'Fire' || hasInHouse(1, ['Mars', 'Sun']))) {
    score += 7;
    reasonsEn.push(`${chart.ascendant.signName} Lagna matches athletic build`);
    reasonsHi.push(`${chart.ascendant.signName} लग्न गठीले शरीर से मेल खाता है`);
  } else if (q.bodyBuild === 'broad' && (ascEl === 'Water' || ascEl === 'Earth' || hasInHouse(1, ['Jupiter', 'Moon']))) {
    score += 7;
  } else if (q.bodyBuild === 'lean' && (ascEl === 'Air' || hasInHouse(1, ['Saturn', 'Mercury']))) {
    score += 7;
  }

  if (q.moleOrScarZone !== 'none') {
    const targetSigns = MOLE_ZONE_SIGNS[q.moleOrScarZone];
    const mars = byId.get('Mars');
    const rahu = byId.get('Rahu');
    if (targetSigns.includes(ascIdx) || (mars && targetSigns.includes(mars.signIndex)) || (rahu && targetSigns.includes(rahu.signIndex))) {
      score += 8;
      reasonsEn.push('Body sign/mole zone matches Lagna/Mars/Rahu');
      reasonsHi.push('शारीरिक तिल/चिह्न स्थान लग्न-मंगल-राहु से पुष्ट');
    }
  }

  // 2. Hobbies & Sleep Routine
  if (q.hobbyFocus === 'music_art' && (hasInHouse(3, ['Venus', 'Moon']) || hasInHouse(5, ['Venus', 'Moon']) || ['Venus', 'Moon'].includes(l5))) {
    score += 7;
    reasonsEn.push('H3/H5 Venus-Moon matches artistic hobbies');
    reasonsHi.push('तृतीय/पंचम शुक्र-चंद्र कलात्मक रुचि से मेल खाते हैं');
  } else if (q.hobbyFocus === 'tech_reading' && (hasInHouse(3, ['Mercury', 'Rahu']) || hasInHouse(5, ['Mercury', 'Jupiter']) || ['Mercury', 'Rahu'].includes(l5))) {
    score += 7;
  } else if (q.hobbyFocus === 'sports_fitness' && (hasInHouse(3, ['Mars', 'Sun']) || ['Mars', 'Sun'].includes(l3))) {
    score += 7;
  } else if (q.hobbyFocus === 'spiritual_travel' && (hasInHouse(9, ['Jupiter', 'Ketu']) || hasInHouse(12, ['Jupiter', 'Ketu']))) {
    score += 7;
  } else if (q.hobbyFocus === 'business_networking' && (hasInHouse(11, ['Mercury', 'Venus', 'Rahu']) || hasInHouse(7, ['Mercury']))) {
    score += 7;
  }

  const sunHouse = byId.get('Sun')?.rasiHouseNumber ?? 1;
  if (q.sleepRoutine === 'early_bird' && [1, 9, 10, 11].includes(sunHouse)) score += 4;
  if (q.sleepRoutine === 'night_owl' && [4, 7, 8, 12].includes(sunHouse)) score += 4;

  // 3. Father, Mother, Siblings, Extended Family
  const l9Body = byId.get(l9);
  if (q.fatherDomain === 'govt_authority' && (hasInHouse(9, ['Sun', 'Mars']) || ['Sun', 'Jupiter'].includes(l9))) score += 6;
  else if (q.fatherDomain === 'business_finance' && (hasInHouse(9, ['Mercury', 'Venus']) || ['Mercury', 'Venus'].includes(l9))) score += 6;
  else if (q.fatherDomain === 'tech_engineering' && (hasInHouse(9, ['Mars', 'Saturn', 'Rahu']) || ['Mars', 'Saturn'].includes(l9))) score += 6;
  else if (q.fatherDomain === 'teaching_advisory' && (hasInHouse(9, ['Jupiter', 'Mercury']) || l9 === 'Jupiter')) score += 6;

  const l4Body = byId.get(l4);
  if (q.motherSupport === 'strong_nurturing' && l4Body && [1, 4, 5, 9, 10, 11].includes(l4Body.rasiHouseNumber)) score += 6;
  else if (q.motherSupport === 'health_struggle' && l4Body && [6, 8, 12].includes(l4Body.rasiHouseNumber)) score += 6;

  const h3Count = chart.planets.filter((p) => p.rasiHouseNumber === 3 || p.rasiHouseNumber === 11).length;
  if (q.siblingsCount === 'only_child' && h3Count === 0) score += 5;
  else if (q.siblingsCount === 'three_plus' && h3Count >= 2) score += 5;
  else if (q.siblingsCount === 'one_or_two' && h3Count === 1) score += 4;

  if (q.extendedFamilySupport === 'maternal_strong' && hasInHouse(6, ['Jupiter', 'Venus', 'Mercury'])) score += 4;
  if (q.extendedFamilySupport === 'paternal_strong' && l9Body && [1, 2, 9, 11].includes(l9Body.rasiHouseNumber)) score += 4;

  // 4. Education & Profession + Career Year Dasha
  const d10AscSign = chart.divisionalCharts.D10.lagnaSignIndex;
  if (q.educationStream === 'tech_science' && (hasInHouse(5, ['Mars', 'Mercury', 'Rahu']) || hasInHouse(4, ['Mars', 'Saturn']))) score += 6;
  else if (q.educationStream === 'commerce_finance' && (hasInHouse(5, ['Mercury', 'Jupiter']) || hasInHouse(2, ['Jupiter', 'Venus']))) score += 6;
  else if (q.educationStream === 'medical_bio' && (hasInHouse(5, ['Sun', 'Mars', 'Ketu']) || hasInHouse(6, ['Sun', 'Moon']))) score += 6;
  else if (q.educationStream === 'arts_law_humanities' && (hasInHouse(5, ['Venus', 'Moon', 'Jupiter']) || hasInHouse(9, ['Jupiter']))) score += 6;

  const l10Body = byId.get(l10);
  if (q.professionMode === 'business_self' && (hasInHouse(7, ['Mercury', 'Rahu', 'Venus']) || l10Body?.rasiHouseNumber === 7 || [2, 6, 10].includes(d10AscSign))) score += 6;
  else if (q.professionMode === 'job_service' && (hasInHouse(6, ['Saturn', 'Mercury']) || l10Body?.rasiHouseNumber === 6)) score += 6;
  else if (q.professionMode === 'govt_leadership' && (hasInHouse(10, ['Sun', 'Jupiter', 'Mars']) || l10 === 'Sun')) score += 6;
  else if (q.professionMode === 'creative_healing' && (hasInHouse(10, ['Venus', 'Moon', 'Ketu']) || hasInHouse(12, ['Venus', 'Ketu']))) score += 6;

  if (q.careerStartYear && q.careerStartYear > 1950) {
    const tMs = Date.UTC(q.careerStartYear, 6, 1, 12, 0, 0);
    const path = findActiveDashaPath(chart.vimshottari, tMs);
    const activeLords = path.slice(0, 2).map((p) => p.lord);
    if (activeLords.includes(l10) || activeLords.includes(l1) || activeLords.includes(l6)) {
      score += 10;
      reasonsEn.push(`Career start ${q.careerStartYear} matches Dasha (${activeLords.join('→')})`);
      reasonsHi.push(`करियर आरंभ (${q.careerStartYear}) दशा (${activeLords.join('→')}) से पुष्ट`);
    }
  }

  // 5. Marriage, Children & Marriage Year Dasha
  const l7Body = byId.get(l7);
  if (q.maritalStatus === 'delayed_or_separated' && (hasInHouse(7, ['Saturn', 'Rahu', 'Ketu']) || (l7Body && [6, 8, 12].includes(l7Body.rasiHouseNumber)))) {
    score += 7;
  } else if (q.maritalStatus === 'married' && l7Body && [1, 2, 4, 5, 7, 9, 11].includes(l7Body.rasiHouseNumber)) {
    score += 6;
  }

  if (q.marriageYear && q.marriageYear > 1950) {
    const tMs = Date.UTC(q.marriageYear, 6, 1, 12, 0, 0);
    const path = findActiveDashaPath(chart.vimshottari, tMs);
    const activeLords = path.slice(0, 2).map((p) => p.lord);
    if (activeLords.includes(l7) || activeLords.includes('Venus') || activeLords.includes('Jupiter')) {
      score += 10;
      reasonsEn.push(`Marriage ${q.marriageYear} matches D-9/7th Dasha (${activeLords.join('→')})`);
      reasonsHi.push(`विवाह (${q.marriageYear}) D-9/सप्तमेश दशा (${activeLords.join('→')}) से पुष्ट`);
    }
  }

  const l5Body = byId.get(l5);
  if (q.childrenCount === 'two_plus' && l5Body && [1, 2, 5, 9, 11].includes(l5Body.rasiHouseNumber)) score += 4;
  if (q.childrenCount === 'none' && l5Body && [6, 8, 12].includes(l5Body.rasiHouseNumber)) score += 4;

  // 6. Assets, Foreign Travel, Pilgrimage, Major Incidents
  if (q.ownsProperty === 'yes_owned' && l4Body && [1, 2, 4, 9, 11].includes(l4Body.rasiHouseNumber)) score += 5;
  if (q.ownsProperty === 'rented_or_delayed' && l4Body && [6, 8, 12].includes(l4Body.rasiHouseNumber)) score += 5;

  const l12Body = byId.get(l12);
  if (q.foreignTravel === 'settled_or_frequent' && (hasInHouse(12, ['Rahu', 'Moon', 'Venus']) || (l12Body && [4, 7, 9, 10, 12].includes(l12Body.rasiHouseNumber)))) {
    score += 6;
  }
  if (q.pilgrimage === 'frequent' && (hasInHouse(9, ['Jupiter', 'Ketu', 'Moon']) || hasInHouse(12, ['Jupiter', 'Ketu']))) score += 5;

  if (q.majorIncident !== 'none' && q.incidentYear && q.incidentYear > 1950) {
    const tMs = Date.UTC(q.incidentYear, 6, 1, 12, 0, 0);
    const path = findActiveDashaPath(chart.vimshottari, tMs);
    const activeLords = path.slice(0, 2).map((p) => p.lord);
    if (
      (q.majorIncident === 'accident_surgery' && (activeLords.includes(l8) || activeLords.includes('Mars') || activeLords.includes('Rahu'))) ||
      (q.majorIncident === 'hospitalization' && (activeLords.includes(l12) || activeLords.includes(l6))) ||
      (q.majorIncident === 'litigation' && (activeLords.includes(l6) || activeLords.includes('Saturn'))) ||
      (q.majorIncident === 'exam_success' && (activeLords.includes(l5) || activeLords.includes(l10) || activeLords.includes(l6)))
    ) {
      score += 10;
      reasonsEn.push(`${q.majorIncident.replace('_', ' ')} (${q.incidentYear}) matches Dasha (${activeLords.join('→')})`);
      reasonsHi.push(`घटना (${q.incidentYear}) दशा (${activeLords.join('→')}) से पुष्ट`);
    }
  }

  return { score, reasonsEn, reasonsHi };
}

export function run24HourQuestionnaireBtr(
  baseInput: BirthInput,
  settings: CalcSettings,
  questionnaire: NashtaJatakaQuestionnaire,
): NashtaJatakaResult {
  const pad = (n: number) => String(n).padStart(2, '0');

  // Pass 1: Coarse 24-hour scan every 15 minutes (96 candidates)
  const coarse: Array<{ minOfDay: number; score: number }> = [];
  for (let min = 0; min < 1440; min += 15) {
    const hh = Math.floor(min / 60);
    const mm = min % 60;
    const timeStr = `${pad(hh)}:${pad(mm)}:00`;
    const chart = calculateChart({ ...baseInput, time: timeStr }, settings);
    const { score } = scoreChartAgainstQuestionnaire(chart, questionnaire);
    coarse.push({ minOfDay: min, score });
  }

  coarse.sort((a, b) => b.score - a.score);
  const topSeeds = coarse.slice(0, 3);

  // Pass 2: Fine-grained 2-minute refinement (±14m) around top 3 seeds with Pranapada & Kunda alignment
  const refinedMap = new Map<number, NashtaJatakaCandidate>();

  for (const seed of topSeeds) {
    for (let offset = -14; offset <= 14; offset += 2) {
      const min = (seed.minOfDay + offset + 1440) % 1440;
      if (refinedMap.has(min)) continue;

      const hh = Math.floor(min / 60);
      const mm = min % 60;
      const timeStr = `${pad(hh)}:${pad(mm)}:00`;
      const candInput = { ...baseInput, time: timeStr };
      const candChart = calculateChart(candInput, settings);
      const { score, reasonsEn, reasonsHi } = scoreChartAgainstQuestionnaire(candChart, questionnaire);
      const btrAlign = computeBtrSnapshot(candInput, settings, 0);

      let finalScore = score;
      if (btrAlign.pranapadaAligned) finalScore += 6;
      if (btrAlign.kundaAligned) finalScore += 6;

      refinedMap.set(min, {
        time: timeStr,
        d1Lagna: candChart.ascendant.signName,
        d9Lagna: SIGNS[candChart.divisionalCharts.D9.lagnaSignIndex].name,
        d10Lagna: SIGNS[candChart.divisionalCharts.D10.lagnaSignIndex].name,
        confidencePct: Math.min(98, Math.max(40, Math.round(finalScore))),
        matchedHighlightsEn: reasonsEn.slice(0, 4),
        matchedHighlightsHi: reasonsHi.slice(0, 4),
        pranapadaAligned: btrAlign.pranapadaAligned,
        kundaAligned: btrAlign.kundaAligned,
      });
    }
  }

  const sorted = Array.from(refinedMap.values()).sort((a, b) => b.confidencePct - a.confidencePct);

  // Keep distinct top 3 candidates (at least 10 mins apart or different D9)
  const topCandidates: NashtaJatakaCandidate[] = [];
  for (const cand of sorted) {
    if (!topCandidates.some((x) => x.d1Lagna === cand.d1Lagna && x.d9Lagna === cand.d9Lagna)) {
      topCandidates.push(cand);
    }
    if (topCandidates.length >= 3) break;
  }

  return {
    candidatesScanned: coarse.length + refinedMap.size,
    topCandidates,
  };
}
