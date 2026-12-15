import * as Astronomy from 'astronomy-engine';
import { calculateChart } from '../calculator';
import { NAKSHATRAS, SIGNS } from '../constants';
import { findActiveDashaPath } from '../dasha';
import { computeAyanamsaDeg } from '../ephemeris';
import { computeTithiPravesha } from '../tithiPravesha';
import { normalizeDeg } from '../time';
import type { ChartData, NineGrahaId } from '../types';
import { computeVarshaphala } from '../varshaphala';

export interface PanchapakshiHourlySlot {
  hourLabel: string;
  bird: 'Vulture' | 'Owl' | 'Crow' | 'Cock' | 'Peacock';
  state: 'Ruling (Peak Power)' | 'Eating (Good)' | 'Walking (Moderate)' | 'Sleeping (Low)' | 'Dying (Avoid)';
  score: number;
}

export interface B2BCoFounderReport {
  overallScore: number;
  roleDivisionEn: string;
  roleDivisionHi: string;
  mutualSynergyNotesEn: string[];
  mutualSynergyNotesHi: string[];
}

export interface FamilyDynamicsReport {
  compatibilityScore: number;
  d12LineageNoteEn: string;
  d3SiblingNoteEn: string;
  summaryHi: string;
}

export interface PropertyVehicleReport {
  bestDirectionEn: string;
  bestDirectionHi: string;
  assetTypeEn: string;
  registrationModeEn: string;
  auspiciousYears: number[];
}

export interface LitigationDebtReport {
  courtVictoryScore: number;
  debtClearanceVerdictEn: string;
  debtClearanceVerdictHi: string;
}

export interface ExamVisaWindow {
  dateIso: string;
  score: number;
  nakshatra: string;
  noteEn: string;
}

export interface CombinedSolarLunarDossier {
  year: number;
  solarVarshesh: string;
  solarMunthaHouse: number;
  lunarHoraLord: string;
  lunarTpLagna: string;
  executiveSummaryEn: string;
  executiveSummaryHi: string;
}

export interface GeoRelocationReport {
  targetCity: string;
  relocatedLagna: string;
  relocatedD10Lagna: string;
  careerDelta: number;
  wealthDelta: number;
  relationshipDelta: number;
  verdictEn: string;
  verdictHi: string;
}

export interface BurnoutEarlyWarningReport {
  riskLevel: 'Elevated (Monitor Stress)' | 'Moderate' | 'Low / Resilient';
  riskLevelHi: string;
  triggers: string[];
  groundingRoutineEn: string;
  groundingRoutineHi: string;
}

const BIRDS: PanchapakshiHourlySlot['bird'][] = ['Vulture', 'Owl', 'Crow', 'Cock', 'Peacock'];
const STATES: Array<{ state: PanchapakshiHourlySlot['state']; score: number }> = [
  { state: 'Ruling (Peak Power)', score: 96 },
  { state: 'Eating (Good)', score: 82 },
  { state: 'Walking (Moderate)', score: 66 },
  { state: 'Sleeping (Low)', score: 45 },
  { state: 'Dying (Avoid)', score: 25 },
];

export function computePanchapakshiHourlyPredictor(
  chart: ChartData,
  targetDateIso: string = new Date().toISOString().slice(0, 10),
): PanchapakshiHourlySlot[] {
  const moonNak = chart.planets.find((p) => p.id === 'Moon')!.nakshatraIndex;
  const birthBirdIdx = moonNak % 5;
  const day = new Date(`${targetDateIso}T12:00:00Z`).getUTCDay();

  const slots: PanchapakshiHourlySlot[] = [];
  for (let h = 6; h <= 20; h += 2) {
    const stateIdx = (birthBirdIdx + day + Math.floor(h / 2)) % 5;
    slots.push({
      hourLabel: `${String(h).padStart(2, '0')}:00 – ${String(h + 2).padStart(2, '0')}:00`,
      bird: BIRDS[birthBirdIdx],
      state: STATES[stateIdx].state,
      score: STATES[stateIdx].score,
    });
  }
  return slots;
}

export function computeB2BCoFounderSynastry(chartA: ChartData, chartB: ChartData): B2BCoFounderReport {
  const mercA = chartA.planets.find((p) => p.id === 'Mercury')!;
  const jupB = chartB.planets.find((p) => p.id === 'Jupiter')!;
  const satA = chartA.planets.find((p) => p.id === 'Saturn')!;

  const ascDiff = ((chartB.ascendant.signIndex - chartA.ascendant.signIndex + 12) % 12) + 1;
  const goodOverlay = [3, 5, 7, 9, 10, 11].includes(ascDiff);
  const overallScore = Math.min(95, Math.max(45, 62 + (goodOverlay ? 16 : -4) + (['Exalted', 'Own Sign'].includes(mercA.dignity) ? 8 : 2)));

  return {
    overallScore,
    roleDivisionEn: `${chartA.input.name} leads ${mercA.rasiHouseNumber === 10 || satA.rasiHouseNumber === 10 ? 'Operations & Execution' : 'Strategy & Growth'}; ${chartB.input.name} anchors ${jupB.rasiHouseNumber === 2 || jupB.rasiHouseNumber === 11 ? 'Finance & Governance' : 'Client Relations & Expansion'}.`,
    roleDivisionHi: `${chartA.input.name} संचालन/रणनीति संभालें तथा ${chartB.input.name} वित्त/विस्तार का नेतृत्व करें।`,
    mutualSynergyNotesEn: [
      `Ascendant axis overlay is ${ascDiff}/12 (${goodOverlay ? 'Supportive 3/5/7/9/10/11 commercial flow' : 'Requires clear written SLA & equity roles'}).`,
      `Mercury-Jupiter synergy balances analytical speed with risk governance.`,
    ],
    mutualSynergyNotesHi: [
      `दोनों लग्नों का अंतर ${ascDiff}/12 है (${goodOverlay ? 'व्यावसायिक साझेदारी के लिए उत्तम' : 'स्पष्ट लिखित अनुबंध आवश्यक'})।`,
    ],
  };
}

export function computeParentChildSiblingDynamics(chartA: ChartData, chartB: ChartData): FamilyDynamicsReport {
  const moonA = chartA.planets.find((p) => p.id === 'Moon')!.signIndex;
  const moonB = chartB.planets.find((p) => p.id === 'Moon')!.signIndex;
  const dist = ((moonB - moonA + 12) % 12) + 1;
  const harmony = [1, 3, 4, 5, 7, 9, 10, 11].includes(dist);

  return {
    compatibilityScore: harmony ? 84 : 62,
    d12LineageNoteEn: `D-12 Dwadasamsa Lagna (${SIGNS[chartA.divisionalCharts.D12.lagnaSignIndex].name} vs ${SIGNS[chartB.divisionalCharts.D12.lagnaSignIndex].name}) shows ${harmony ? 'warm generational continuity' : 'independent paths requiring mutual respect'}.`,
    d3SiblingNoteEn: `D-3 Drekkana (${SIGNS[chartA.divisionalCharts.D3.lagnaSignIndex].name}) & Moon 1-${dist} axis govern sibling/family communication.`,
    summaryHi: harmony ? 'पारिवारिक व संतान/माता-पिता संबंधों में गहरा भावनात्मक सामंजस्य है।' : 'स्वतंत्र विचारधारा होने से संवाद में धैर्य व सम्मान लाभकारी रहेगा।',
  };
}

export function computePropertyVehicleSpecifics(chart: ChartData): PropertyVehicleReport {
  const l4 = SIGNS[(chart.ascendant.signIndex + 3) % 12].lord;
  const dirMap: Record<string, { en: string; hi: string }> = {
    Sun: { en: 'East-facing', hi: 'पूर्व दिशा' },
    Moon: { en: 'North-West', hi: 'वायव्य (उत्तर-पश्चिम)' },
    Mars: { en: 'South / South-East', hi: 'दक्षिण / आग्नेय' },
    Mercury: { en: 'North-facing', hi: 'उत्तर दिशा' },
    Jupiter: { en: 'North-East (Ishan)', hi: 'ईशान (उत्तर-पूर्व)' },
    Venus: { en: 'South-East (Agneya)', hi: 'आग्नेय (दक्षिण-पूर्व)' },
    Saturn: { en: 'West-facing', hi: 'पश्चिम दिशा' },
  };
  const dir = dirMap[l4] ?? { en: 'North / East', hi: 'उत्तर / पूर्व' };
  const h4 = chart.planets.filter((p) => p.rasiHouseNumber === 4);
  const assetTypeEn = h4.some((p) => p.id === 'Mars' || p.id === 'Saturn') ? 'Independent Plot / Landed Home' : 'Modern Apartment / Ready Residence';
  const registrationModeEn = chart.planets.some((p) => p.rasiHouseNumber === 7 && ['Venus', 'Jupiter'].includes(p.id))
    ? 'Joint registration with spouse brings auspicious stability'
    : 'Primary individual registration recommended';

  const nowYear = new Date().getFullYear();
  const auspiciousYears: number[] = [];
  for (let y = nowYear; y < nowYear + 8; y += 1) {
    const path = findActiveDashaPath(chart.vimshottari, Date.UTC(y, 6, 1));
    if ([l4, 'Venus', 'Mars', 'Jupiter'].includes(path[1]?.lord ?? '')) auspiciousYears.push(y);
  }

  return {
    bestDirectionEn: dir.en,
    bestDirectionHi: dir.hi,
    assetTypeEn,
    registrationModeEn,
    auspiciousYears: auspiciousYears.slice(0, 4),
  };
}

export function computeLitigationLoanDebtPredictor(chart: ChartData): LitigationDebtReport {
  const l6 = SIGNS[(chart.ascendant.signIndex + 5) % 12].lord;
  const l11 = SIGNS[(chart.ascendant.signIndex + 10) % 12].lord;
  const l6Body = chart.planets.find((p) => p.id === l6)!;
  const l11Body = chart.planets.find((p) => p.id === l11)!;
  const sat6 = chart.planets.some((p) => p.rasiHouseNumber === 6 && ['Mars', 'Saturn', 'Rahu'].includes(p.id));

  let score = 60;
  if (sat6) score += 14; // Shatruhanta Yoga
  if (['Exalted', 'Own Sign', 'Moolatrikona'].includes(l11Body.dignity)) score += 12;
  if ([6, 8, 12].includes(l6Body.rasiHouseNumber)) score += 8; // Viparita / weakened 6th lord

  return {
    courtVictoryScore: Math.min(95, score),
    debtClearanceVerdictEn: score >= 74 ? 'Strong Shatruhanta & 11th-lord leverage — favorable for winning disputes & clearing loans.' : 'Out-of-court settlement & structured debt repayment advised over prolonged litigation.',
    debtClearanceVerdictHi: score >= 74 ? 'प्रबल शत्रुहंता व लाभेश योग — विवाद विजय एवं ऋण-मुक्ति के प्रबल संकेत।' : 'लंबे मुकदमे के स्थान पर समझौता व चरणबद्ध ऋण समाप्ति श्रेष्ठ रहेगी।',
  };
}

export function computeCompetitiveExamVisaScorer(
  chart: ChartData,
  startDateIso: string = new Date().toISOString().slice(0, 10),
  days: number = 90,
): ExamVisaWindow[] {
  const natalMoon = chart.planets.find((p) => p.id === 'Moon')!;
  const startMs = Date.parse(`${startDateIso}T10:00:00Z`);
  const out: ExamVisaWindow[] = [];

  for (let d = 0; d < Math.min(180, days); d += 5) {
    const tMs = startMs + d * 86_400_000;
    const t = Astronomy.MakeTime(new Date(tMs));
    const ayan = computeAyanamsaDeg(t, chart.settings.ayanamsa);
    const moonSid = normalizeDeg(Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Moon, t, true)).elon - ayan);
    const nakIdx = Math.floor(moonSid / (360 / 27)) % 27;
    const tara = ((nakIdx - natalMoon.nakshatraIndex + 27) % 27) % 9;
    if ([1, 3, 5, 7, 8].includes(tara)) {
      out.push({
        dateIso: new Date(tMs).toISOString().slice(0, 10),
        score: tara === 5 ? 92 : tara === 1 ? 88 : 82,
        nakshatra: NAKSHATRAS[nakIdx].name,
        noteEn: `Favorable Tarabala (${NAKSHATRAS[nakIdx].name}) for exams, interviews & visa submissions.`,
      });
    }
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 10);
}

export function computeCombinedSolarLunarDossier(chart: ChartData, targetYear: number): CombinedSolarLunarDossier {
  const solar = computeVarshaphala(chart, targetYear);
  const lunar = computeTithiPravesha(chart, targetYear, 'annual');

  return {
    year: targetYear,
    solarVarshesh: solar.varshesh,
    solarMunthaHouse: solar.munthaHouse,
    lunarHoraLord: lunar.horaLord,
    lunarTpLagna: lunar.tpLagnaSign,
    executiveSummaryEn: `Year ${targetYear} merges Solar Varsheshwara ${solar.varshesh} (Muntha in H${solar.munthaHouse}) with Lunar Tithi Pravesha Hora Lord ${lunar.horaLord} (TP Lagna ${lunar.tpLagnaSign}).`,
    executiveSummaryHi: `वर्ष ${targetYear}: सौर वर्षेश ${solar.varshesh} (मुन्था H${solar.munthaHouse}) तथा चंद्र तिथि-प्रवेश होरेश ${lunar.horaLord} (लग्न ${lunar.tpLagnaSign}) का संयुक्त मार्गदर्शन।`,
  };
}

export function computeGeoRelocationDelta(
  chart: ChartData,
  targetLat: number,
  targetLon: number,
  cityName: string,
): GeoRelocationReport {
  const relChart = calculateChart({ ...chart.input, latitude: targetLat, longitude: targetLon, city: cityName }, chart.settings);
  const careerDelta = (relChart.ashtakavarga.sarva[(relChart.ascendant.signIndex + 9) % 12] ?? 28) - (chart.ashtakavarga.sarva[(chart.ascendant.signIndex + 9) % 12] ?? 28);
  const wealthDelta = (relChart.ashtakavarga.sarva[(relChart.ascendant.signIndex + 10) % 12] ?? 28) - (chart.ashtakavarga.sarva[(chart.ascendant.signIndex + 10) % 12] ?? 28);
  const relationshipDelta = (relChart.ashtakavarga.sarva[(relChart.ascendant.signIndex + 6) % 12] ?? 28) - (chart.ashtakavarga.sarva[(chart.ascendant.signIndex + 6) % 12] ?? 28);

  return {
    targetCity: cityName,
    relocatedLagna: relChart.ascendant.signName,
    relocatedD10Lagna: SIGNS[relChart.divisionalCharts.D10.lagnaSignIndex].name,
    careerDelta,
    wealthDelta,
    relationshipDelta,
    verdictEn: `Moving to ${cityName} shifts Lagna to ${relChart.ascendant.signName} (D-10 ${SIGNS[relChart.divisionalCharts.D10.lagnaSignIndex].name}), yielding Career ${careerDelta >= 0 ? `+${careerDelta}` : careerDelta}, Wealth ${wealthDelta >= 0 ? `+${wealthDelta}` : wealthDelta}.`,
    verdictHi: `${cityName} स्थानांतरण पर लग्न ${relChart.ascendant.signName} हो जाता है (करियर अंतर ${careerDelta >= 0 ? `+${careerDelta}` : careerDelta}, धन ${wealthDelta >= 0 ? `+${wealthDelta}` : wealthDelta})।`,
  };
}

export function computePsychologicalBurnoutPredictor(chart: ChartData): BurnoutEarlyWarningReport {
  const moon = chart.planets.find((p) => p.id === 'Moon')!;
  const sat = chart.planets.find((p) => p.id === 'Saturn')!;
  const rahu = chart.planets.find((p) => p.id === 'Rahu')!;
  const triggers: string[] = [];

  if (moon.signIndex === sat.signIndex) triggers.push('Vish Yoga (Moon + Saturn conjunction)');
  if (moon.signIndex === rahu.signIndex) triggers.push('Grahan / Moon + Rahu intensity');
  if ([6, 8, 12].includes(moon.rasiHouseNumber)) triggers.push(`Moon in House ${moon.rasiHouseNumber} (deep sensitivity)`);

  const riskLevel: BurnoutEarlyWarningReport['riskLevel'] =
    triggers.length >= 2 ? 'Elevated (Monitor Stress)' : triggers.length === 1 ? 'Moderate' : 'Low / Resilient';
  const riskLevelHi =
    riskLevel === 'Elevated (Monitor Stress)' ? 'उच्च तनाव संकेत (सजग रहें)' : riskLevel === 'Moderate' ? 'मध्यम मानसिक दबाव' : 'संतुलित व सुदृढ़ मनोबल';

  return {
    riskLevel,
    riskLevelHi,
    triggers,
    groundingRoutineEn: 'Maintain fixed sleep hours, evening digital detox, pranayama, and avoid over-committing during Moon/Saturn Antardashas.',
    groundingRoutineHi: 'नियमित निद्रा, प्राणायाम, सायं डिजिटल विराम तथा चंद्र-शनि अंतरदशा में अतिरिक्त कार्यभार से बचें।',
  };
}

export type Enterprise22Summary = {
  moonNak: string;
  birthSign: string;
};

void (0 as unknown as NineGrahaId);
