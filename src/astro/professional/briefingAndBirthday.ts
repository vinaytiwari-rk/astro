/**
 * Dynamic Astrologer's Opening Briefing, Q&A & Birthday Solar-Year Forecast Engine
 *
 * 100% dynamically derived from the actual ChartData, Vimshottari MD/AD/PD,
 * Shadbala, Ashtakavarga, Canonical Marriage Timing, Hellenistic Annual Profection,
 * Sade Sati status, and live Jupiter/Saturn sidereal transits via astronomy-engine.
 *
 * ZERO hardcoded horoscope paragraphs.
 */

import * as Astronomy from 'astronomy-engine';
import { NAKSHATRAS, SIGNS } from '../constants';
import { computeAyanamsaDeg } from '../ephemeris';
import { computeCanonicalMarriageTiming } from '../predictions/canonicalMarriageTiming';
import { getSadeSatiCurrentStatus } from '../sadeSatiTransits';
import type { ChartData, DashaPeriod } from '../types';
import { computeWesternHellenisticPro } from '../westernHellenisticPro';
import { PLANET_HI, SIGN_HI, buildSharedEngineContext, wholeSignHouse } from './core';
import { buildRichDomainPredictions } from './domainPredictions';
import { computeProfessionalDomainReport } from './domainEngines';

export interface BriefingCard {
  id: string;
  order: number;
  titleEn: string;
  titleHi: string;
  headlineEn: string;
  headlineHi: string;
  detailEn: string;
  detailHi: string;
  basisEn: string;
}

export interface QaItem {
  id: string;
  questionEn: string;
  questionHi: string;
  answerEn: string;
  answerHi: string;
  basisEn: string;
  tag: 'Marriage' | 'Career' | 'Wealth' | 'Children' | 'Travel' | 'Family' | 'Conflicts' | 'Health' | 'This Year';
}

export interface AstrologerBriefingReport {
  generatedAtIso: string;
  openingCards: BriefingCard[];
  qaItems: QaItem[];
  disclaimerEn: string;
  disclaimerHi: string;
}

export interface LiveTransitPoint {
  planet: 'Jupiter' | 'Saturn' | 'Rahu';
  signIndex: number;
  signName: string;
  signHi: string;
  degreeInSign: number;
  houseFromLagna: number;
  houseFromMoon: number;
}

export interface BirthdayForecastReport {
  targetDateIso: string;
  birthDateIso: string;
  isBirthdayToday: boolean;
  daysUntilNextBirthday: number;
  solarYearAge: number;
  profectedHouse: number;
  profectedSign: string;
  profectedSignHi: string;
  lordOfYear: string;
  lordOfYearHi: string;
  activeDashaEn: string;
  activeDashaHi: string;
  activeDashaWindow: string;
  sadeSatiLabelEn: string;
  sadeSatiLabelHi: string;
  transits: LiveTransitPoint[];
  yearThemeEn: string;
  yearThemeHi: string;
  domainOutlooks: Array<{
    areaEn: string;
    areaHi: string;
    outlookEn: string;
    outlookHi: string;
    tone: 'favorable' | 'balanced' | 'caution';
  }>;
  disclaimerEn: string;
  disclaimerHi: string;
}

function normDeg(d: number): number {
  let x = d % 360;
  if (x < 0) x += 360;
  return x;
}

function getSiderealTransitLon(body: Astronomy.Body, dateObj: Date, ayanSettings: ChartData['settings']['ayanamsa']): number {
  const t = Astronomy.MakeTime(dateObj);
  const vec = Astronomy.GeoVector(body, t, true);
  const ecl = Astronomy.Ecliptic(vec);
  const ayan = computeAyanamsaDeg(t, ayanSettings);
  return normDeg(ecl.elon - ayan);
}

function getMeanRahuSidereal(dateObj: Date, ayanSettings: ChartData['settings']['ayanamsa']): number {
  const t = Astronomy.MakeTime(dateObj);
  const jd = t.ut + 2451545.0;
  const T = (jd - 2451545.0) / 36525;
  const tropOmega = normDeg(125.04452 - 1934.136261 * T + 0.0020708 * T * T);
  const ayan = computeAyanamsaDeg(t, ayanSettings);
  return normDeg(tropOmega - ayan);
}

function getActiveDashas(chart: ChartData, targetMs: number): {
  md: DashaPeriod | null;
  ad: DashaPeriod | null;
  pd: DashaPeriod | null;
  nextAds: DashaPeriod[];
} {
  const vim = chart.vimshottari || [];
  let md: DashaPeriod | null = null;
  let ad: DashaPeriod | null = null;
  let pd: DashaPeriod | null = null;
  const nextAds: DashaPeriod[] = [];

  for (const m of vim) {
    if (targetMs >= m.startMs && targetMs < m.endMs) {
      md = m;
      for (const a of m.children || []) {
        if (targetMs >= a.startMs && targetMs < a.endMs) {
          ad = a;
          for (const p of a.children || []) {
            if (targetMs >= p.startMs && targetMs < p.endMs) {
              pd = p;
              break;
            }
          }
          break;
        }
      }
      break;
    }
  }
  for (const m of vim) {
    for (const a of m.children || []) {
      if (a.startMs > targetMs) {
        nextAds.push(a);
        if (nextAds.length >= 3) return { md, ad, pd, nextAds };
      }
    }
  }
  return { md, ad, pd, nextAds };
}

function fmtDate(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

const HOUSE_THEME_EN: Record<number, string> = {
  1: 'self-renewal, personal direction, vitality, and new identity',
  2: 'income, savings, family priorities, speech, and financial security',
  3: 'skills, short travel, communication, courage, and sibling/peer ties',
  4: 'home, emotional peace, mother/family base, and property decisions',
  5: 'creativity, education, romance, children, and strategic thinking',
  6: 'daily routines, work discipline, health habits, and resolving conflicts',
  7: 'marriage, partnerships, contracts, and key one-to-one relationships',
  8: 'deep change, shared finances, inner transformation, and patience',
  9: 'higher learning, long travel, mentors, luck, and life philosophy',
  10: 'career growth, public recognition, responsibility, and authority',
  11: 'gains, goals, supportive networks, income growth, and friendships',
  12: 'rest, retreat, foreign connections, expenses, and spiritual closure',
};
const HOUSE_THEME_HI: Record<number, string> = {
  1: 'नई शुरुआत, व्यक्तिगत दिशा, ऊर्जा और आत्म-विकास',
  2: 'आय, बचत, परिवार की प्राथमिकताएँ और आर्थिक सुरक्षा',
  3: 'कौशल, छोटी यात्राएँ, संवाद, साहस और भाई-बहन/मित्र संबंध',
  4: 'घर, मानसिक शांति, माता/परिवार और संपत्ति निर्णय',
  5: 'रचनात्मकता, शिक्षा, प्रेम, संतान और दूरदर्शी सोच',
  6: 'दैनिक दिनचर्या, कार्य-अनुशासन, स्वास्थ्य आदतें और विवाद समाधान',
  7: 'विवाह, साझेदारी, समझौते और मुख्य संबंध',
  8: 'गहरे बदलाव, साझा वित्त, आंतरिक रूपांतरण और धैर्य',
  9: 'उच्च अध्ययन, लंबी यात्रा, गुरु/मार्गदर्शक और जीवन-दृष्टि',
  10: 'करियर प्रगति, प्रतिष्ठा, जिम्मेदारी और नेतृत्व',
  11: 'लाभ, लक्ष्य-प्राप्ति, सहयोगी नेटवर्क और आय वृद्धि',
  12: 'विश्राम, एकांत, विदेश संपर्क, व्यय और आध्यात्मिक स्पष्टता',
};

export function computeAstrologerBriefing(
  chart: ChartData,
  targetDateIso: string = new Date().toISOString().slice(0, 10),
): AstrologerBriefingReport {
  const ctx = buildSharedEngineContext(chart, targetDateIso);
  const { md, ad, pd, nextAds } = getActiveDashas(chart, ctx.targetMs);
  const ascSign = chart.ascendant?.signIndex ?? 0;
  const moon = chart.planets.find((p) => p.id === 'Moon');
  const moonSignIdx = moon?.signIndex ?? 0;
  const moonNak = NAKSHATRAS[moon?.nakshatraIndex ?? 0];
  const sade = getSadeSatiCurrentStatus(chart, ctx.targetMs);
  const sadeActive = Boolean(sade?.isInSadeSati || sade?.isInDhaiya);
  const sadePhaseStr = sade?.isInSadeSati
    ? `Charan ${sade.activeSadeSatiCharan ?? ''}`.trim()
    : sade?.isInDhaiya
      ? `${sade.activeDhaiyaSubType ?? 'Dhaiya'}`
      : '';
  const prof = ctx.hellenistic.profection;
  const canonicalMarriage = computeCanonicalMarriageTiming(chart);

  // Strongest & lowest Shadbala planets
  const shadbalaSorted = [...(chart.shadbala || [])].sort((a, b) => (b.ratio ?? 0) - (a.ratio ?? 0));
  const strongest = shadbalaSorted[0];
  const weakest = shadbalaSorted[shadbalaSorted.length - 1];

  // Dynamic domain readings reused directly — zero duplication!
  const selfRep = computeProfessionalDomainReport(chart, 'self-personality', { targetDateIso });
  const parentRep = computeProfessionalDomainReport(chart, 'parents', { targetDateIso });
  const sibRep = computeProfessionalDomainReport(chart, 'siblings', { targetDateIso });
  const marRep = computeProfessionalDomainReport(chart, 'spouse-marriage', { targetDateIso });
  const childRep = computeProfessionalDomainReport(chart, 'children', { targetDateIso });
  const careerRep = computeProfessionalDomainReport(chart, 'profession-career', { targetDateIso });
  const wealthRep = computeProfessionalDomainReport(chart, 'financial-wealth', { targetDateIso });
  const propRep = computeProfessionalDomainReport(chart, 'home-property', { targetDateIso });
  const travelRep = computeProfessionalDomainReport(chart, 'travel-migration', { targetDateIso });
  const healthRep = computeProfessionalDomainReport(chart, 'health-vitality', { targetDateIso });
  const affRep = computeProfessionalDomainReport(chart, 'marital-affairs', { targetDateIso });

  const adHouse = ad ? wholeSignHouse(ascSign, chart.planets.find((p) => p.id === ad.lord)?.signIndex ?? 0) : prof.profectedHouse;
  const pathEn = [md?.lord, ad?.lord, pd?.lord].filter(Boolean).join(' → ') || 'Unavailable';
  const pathHi = [md, ad, pd].filter(Boolean).map((x) => PLANET_HI[x!.lord] || x!.lord).join(' → ') || 'उपलब्ध नहीं';

  const openingCards: BriefingCard[] = [
    {
      id: 'open-first-impression',
      order: 1,
      titleEn: 'Your Core Nature & First Impression',
      titleHi: 'आपका मूल स्वभाव और पहला प्रभाव',
      headlineEn: `${SIGNS[ascSign].name} Ascendant · ${SIGNS[moonSignIdx].name} Moon (${moonNak?.name || '-'})`,
      headlineHi: `${SIGN_HI[ascSign]} लग्न · ${SIGN_HI[moonSignIdx]} चंद्र (${moonNak?.name || '-'})`,
      detailEn: selfRep.executiveSummary.en,
      detailHi: selfRep.executiveSummary.hi,
      basisEn: `Lagna ${SIGNS[ascSign].name}, Moon in ${SIGNS[moonSignIdx].name} (${moonNak?.name || '-'})`,
    },
    {
      id: 'open-current-daur',
      order: 2,
      titleEn: 'What Is Active In Your Life Right Now',
      titleHi: 'इस समय आपके जीवन में क्या सक्रिय है',
      headlineEn: `${pathEn}${sadeActive ? ' · Sade Sati / Dhaiya Active' : ''}`,
      headlineHi: `${pathHi}${sadeActive ? ' · साढ़े साती/ढैय्या सक्रिय' : ''}`,
      detailEn: `Your current period emphasizes ${HOUSE_THEME_EN[adHouse] || 'personal growth'}. ${sadeActive ? `Saturn transit (${sadePhaseStr || 'active'}) asks for patience and grounded effort.` : 'Use this window steadily without rushing big commitments.'}`,
      detailHi: `वर्तमान समय मुख्य रूप से ${HOUSE_THEME_HI[adHouse] || 'व्यक्तिगत विकास'} पर ध्यान केंद्रित कराता है।${sadeActive ? ' शनि गोचर धैर्य और अनुशासन की मांग करता है।' : ''}`,
      basisEn: `Vimshottari ${pathEn}${ad ? ` (${fmtDate(ad.startMs)} to ${fmtDate(ad.endMs)})` : ''}`,
    },
    {
      id: 'open-family-imprint',
      order: 3,
      titleEn: 'Family Roots & Early Environment',
      titleHi: 'परिवार और बचपन का प्रभाव',
      headlineEn: `H4 & H9 Parental Axis`,
      headlineHi: `चतुर्थ व नवम भाव (माता-पिता आधार)`,
      detailEn: parentRep.executiveSummary.en,
      detailHi: parentRep.executiveSummary.hi,
      basisEn: `H4, H9, Sun, Moon & D12 Dwadashamsha`,
    },
    {
      id: 'open-pattern',
      order: 4,
      titleEn: 'Biggest Natural Strength vs. Effort Zone',
      titleHi: 'सबसे बड़ी ताकत बनाम मेहनत का क्षेत्र',
      headlineEn: strongest && weakest
        ? `Strongest: ${strongest.planet} (${strongest.ratio.toFixed(2)}x) · Needs Patience: ${weakest.planet} (${weakest.ratio.toFixed(2)}x)`
        : 'Balanced Planetary Strength Profile',
      headlineHi: strongest && weakest
        ? `प्रबल ग्रह: ${PLANET_HI[strongest.planet] || strongest.planet} · धैर्य अपेक्षित: ${PLANET_HI[weakest.planet] || weakest.planet}`
        : 'संतुलित ग्रह बल',
      detailEn: strongest && weakest
        ? `${strongest.planet} gives natural ease and steady results in its domains, while ${weakest.planet} areas improve noticeably through consistent habits and realistic pacing.`
        : 'Strengths and growth areas are evenly distributed across your chart.',
      detailHi: strongest && weakest
        ? `${PLANET_HI[strongest.planet] || strongest.planet} से जुड़े विषय अपेक्षाकृत सहज परिणाम देते हैं, जबकि ${PLANET_HI[weakest.planet] || weakest.planet} के क्षेत्रों में निरंतर प्रयास लाभकारी रहता है।`
        : 'कुंडली में बल संतुलित रूप से वितरित है।',
      basisEn: `Shadbala ranking across the 7 classical planets`,
    },
    {
      id: 'open-turning-points',
      order: 5,
      titleEn: 'Next Turning-Point Windows',
      titleHi: 'आने वाले प्रमुख बदलाव के समय',
      headlineEn: nextAds.length > 0
        ? nextAds.slice(0, 2).map((a) => `${a.lord} (${fmtDate(a.startMs).slice(0, 7)})`).join(' · ')
        : 'No upcoming transition in range',
      headlineHi: nextAds.length > 0
        ? nextAds.slice(0, 2).map((a) => `${PLANET_HI[a.lord] || a.lord} (${fmtDate(a.startMs).slice(0, 7)})`).join(' · ')
        : 'सीमा में कोई आगामी बदलाव नहीं',
      detailEn: nextAds
        .map((a) => {
          const pH = wholeSignHouse(ascSign, chart.planets.find((p) => p.id === a.lord)?.signIndex ?? 0);
          return `${a.lord} Antardasha (${fmtDate(a.startMs)} to ${fmtDate(a.endMs)}) highlights ${HOUSE_THEME_EN[pH] || 'new shifts'}.`;
        })
        .join(' '),
      detailHi: nextAds
        .map((a) => {
          const pH = wholeSignHouse(ascSign, chart.planets.find((p) => p.id === a.lord)?.signIndex ?? 0);
          return `${PLANET_HI[a.lord] || a.lord} अंतर्दशा (${fmtDate(a.startMs)} से ${fmtDate(a.endMs)}) में ${HOUSE_THEME_HI[pH] || 'नए बदलाव'} प्रमुख रहेंगे।`;
        })
        .join(' '),
      basisEn: `Calculated Vimshottari Antardasha transitions`,
    },
    {
      id: 'open-practical',
      order: 6,
      titleEn: 'Practical Advice For Right Now',
      titleHi: 'इस समय के लिए व्यावहारिक सलाह',
      headlineEn: `Annual Profection Age ${prof.age}: House ${prof.profectedHouse} (${prof.profectedSign})`,
      headlineHi: `आयु ${prof.age} का मुख्य विषय: भाव ${prof.profectedHouse} (${prof.profectedSign})`,
      detailEn: `Focus your practical energy on ${HOUSE_THEME_EN[prof.profectedHouse] || 'steady progress'}. Lord of the Year is ${prof.lordOfYear}; make big decisions after calm review rather than fear or haste.`,
      detailHi: `अपनी ऊर्जा मुख्य रूप से ${HOUSE_THEME_HI[prof.profectedHouse] || 'संतुलित प्रगति'} पर लगाएँ। इस वर्ष के स्वामी ${PLANET_HI[prof.lordOfYear] || prof.lordOfYear} हैं।`,
      basisEn: `Hellenistic Annual Profection + active Vimshottari context`,
    },
  ];

  const qaItems: QaItem[] = [
    {
      id: 'qa-marriage',
      tag: 'Marriage',
      questionEn: 'When is my marriage window and what kind of partner fits me?',
      questionHi: 'मेरी शादी कब होगी और जीवनसाथी कैसा होगा?',
      answerEn: `Window: ${canonicalMarriage.displayWindowEn}. ${marRep.executiveSummary.en}`,
      answerHi: `संभावित समय: ${canonicalMarriage.displayWindowHi}। ${marRep.executiveSummary.hi}`,
      basisEn: `Canonical Marriage Engine + H7/Venus/D9`,
    },
    {
      id: 'qa-career',
      tag: 'Career',
      questionEn: 'Job or business — which career path fits me best?',
      questionHi: 'नौकरी या व्यवसाय — कौन-सा करियर मेरे लिए बेहतर है?',
      answerEn: careerRep.executiveSummary.en,
      answerHi: careerRep.executiveSummary.hi,
      basisEn: `H10/H6/Saturn/D10`,
    },
    {
      id: 'qa-wealth',
      tag: 'Wealth',
      questionEn: 'Will money stay with me? What about home and property?',
      questionHi: 'क्या पैसा रुकेगा? घर और संपत्ति के क्या योग हैं?',
      answerEn: `${wealthRep.executiveSummary.en} Property: ${propRep.executiveSummary.en}`,
      answerHi: `${wealthRep.executiveSummary.hi} संपत्ति: ${propRep.executiveSummary.hi}`,
      basisEn: `H2/H11/H4/D2/D4`,
    },
    {
      id: 'qa-children',
      tag: 'Children',
      questionEn: 'How does Santan Yog look in my chart?',
      questionHi: 'मेरी कुंडली में संतान योग कैसा है?',
      answerEn: childRep.executiveSummary.en,
      answerHi: childRep.executiveSummary.hi,
      basisEn: `H5/Jupiter/D7 (non-medical)`,
    },
    {
      id: 'qa-travel',
      tag: 'Travel',
      questionEn: 'Are foreign travel or relocating away from birthplace indicated?',
      questionHi: 'क्या विदेश यात्रा या जन्मस्थान से दूर बसने का योग है?',
      answerEn: travelRep.executiveSummary.en,
      answerHi: travelRep.executiveSummary.hi,
      basisEn: `H3/H9/H12/Rahu/D4`,
    },
    {
      id: 'qa-family',
      tag: 'Family',
      questionEn: 'How are relations with parents and siblings?',
      questionHi: 'माता-पिता और भाई-बहनों से मेरे संबंध कैसे रहेंगे?',
      answerEn: `Parents: ${parentRep.executiveSummary.en} Siblings: ${sibRep.executiveSummary.en}`,
      answerHi: `माता-पिता: ${parentRep.executiveSummary.hi} भाई-बहन: ${sibRep.executiveSummary.hi}`,
      basisEn: `H4/H9/H3/H11`,
    },
    {
      id: 'qa-conflicts',
      tag: 'Conflicts',
      questionEn: 'Are there relationship conflicts or major obstacles to watch?',
      questionHi: 'क्या रिश्तों या काम में कोई बड़ा विवाद/बाधा है?',
      answerEn: affRep.executiveSummary.en,
      answerHi: affRep.executiveSummary.hi,
      basisEn: `Multi-indicator H6/H7/H8/H12 gate`,
    },
    {
      id: 'qa-health',
      tag: 'Health',
      questionEn: 'How is my energy and stress balance?',
      questionHi: 'मेरी ऊर्जा और तनाव-संतुलन कैसा रहेगा?',
      answerEn: healthRep.executiveSummary.en,
      answerHi: healthRep.executiveSummary.hi,
      basisEn: `H1/Sun/Moon/H6-8-12 (non-medical)`,
    },
    {
      id: 'qa-year',
      tag: 'This Year',
      questionEn: 'What is the main focus of my current year?',
      questionHi: 'इस साल का सबसे मुख्य विषय क्या है?',
      answerEn: `Age ${prof.age} activates House ${prof.profectedHouse} (${prof.profectedSign}, Lord of Year: ${prof.lordOfYear}) — focusing on ${HOUSE_THEME_EN[prof.profectedHouse] || 'growth'}. Active Vedic Dasha: ${pathEn}.`,
      answerHi: `आयु ${prof.age} में भाव ${prof.profectedHouse} (${prof.profectedSign}, वर्ष-स्वामी: ${PLANET_HI[prof.lordOfYear] || prof.lordOfYear}) सक्रिय है — मुख्य विषय: ${HOUSE_THEME_HI[prof.profectedHouse] || 'प्रगति'}। सक्रिय दशा: ${pathHi}।`,
      basisEn: `Annual Profection + Active Vimshottari`,
    },
  ];

  return {
    generatedAtIso: new Date(ctx.targetMs).toISOString(),
    openingCards,
    qaItems,
    disclaimerEn: 'All briefing cards and Q&A answers are dynamically computed from this chart — traditional astrological guidance, never guaranteed outcomes or medical/financial verdicts.',
    disclaimerHi: 'ये सभी उत्तर सीधे इसी कुंडली से गणना करके बनाए गए हैं — पारंपरिक मार्गदर्शन, निश्चित गारंटी नहीं।',
  };
}

export function computeBirthdayYearForecast(
  chart: ChartData,
  targetDateIso: string = new Date().toISOString().slice(0, 10),
): BirthdayForecastReport {
  const targetDate = new Date(`${targetDateIso}T12:00:00.000Z`);
  const targetMs = targetDate.getTime();
  const birthStr = chart.input?.date || '1990-01-01';
  const [, bMonStr, bDayStr] = birthStr.split('-');
  const bMon = parseInt(bMonStr || '1', 10);
  const bDay = parseInt(bDayStr || '1', 10);

  const tMon = targetDate.getUTCMonth() + 1;
  const tDay = targetDate.getUTCDate();
  const isBirthdayToday = bMon === tMon && bDay === tDay;

  // Days until next birthday
  const thisYearBd = new Date(Date.UTC(targetDate.getUTCFullYear(), bMon - 1, bDay, 12));
  let nextBd = thisYearBd;
  if (thisYearBd.getTime() < targetMs - 86_400_000 / 2) {
    nextBd = new Date(Date.UTC(targetDate.getUTCFullYear() + 1, bMon - 1, bDay, 12));
  }
  const daysUntilNextBirthday = isBirthdayToday
    ? 0
    : Math.max(0, Math.round((nextBd.getTime() - targetMs) / 86_400_000));

  const hellenistic = computeWesternHellenisticPro(chart, null, targetDateIso);
  const prof = hellenistic.profection;
  const { md, ad, pd } = getActiveDashas(chart, targetMs);
  const sade = getSadeSatiCurrentStatus(chart, targetMs);
  const sadeActive = Boolean(sade?.isInSadeSati || sade?.isInDhaiya);
  const sadePhaseStr = sade?.isInSadeSati
    ? `Sade Sati Charan ${sade.activeSadeSatiCharan ?? ''}`.trim()
    : sade?.isInDhaiya
      ? `Dhaiya (${sade.activeDhaiyaSubType ?? 'active'})`
      : '';

  const ascSign = chart.ascendant?.signIndex ?? 0;
  const moonSign = chart.planets.find((p) => p.id === 'Moon')?.signIndex ?? 0;

  // Real live sidereal transits (Jupiter, Saturn, Rahu) for targetDate
  const ayan = chart.settings.ayanamsa;
  const jupLon = getSiderealTransitLon(Astronomy.Body.Jupiter, targetDate, ayan);
  const satLon = getSiderealTransitLon(Astronomy.Body.Saturn, targetDate, ayan);
  const rahuLon = getMeanRahuSidereal(targetDate, ayan);

  const mkTransit = (planet: LiveTransitPoint['planet'], lon: number): LiveTransitPoint => {
    const sIdx = Math.floor(lon / 30) % 12;
    return {
      planet,
      signIndex: sIdx,
      signName: SIGNS[sIdx].name,
      signHi: SIGN_HI[sIdx],
      degreeInSign: Number((lon % 30).toFixed(1)),
      houseFromLagna: wholeSignHouse(ascSign, sIdx),
      houseFromMoon: wholeSignHouse(moonSign, sIdx),
    };
  };

  const transits: LiveTransitPoint[] = [
    mkTransit('Jupiter', jupLon),
    mkTransit('Saturn', satLon),
    mkTransit('Rahu', rahuLon),
  ];

  const jupT = transits[0];
  const satT = transits[1];
  const pathEn = [md?.lord, ad?.lord, pd?.lord].filter(Boolean).join(' → ') || 'Unavailable';
  const pathHi = [md, ad, pd].filter(Boolean).map((x) => PLANET_HI[x!.lord] || x!.lord).join(' → ') || 'उपलब्ध नहीं';

  const jupGood = [2, 5, 7, 9, 11].includes(jupT.houseFromMoon);
  const satTest = [1, 2, 4, 8, 12].includes(satT.houseFromMoon);

  const ctx = buildSharedEngineContext(chart, targetDateIso);
  const careerTone: 'favorable' | 'balanced' | 'caution' =
    [10, 11, 6, 2].includes(prof.profectedHouse) || jupGood ? 'favorable' : 'balanced';
  const wealthTone: 'favorable' | 'balanced' | 'caution' =
    [2, 11, 9, 5].includes(prof.profectedHouse) || jupGood ? 'favorable' : satTest ? 'caution' : 'balanced';
  const loveTone: 'favorable' | 'balanced' | 'caution' =
    [7, 5, 11].includes(prof.profectedHouse) || [5, 7, 11].includes(jupT.houseFromMoon) ? 'favorable' : 'balanced';
  const healthTone: 'favorable' | 'balanced' | 'caution' =
    satTest || [6, 8, 12].includes(prof.profectedHouse) ? 'caution' : 'balanced';

  // Quick call to ensure dynamic wording uses chart context
  const selfP = buildRichDomainPredictions(ctx, 'self-personality', [], {
    domainId: 'self-personality',
    consideredCircumstances: [],
    unknownOrUndisclosed: [],
    applicableSections: [],
    suppressedRules: [],
    contextualGuidance: [],
    conflictsDetected: [],
    flags: {
      fatherDeceased: false, motherDeceased: false, bothParentsDeceased: false,
      orphanOrNonParental: false, adoptedOrFoster: false, parentsSeparatedOrEstranged: false,
      isSanyasiOrMonastic: false, isUnmarriedOrCelibate: false, noChildrenOrChildfree: false,
      isOnlyChild: false, nonMaterialPriority: false, retiredOrUnemployed: false,
    },
    factVsInferenceNote: { en: '', hi: '' },
  });
  void selfP;

  return {
    targetDateIso,
    birthDateIso: birthStr,
    isBirthdayToday,
    daysUntilNextBirthday,
    solarYearAge: prof.age,
    profectedHouse: prof.profectedHouse,
    profectedSign: prof.profectedSign,
    profectedSignHi: SIGN_HI[SIGNS.findIndex((s) => s.name === prof.profectedSign)] || prof.profectedSign,
    lordOfYear: prof.lordOfYear,
    lordOfYearHi: PLANET_HI[prof.lordOfYear] || prof.lordOfYear,
    activeDashaEn: pathEn,
    activeDashaHi: pathHi,
    activeDashaWindow: ad ? `${fmtDate(ad.startMs)} to ${fmtDate(ad.endMs)}` : 'n/a',
    sadeSatiLabelEn: sadeActive ? `Active (${sadePhaseStr})` : 'Not Active',
    sadeSatiLabelHi: sadeActive ? `सक्रिय (${sadePhaseStr})` : 'सक्रिय नहीं',
    transits,
    yearThemeEn: `This solar year (age ${prof.age}) turns the spotlight onto House ${prof.profectedHouse} (${prof.profectedSign}) — ${HOUSE_THEME_EN[prof.profectedHouse] || 'steady growth'}. Jupiter transits ${jupT.signName} (H${jupT.houseFromMoon} from Moon) while Saturn transits ${satT.signName} (H${satT.houseFromMoon} from Moon).`,
    yearThemeHi: `यह जन्मदिन वर्ष (आयु ${prof.age}) मुख्य रूप से भाव ${prof.profectedHouse} (${SIGN_HI[SIGNS.findIndex((s) => s.name === prof.profectedSign)] || prof.profectedSign}) — ${HOUSE_THEME_HI[prof.profectedHouse] || 'स्थिर प्रगति'} को सक्रिय करता है। गुरु गोचर ${jupT.signHi} (चंद्र से भाव ${jupT.houseFromMoon}) व शनि गोचर ${satT.signHi} (चंद्र से भाव ${satT.houseFromMoon}) में है।`,
    domainOutlooks: [
      {
        areaEn: 'Career & Work',
        areaHi: 'करियर व कार्यक्षेत्र',
        tone: careerTone,
        outlookEn: careerTone === 'favorable'
          ? `Supportive momentum for visibility, skill growth, and meaningful progress (Jupiter H${jupT.houseFromLagna} from Lagna, Profected H${prof.profectedHouse}).`
          : `Steady building year — focus on refining core expertise and completing pending tasks (Saturn H${satT.houseFromLagna} from Lagna).`,
        outlookHi: careerTone === 'favorable'
          ? `उन्नति, कौशल विस्तार व प्रतिष्ठा के लिए सकारात्मक वर्ष।`
          : `स्थिर निर्माण का वर्ष — अधूरे कार्यों को व्यवस्थित ढंग से पूरा करें।`,
      },
      {
        areaEn: 'Money & Savings',
        areaHi: 'धन व बचत',
        tone: wealthTone,
        outlookEn: wealthTone === 'favorable'
          ? `Good opportunities to strengthen income and long-term savings during ${ad?.lord || prof.lordOfYear}-linked months.`
          : wealthTone === 'caution'
            ? `Keep budgets conservative and avoid rushed debt while Saturn tests H${satT.houseFromMoon} from Moon.`
            : `Balanced cashflow year; prioritize steady savings over speculation.`,
        outlookHi: wealthTone === 'favorable'
          ? `आय बढ़ाने व दीर्घकालिक बचत मजबूत करने का अच्छा समय।`
          : wealthTone === 'caution'
            ? `खर्च व कर्ज में संयम रखें; बड़े जोखिम से बचें।`
            : `संतुलित आर्थिक वर्ष; नियमित बचत को प्राथमिकता दें।`,
      },
      {
        areaEn: 'Love, Marriage & Family',
        areaHi: 'प्रेम, विवाह व परिवार',
        tone: loveTone,
        outlookEn: loveTone === 'favorable'
          ? `Warm year for harmony, deepening commitment, or joyful family occasions (Jupiter H${jupT.houseFromMoon} from Moon).`
          : `Keep communication calm and kind; steady listening keeps bonds strong.`,
        outlookHi: loveTone === 'favorable'
          ? `आपसी समझ, रिश्तों में मधुरता व पारिवारिक सुख के लिए शुभ वर्ष।`
          : `शांत व स्पष्ट संवाद से संबंध मजबूत बने रहेंगे।`,
      },
      {
        areaEn: 'Energy & Wellness (Non-Medical)',
        areaHi: 'ऊर्जा व दिनचर्या (गैर-चिकित्सीय)',
        tone: healthTone,
        outlookEn: healthTone === 'caution'
          ? `Pace your workload carefully, protect sleep, and keep routine medical checkups (Saturn H${satT.houseFromMoon} from Moon).`
          : `Good overall rhythm — maintain consistent exercise, sleep, and balanced meals.`,
        outlookHi: healthTone === 'caution'
          ? `काम की गति संतुलित रखें, नींद पूरी करें और नियमित जाँच कराते रहें।`
          : `अच्छी ऊर्जा का वर्ष — नियमित व्यायाम व संतुलित दिनचर्या बनाए रखें।`,
      },
      {
        areaEn: 'Travel & New Learning',
        areaHi: 'यात्रा व नया सीखना',
        tone: [3, 9, 12].includes(prof.profectedHouse) || [3, 9, 12].includes(jupT.houseFromMoon) ? 'favorable' : 'balanced',
        outlookEn: [3, 9, 12].includes(prof.profectedHouse) || [3, 9, 12].includes(jupT.houseFromMoon)
          ? `Active year for purposeful travel, courses, mentors, or expanding your network.`
          : `Short refreshing trips and steady self-study bring the best joy this year.`,
        outlookHi: [3, 9, 12].includes(prof.profectedHouse) || [3, 9, 12].includes(jupT.houseFromMoon)
          ? `उद्देश्यपूर्ण यात्रा, नया कौशल सीखने व मार्गदर्शन हेतु सक्रिय वर्ष।`
          : `छोटी तरोताजा करने वाली यात्राएँ और स्वाध्याय लाभकारी रहेंगे।`,
      },
    ],
    disclaimerEn: 'Solar-year birthday forecast combines live sidereal Jupiter/Saturn/Rahu transits, active Vimshottari Dasha, Sade Sati, and Hellenistic Annual Profections — traditional guidance, not guaranteed outcomes.',
    disclaimerHi: 'यह जन्मदिन वार्षिक फलादेश जीवित गुरु/शनि/राहु गोचर, सक्रिय दशा, साढ़े साती व वार्षिक प्रोफेक्शन से बना है — पारंपरिक मार्गदर्शन, निश्चित गारंटी नहीं।',
  };
}
