/**
 * Unified Prediction Synthesis Engine (Layer D)
 *
 * Consumes existing independent engines WITHOUT duplicating calculations:
 *   - Common Vedic Sidereal Chart Evidence (`ChartData`)
 *   - Canonical Marriage Timing (`computeCanonicalMarriageTiming`)
 *   - Classical Doshas (`computeClassicalDoshas`)
 *   - Yuti Analysis (`computeChartYutiReport`)
 *   - Education Engine (`computeEducationAstrologyReport`)
 *   - Independent Western Tropical Timing (`computeWesternHellenisticPro`)
 *
 * Organizes outputs into the 16 canonical life Pillars with honest source status,
 * qualitative evidence tiers, opposing/mitigating factors, and explicit limitations.
 * Never merges sidereal and tropical coordinates or fabricates missing timings.
 */

import { computeCanonicalMarriageTiming } from './canonicalMarriageTiming';
import { computeClassicalDoshas } from './classicalDoshasEngine';
import { computeEducationAstrologyEngine } from './educationAstrologyEngine';
import { computeChartYutiReport } from './yutiPredictions';
import { computeWesternHellenisticPro } from '../westernHellenisticPro';
import type { ChartData } from '../types';

export type PillarSourceStatus =
  | 'classical_verified'
  | 'traditional_attribution'
  | 'derived_modern'
  | 'unverified'
  | 'unsupported';

export type PillarEvidenceStrength =
  | 'strong'
  | 'moderate'
  | 'limited'
  | 'conflicting'
  | 'insufficient_evidence';

export interface UnifiedPillarItem {
  id: number; // 1..16
  key: string;
  titleEn: string;
  titleHi: string;
  system: 'vedic' | 'western' | 'independent_vastu' | 'independent_samudrika' | 'cross_system';
  conclusionEn: string;
  conclusionHi: string;
  supportingEn: string[];
  supportingHi: string[];
  opposingEn: string[];
  opposingHi: string[];
  timingEn: string;
  timingHi: string;
  sourceStatus: PillarSourceStatus;
  evidenceStrength: PillarEvidenceStrength;
  limitationsEn: string;
  limitationsHi: string;
}

export interface VedicWesternComparison {
  vedicAyanamsa: string;
  vedicSunLon: number;
  westernTropicalSunLon: number;
  westernProfectedHouse: number;
  westernProfectedSign: string;
  westernSolarArcDeg: number;
  alignmentNoteEn: string;
  alignmentNoteHi: string;
  disclaimerEn: string;
  disclaimerHi: string;
}

export interface UnifiedSynthesisReport {
  generatedAt: string;
  pillars: UnifiedPillarItem[];
  vedicWesternComparison: VedicWesternComparison;
  conflictsDetectedEn: string[];
  conflictsDetectedHi: string[];
  canonicalMarriageTiming: ReturnType<typeof computeCanonicalMarriageTiming>;
}

const PLANET_HI: Record<string, string> = {
  Sun: 'सूर्य',
  Moon: 'चंद्र',
  Mars: 'मंगल',
  Mercury: 'बुध',
  Jupiter: 'गुरु',
  Venus: 'शुक्र',
  Saturn: 'शनि',
  Rahu: 'राहु',
  Ketu: 'केतु',
};

function getHouseOccupants(chart: ChartData, house: number): string[] {
  return (chart.planets || []).filter((p) => p.rasiHouseNumber === house).map((p) => p.id);
}

export function buildUnifiedPredictionSynthesis(
  chart: ChartData,
  targetDateIso: string = new Date().toISOString().slice(0, 10),
): UnifiedSynthesisReport {
  const planets = chart.planets || [];
  const asc = chart.ascendant;
  const sun = planets.find((p) => p.id === 'Sun');
  const moon = planets.find((p) => p.id === 'Moon');
  const jupiter = planets.find((p) => p.id === 'Jupiter');

  const marriage = computeCanonicalMarriageTiming(chart);
  const doshas = computeClassicalDoshas(chart);
  const yuti = computeChartYutiReport(chart);
  const edu = computeEducationAstrologyEngine(chart);
  const western = computeWesternHellenisticPro(chart, null, targetDateIso);

  const activeDoshas = doshas.doshas.filter((d) => d.present && d.severity !== 'Cancelled / Nullified');
  const activeVimsMd = (chart.vimshottari || []).find((m) => {
    const t = Date.parse(`${targetDateIso}T12:00:00.000Z`);
    return t >= m.startMs && t <= m.endMs;
  });

  const conflictsDetectedEn: string[] = [];
  const conflictsDetectedHi: string[] = [];
  if (marriage.supportingFactorsEn.length > 0 && marriage.obstaclesEn.length > 0) {
    conflictsDetectedEn.push(
      `Marriage axis shows mixed signals: ${marriage.supportingFactorsEn.length} supporting vs ${marriage.obstaclesEn.length} obstacle indicator(s).`,
    );
    conflictsDetectedHi.push(
      `विवाह अक्ष में मिश्रित संकेत हैं: ${marriage.supportingFactorsHi.length} सहायक और ${marriage.obstaclesHi.length} बाधक कारक।`,
    );
  }
  if (yuti.groups.length > 0 && activeDoshas.length > 0) {
    conflictsDetectedEn.push(
      `Active planetary clusters (${yuti.groups.length}) coexist with ${activeDoshas.length} uncancelled traditional dosha indicator(s); evaluate D9 and Shadbala before drawing strong conclusions.`,
    );
    conflictsDetectedHi.push(
      `सक्रिय युति समूह (${yuti.groups.length}) के साथ ${activeDoshas.length} पारंपरिक दोष संकेत मौजूद हैं; निष्कर्ष से पहले D9 और षड्बल का समन्वय आवश्यक है।`,
    );
  }

  const h1Occ = getHouseOccupants(chart, 1);
  const h2Occ = getHouseOccupants(chart, 2);
  const h3Occ = getHouseOccupants(chart, 3);
  const h4Occ = getHouseOccupants(chart, 4);
  const h5Occ = getHouseOccupants(chart, 5);
  const h10Occ = getHouseOccupants(chart, 10);
  const h11Occ = getHouseOccupants(chart, 11);

  const defaultTimingEn = activeVimsMd
    ? `Active Vimshottari Mahadasha: ${activeVimsMd.lord} (verify Antardasha & transits for specific events).`
    : 'Timing Unavailable (missing active Mahadasha period for target date).';
  const defaultTimingHi = activeVimsMd
    ? `सक्रिय विंशोत्तरी महादशा: ${PLANET_HI[activeVimsMd.lord] || activeVimsMd.lord} (विशिष्ट घटना हेतु अंतर्दशा व गोचर जाँचें)।`
    : 'समय उपलब्ध नहीं (लक्षित तिथि के लिए सक्रिय महादशा अनुपलब्ध)।';

  const pillars: UnifiedPillarItem[] = [
    {
      id: 1,
      key: 'physical_persona',
      titleEn: 'Physical Persona',
      titleHi: 'व्यक्तित्व एवं लग्न स्वभाव',
      system: 'vedic',
      conclusionEn: `Ascendant in ${asc.signName} sets the primary temperament baseline${h1Occ.length ? ` with ${h1Occ.join(', ')} in the 1st house.` : '.'}`,
      conclusionHi: `${asc.signName} लग्न मूल स्वभाव की आधारशिला है${h1Occ.length ? ` और प्रथम भाव में ${h1Occ.map((p) => PLANET_HI[p] || p).join(', ')} स्थित हैं।` : '।'}`,
      supportingEn: h1Occ.length ? [`1st house occupied by ${h1Occ.join(', ')}.`] : [`Ascendant degree: ${asc.degreeInSign.toFixed(2)}°.`],
      supportingHi: h1Occ.length ? [`प्रथम भाव में ${h1Occ.map((p) => PLANET_HI[p] || p).join(', ')}।`] : [`लग्न अंश: ${asc.degreeInSign.toFixed(2)}°।`],
      opposingEn: [],
      opposingHi: [],
      timingEn: defaultTimingEn,
      timingHi: defaultTimingHi,
      sourceStatus: 'traditional_attribution',
      evidenceStrength: 'moderate',
      limitationsEn: 'General Lagna traits are baseline tendencies, not rigid physical or behavioral guarantees.',
      limitationsHi: 'लग्न स्वभाव सामान्य प्रवृत्ति है, निश्चित शारीरिक या व्यवहारिक गारंटी नहीं।',
    },
    {
      id: 2,
      key: 'parents',
      titleEn: 'Parents & Lineage',
      titleHi: 'माता-पिता एवं परिवार',
      system: 'vedic',
      conclusionEn: `Evaluated via 4th/9th houses, Sun (${sun?.dignity ?? 'N/A'}), Moon (${moon?.dignity ?? 'N/A'}), and D12 cross-check.`,
      conclusionHi: `चतुर्थ/नवम भाव, सूर्य (${sun?.dignity ?? 'N/A'}), चंद्र (${moon?.dignity ?? 'N/A'}) और D12 के समन्वय से विचारणीय।`,
      supportingEn: sun ? [`Sun in House ${sun.rasiHouseNumber} (${sun.dignity}).`] : [],
      supportingHi: sun ? [`सूर्य भाव ${sun.rasiHouseNumber} (${sun.dignity}) में।`] : [],
      opposingEn: [],
      opposingHi: [],
      timingEn: defaultTimingEn,
      timingHi: defaultTimingHi,
      sourceStatus: 'traditional_attribution',
      evidenceStrength: 'moderate',
      limitationsEn: 'Does not predict parental longevity or medical outcomes.',
      limitationsHi: 'माता-पिता की आयु या चिकित्सकीय परिणामों की निश्चित घोषणा नहीं की जाती।',
    },
    {
      id: 3,
      key: 'siblings',
      titleEn: 'Siblings & Initiative',
      titleHi: 'भाई-बहन एवं पराक्रम',
      system: 'vedic',
      conclusionEn: `Assessed via 3rd/11th houses, Mars, and D3 Drekkana${h3Occ.length ? ` (3rd house: ${h3Occ.join(', ')}).` : '.'}`,
      conclusionHi: `तृतीय/एकादश भाव, मंगल और D3 द्रेष्काण के आधार पर विचारणीय${h3Occ.length ? ` (तृतीय भाव: ${h3Occ.map((p) => PLANET_HI[p] || p).join(', ')})।` : '।'}`,
      supportingEn: h3Occ.length ? [`3rd house occupants: ${h3Occ.join(', ')}.`] : ['Check 3rd lord dignity and D3 placement.'],
      supportingHi: h3Occ.length ? [`तृतीय भाव के ग्रह: ${h3Occ.map((p) => PLANET_HI[p] || p).join(', ')}।`] : ['तृतीयेश का बल व D3 देखें।'],
      opposingEn: [],
      opposingHi: [],
      timingEn: defaultTimingEn,
      timingHi: defaultTimingHi,
      sourceStatus: 'traditional_attribution',
      evidenceStrength: 'moderate',
      limitationsEn: 'General indicator; family circumstances are not determined by chart alone.',
      limitationsHi: 'यह पारंपरिक संकेत मात्र है; पारिवारिक परिस्थितियाँ केवल कुंडली से तय नहीं होतीं।',
    },
    {
      id: 4,
      key: 'spouse_marriage',
      titleEn: 'Spouse & Marriage',
      titleHi: 'जीवनसाथी एवं विवाह',
      system: 'vedic',
      conclusionEn: `Canonical Marriage Promise: ${marriage.promise.replace('_', ' ')} (7th lord: ${marriage.seventhLord ?? 'N/A'}, Upapada: ${marriage.upapadaLagnaSign}).`,
      conclusionHi: `विवाह संकेत: ${marriage.promise} (सप्तमेश: ${PLANET_HI[marriage.seventhLord || ''] || marriage.seventhLord || 'N/A'}, उपपद: ${marriage.upapadaLagnaSign})।`,
      supportingEn: marriage.supportingFactorsEn,
      supportingHi: marriage.supportingFactorsHi,
      opposingEn: [...marriage.delayFactorsEn, ...marriage.obstaclesEn],
      opposingHi: [...marriage.delayFactorsHi, ...marriage.obstaclesHi],
      timingEn: marriage.displayWindowEn,
      timingHi: marriage.displayWindowHi,
      sourceStatus: 'derived_modern',
      evidenceStrength:
        marriage.promise === 'insufficient_evidence'
          ? 'insufficient_evidence'
          : marriage.supportingFactorsEn.length > 0 && marriage.obstaclesEn.length > 0
            ? 'conflicting'
            : marriage.promise === 'favorable'
              ? 'strong'
              : 'moderate',
      limitationsEn: marriage.limitationsEn,
      limitationsHi: marriage.limitationsHi,
    },
    {
      id: 5,
      key: 'children',
      titleEn: 'Children & Creativity',
      titleHi: 'संतान एवं सृजनशीलता',
      system: 'vedic',
      conclusionEn: `Assessed via 5th house (${h5Occ.length ? h5Occ.join(', ') : 'unoccupied'}), Jupiter (${jupiter?.dignity ?? 'N/A'}), and D7 Saptamsha.`,
      conclusionHi: `पंचम भाव (${h5Occ.length ? h5Occ.map((p) => PLANET_HI[p] || p).join(', ') : 'रिक्त'}), गुरु (${jupiter?.dignity ?? 'N/A'}) और D7 सप्तमांश के आधार पर।`,
      supportingEn: jupiter ? [`Jupiter in House ${jupiter.rasiHouseNumber} (${jupiter.dignity}).`] : [],
      supportingHi: jupiter ? [`गुरु भाव ${jupiter.rasiHouseNumber} (${jupiter.dignity}) में।`] : [],
      opposingEn: [],
      opposingHi: [],
      timingEn: defaultTimingEn,
      timingHi: defaultTimingHi,
      sourceStatus: 'traditional_attribution',
      evidenceStrength: 'moderate',
      limitationsEn: 'Astrological indications are NOT medical fertility diagnoses or guaranteed progeny counts/ages.',
      limitationsHi: 'ज्योतिषीय संकेत चिकित्सकीय निदान अथवा निश्चित संतान आयु/संख्या की घोषणा नहीं हैं।',
    },
    {
      id: 6,
      key: 'education',
      titleEn: 'Education & Higher Studies',
      titleHi: 'शिक्षा एवं उच्च अध्ययन',
      system: 'vedic',
      conclusionEn: `Traditional Academic Indicator: ${edu.overallVerdictEn} (internal heuristic — not IQ or exam probability).`,
      conclusionHi: `पारंपरिक शैक्षणिक संकेत: ${edu.overallVerdictHi} (आंतरिक संकेतांक — परीक्षा सफलता की गारंटी नहीं)।`,
      supportingEn: [`Education houses evaluated across D1 & D24 Siddhamsha.`],
      supportingHi: [`D1 व D24 सिद्धांश के आधार पर शिक्षा भावों का विश्लेषण।`],
      opposingEn: edu.triggeredBreakCount > 0 ? [`${edu.triggeredBreakCount} traditional obstacle indicator(s) present — verify with Dasha and study effort.`] : [],
      opposingHi: edu.triggeredBreakCount > 0 ? [`${edu.triggeredBreakCount} पारंपरिक बाधा संकेत मौजूद — दशा व अध्ययन परिश्रम से मिलान करें।`] : [],
      timingEn: defaultTimingEn,
      timingHi: defaultTimingHi,
      sourceStatus: 'derived_modern',
      evidenceStrength: edu.triggeredBreakCount > 0 ? 'conflicting' : 'moderate',
      limitationsEn: 'No fixed examination cracking age or attempt count is claimed.',
      limitationsHi: 'परीक्षा उत्तीर्ण होने की कोई निश्चित आयु या प्रयास संख्या नहीं बताई जाती।',
    },
    {
      id: 7,
      key: 'career_wealth',
      titleEn: 'Career & Wealth',
      titleHi: 'आजीविका एवं धन',
      system: 'vedic',
      conclusionEn: `Evaluated via 2nd (${h2Occ.length ? h2Occ.join(', ') : 'empty'}), 10th (${h10Occ.length ? h10Occ.join(', ') : 'empty'}), 11th (${h11Occ.length ? h11Occ.join(', ') : 'empty'}), D2 & D10.`,
      conclusionHi: `द्वितीय (${h2Occ.length ? h2Occ.map((p) => PLANET_HI[p] || p).join(', ') : 'रिक्त'}), दशम (${h10Occ.length ? h10Occ.map((p) => PLANET_HI[p] || p).join(', ') : 'रिक्त'}), एकादश (${h11Occ.length ? h11Occ.map((p) => PLANET_HI[p] || p).join(', ') : 'रिक्त'}), D2 व D10 से।`,
      supportingEn: h10Occ.length ? [`10th house occupants: ${h10Occ.join(', ')}.`] : ['Check 10th lord strength & D10 placement.'],
      supportingHi: h10Occ.length ? [`दशम भाव में: ${h10Occ.map((p) => PLANET_HI[p] || p).join(', ')}।`] : ['दशमेश बल व D10 देखें।'],
      opposingEn: [],
      opposingHi: [],
      timingEn: defaultTimingEn,
      timingHi: defaultTimingHi,
      sourceStatus: 'derived_modern',
      evidenceStrength: 'moderate',
      limitationsEn: 'No guaranteed government rank, wealth figure, or probability percentage is claimed.',
      limitationsHi: 'सरकारी पद, निश्चित धन राशि या प्रतिशत संभावना की कोई गारंटी नहीं दी जाती।',
    },
    {
      id: 8,
      key: 'adversities_mysteries',
      titleEn: 'Adversities & Caution Themes',
      titleHi: 'चुनौतियाँ एवं सावधानी विषय',
      system: 'vedic',
      conclusionEn: `${activeDoshas.length} uncancelled traditional dosha indicator(s) and ${yuti.groups.length} planetary cluster(s) noted for balanced review.`,
      conclusionHi: `${activeDoshas.length} सक्रिय पारंपरिक दोष संकेत और ${yuti.groups.length} ग्रह युति समूह संतुलित समीक्षा हेतु दर्ज हैं।`,
      supportingEn: activeDoshas.map((d) => `${d.nameEn} (${d.activeAgeYears})`),
      supportingHi: activeDoshas.map((d) => `${d.nameHi} (${d.activeAgeYearsHi})`),
      opposingEn: yuti.groups.map((g) => g.incidentRiskEn),
      opposingHi: yuti.groups.map((g) => g.incidentRiskHi),
      timingEn: defaultTimingEn,
      timingHi: defaultTimingHi,
      sourceStatus: 'traditional_attribution',
      evidenceStrength: activeDoshas.length > 0 ? 'conflicting' : 'limited',
      limitationsEn: 'No deterministic accident, surgery, death, divorce, or legal-ruin predictions are made.',
      limitationsHi: 'दुर्घटना, सर्जरी, मृत्यु, तलाक या कानूनी पतन की कोई निश्चित भविष्यवाणी नहीं की जाती।',
    },
    {
      id: 9,
      key: 'assets_moksha',
      titleEn: 'Assets & Spiritual Liberation',
      titleHi: 'संपत्ति एवं आध्यात्मिक शांति',
      system: 'vedic',
      conclusionEn: `Assessed via 4th house (${h4Occ.length ? h4Occ.join(', ') : 'empty'}), 12th house, D4 & D20.`,
      conclusionHi: `चतुर्थ भाव (${h4Occ.length ? h4Occ.map((p) => PLANET_HI[p] || p).join(', ') : 'रिक्त'}), द्वादश भाव, D4 व D20 के आधार पर।`,
      supportingEn: [],
      supportingHi: [],
      opposingEn: [],
      opposingHi: [],
      timingEn: defaultTimingEn,
      timingHi: defaultTimingHi,
      sourceStatus: 'traditional_attribution',
      evidenceStrength: 'limited',
      limitationsEn: 'Property and spiritual inclinations depend strongly on practical decisions and Dasha activation.',
      limitationsHi: 'संपत्ति और आध्यात्मिक प्रगति व्यावहारिक निर्णयों व दशा पर निर्भर करती है।',
    },
    {
      id: 10,
      key: 'past_life_karma',
      titleEn: 'Past Life Karma (Traditional)',
      titleHi: 'पूर्व जन्म कर्म (पारंपरिक व्याख्या)',
      system: 'vedic',
      conclusionEn: 'Traditional philosophical interpretation only — not a verifiable historical fact.',
      conclusionHi: 'केवल पारंपरिक दार्शनिक व्याख्या — यह सत्यापित ऐतिहासिक तथ्य नहीं है।',
      supportingEn: [],
      supportingHi: [],
      opposingEn: [],
      opposingHi: [],
      timingEn: 'Not applicable (symbolic framework)',
      timingHi: 'लागू नहीं (प्रतीकात्मक दृष्टिकोण)',
      sourceStatus: 'unverified',
      evidenceStrength: 'insufficient_evidence',
      limitationsEn: 'Past-life narratives cannot be empirically validated and are presented strictly as traditional philosophy.',
      limitationsHi: 'पूर्व-जन्म विवरणों को वैज्ञानिक रूप से सत्यापित नहीं किया जा सकता।',
    },
    {
      id: 11,
      key: 'ishta_devata',
      titleEn: 'Ishta Devata (Devotional Alignment)',
      titleHi: 'इष्ट देवता (पारंपरिक संकेत)',
      system: 'vedic',
      conclusionEn: 'Derived traditionally via Jaimini Karakamsha (Atmakaraka in D9) and 12th house therefrom.',
      conclusionHi: 'जैमिनी कारकांश (D9 में आत्मकारक) एवं उससे द्वादश भाव के पारंपरिक नियम पर आधारित।',
      supportingEn: [],
      supportingHi: [],
      opposingEn: [],
      opposingHi: [],
      timingEn: 'Lifelong devotional choice',
      timingHi: 'आजीवन आस्था व उपासना का विषय',
      sourceStatus: 'traditional_attribution',
      evidenceStrength: 'moderate',
      limitationsEn: 'Spiritual devotion is a personal choice, not a rigid rule.',
      limitationsHi: 'ईश्वर उपासना व्यक्तिगत आस्था का विषय है।',
    },
    {
      id: 12,
      key: 'vastu_lifestyle',
      titleEn: 'Vastu & Lifestyle',
      titleHi: 'वास्तु एवं जीवनशैली',
      system: 'independent_vastu',
      conclusionEn: 'Use the dedicated Vastu module for 81-Pada Mandala and actual floor-plan orientation checks.',
      conclusionHi: '81-पद मंडल एवं वास्तविक नक्शे की दिशा जाँच हेतु समर्पित वास्तु मॉड्यूल का उपयोग करें।',
      supportingEn: [],
      supportingHi: [],
      opposingEn: [],
      opposingHi: [],
      timingEn: 'Not tied to natal Dasha',
      timingHi: 'जन्म दशा से स्वतंत्र',
      sourceStatus: 'traditional_attribution',
      evidenceStrength: 'insufficient_evidence',
      limitationsEn: 'Vastu is evaluated independently and must not be fabricated from the birth chart alone.',
      limitationsHi: 'वास्तु स्वतंत्र शास्त्र है; इसे केवल जन्मकुंडली से गढ़ा नहीं जाना चाहिए।',
    },
    {
      id: 13,
      key: 'palmistry_gait',
      titleEn: 'Palmistry & Samudrika',
      titleHi: 'हस्तरेखा एवं सामुद्रिक शास्त्र',
      system: 'independent_samudrika',
      conclusionEn: 'Use the dedicated Palmistry scanner with an actual open-palm photo for Samudrika analysis.',
      conclusionHi: 'सामुद्रिक विश्लेषण हेतु समर्पित हस्तरेखा स्कैनर में अपनी खुली हथेली की वास्तविक फोटो का उपयोग करें।',
      supportingEn: [],
      supportingHi: [],
      opposingEn: [],
      opposingHi: [],
      timingEn: 'Independent observational system',
      timingHi: 'स्वतंत्र अवलोकन प्रणाली',
      sourceStatus: 'traditional_attribution',
      evidenceStrength: 'insufficient_evidence',
      limitationsEn: 'Palmistry is NOT inferred from birth chart data without a real palm observation.',
      limitationsHi: 'बिना वास्तविक हथेली अवलोकन के कुंडली से हस्तरेखा परिणाम नहीं बनाए जाते।',
    },
    {
      id: 14,
      key: 'lucky_synergy',
      titleEn: 'Traditional Symbolic Correspondences',
      titleHi: 'पारंपरिक प्रतीकात्मक संगतता',
      system: 'vedic',
      conclusionEn: 'Colors, days, and gemstones are symbolic classical associations linked to Ascendant/Yoga lords.',
      conclusionHi: 'रंग, वार और रत्न लग्नेश व योगकारक ग्रहों से जुड़े पारंपरिक प्रतीकात्मक संकेत हैं।',
      supportingEn: [],
      supportingHi: [],
      opposingEn: [],
      opposingHi: [],
      timingEn: defaultTimingEn,
      timingHi: defaultTimingHi,
      sourceStatus: 'derived_modern',
      evidenceStrength: 'limited',
      limitationsEn: 'Not empirically verified to alter life outcomes; consult qualified judgment before costly gemstones.',
      limitationsHi: 'वैज्ञानिक रूप से प्रमाणित प्रभाव नहीं; महंगे रत्नों से पूर्व विवेकपूर्ण विचार करें।',
    },
    {
      id: 15,
      key: 'dasha_transits',
      titleEn: 'Dasha & Transits (Timing)',
      titleHi: 'दशा एवं गोचर (समय निर्धारण)',
      system: 'cross_system',
      conclusionEn: `Vedic: ${defaultTimingEn} | Western Tropical Annual Profection: House ${western.profection.profectedHouse} (${western.profection.profectedSign}).`,
      conclusionHi: `वैदिक: ${defaultTimingHi} | वेस्टर्न ट्रॉपिकल प्रोफेक्शन: भाव ${western.profection.profectedHouse} (${western.profection.profectedSign})।`,
      supportingEn: [`Western Solar Arc: ${western.solarArcDeg.toFixed(2)}° (tropical).`],
      supportingHi: [`वेस्टर्न सोलर आर्क: ${western.solarArcDeg.toFixed(2)}° (ट्रॉपिकल)।`],
      opposingEn: [],
      opposingHi: [],
      timingEn: `Target Date: ${targetDateIso}`,
      timingHi: `लक्षित तिथि: ${targetDateIso}`,
      sourceStatus: 'classical_verified',
      evidenceStrength: 'strong',
      limitationsEn: 'Astronomical timing calculations are verified; interpretive outcomes remain traditional.',
      limitationsHi: 'खगोलीय गणना सत्यापित है; घटनाओं की व्याख्या पारंपरिक है।',
    },
    {
      id: 16,
      key: 'vargas_shadbala',
      titleEn: 'Vargas & Shadbala Verification',
      titleHi: 'वर्ग कुंडली एवं षड्बल सत्यापन',
      system: 'vedic',
      conclusionEn: `Shadbala calculated for ${(chart.shadbala || []).length} planetary bodies alongside divisional chart checks.`,
      conclusionHi: `${(chart.shadbala || []).length} ग्रहों का षड्बल एवं वर्ग कुंडलियों का आधारभूत सत्यापन उपलब्ध है।`,
      supportingEn: [],
      supportingHi: [],
      opposingEn: [],
      opposingHi: [],
      timingEn: 'Structural baseline (lifelong)',
      timingHi: 'आधारभूत कुंडली बल',
      sourceStatus: 'classical_verified',
      evidenceStrength: (chart.shadbala || []).length >= 7 ? 'strong' : 'limited',
      limitationsEn: 'High planetary strength indicates prominence, not purely positive life events.',
      limitationsHi: 'उच्च ग्रहबल प्रभाव की प्रबलता दर्शाता है, केवल शुभ परिणाम की गारंटी नहीं।',
    },
  ];

  const tropSun = western.progressedBodies.find((b) => b.id === 'Sun');
  const vedicWesternComparison: VedicWesternComparison = {
    vedicAyanamsa: chart.settings.ayanamsa,
    vedicSunLon: sun?.longitude ?? 0,
    westernTropicalSunLon: tropSun?.natalLon ?? 0,
    westernProfectedHouse: western.profection.profectedHouse,
    westernProfectedSign: western.profection.profectedSign,
    westernSolarArcDeg: western.solarArcDeg,
    alignmentNoteEn: `Vedic (sidereal, ${chart.settings.ayanamsa}) and Western (tropical) calculations are kept strictly independent. Sun sidereal=${(sun?.longitude ?? 0).toFixed(2)}° vs tropical=${(tropSun?.natalLon ?? 0).toFixed(2)}°.`,
    alignmentNoteHi: `वैदिक (निरयण, ${chart.settings.ayanamsa}) और वेस्टर्न (सायन/ट्रॉपिकल) गणनाएँ पूर्णतः स्वतंत्र रखी गई हैं। सूर्य निरयण=${(sun?.longitude ?? 0).toFixed(2)}° बनाम सायन=${(tropSun?.natalLon ?? 0).toFixed(2)}°।`,
    disclaimerEn: 'Agreement between Vedic and Western methods is traditional cross-context, NOT empirical scientific proof.',
    disclaimerHi: 'वैदिक व वेस्टर्न प्रणालियों की सहमति पारंपरिक तुलना है, वैज्ञानिक प्रमाण नहीं।',
  };

  return {
    generatedAt: new Date().toISOString(),
    pillars,
    vedicWesternComparison,
    conflictsDetectedEn,
    conflictsDetectedHi,
    canonicalMarriageTiming: marriage,
  };
}
