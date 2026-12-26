/**
 * Canonical Marriage Timing & Promise Engine (Single Source of Truth)
 *
 * Separates:
 *   1. Marriage Promise (favorable / mixed / delayed / challenging / insufficient_evidence)
 *   2. Delay vs Obstacle Factors (distinct from denial)
 *   3. Calculated Vimshottari MD/AD Activation Windows (NO arbitrary fixed age fallbacks!)
 *
 * When chart/Dasha evidence is missing or does not produce a qualifying period,
 * returns `timingStatus: 'timing_unavailable'` with explicit "Timing Unavailable".
 */

import { SIGNS } from '../constants';
import { computeCharaKarakas } from '../jaimini';
import type { ChartData, NineGrahaId, SevenPlanetId } from '../types';

export type MarriagePromiseStatus =
  | 'favorable'
  | 'mixed'
  | 'delayed'
  | 'challenging'
  | 'insufficient_evidence';

export type MarriageTimingStatus = 'calculated_window' | 'timing_unavailable';

export interface CanonicalMarriageWindow {
  mdLord: NineGrahaId;
  adLord: NineGrahaId;
  startYear: number;
  endYear: number;
  ageStart: number;
  ageEnd: number;
  matchedRoles: string[];
  reasonEn: string;
  reasonHi: string;
}

export interface CanonicalMarriageTimingResult {
  promise: MarriagePromiseStatus;
  timingStatus: MarriageTimingStatus;
  upapadaLagnaSign: string;
  upapadaLord: SevenPlanetId;
  daraKaraka: NineGrahaId;
  seventhLord: SevenPlanetId | null;
  supportingFactorsEn: string[];
  supportingFactorsHi: string[];
  delayFactorsEn: string[];
  delayFactorsHi: string[];
  obstaclesEn: string[];
  obstaclesHi: string[];
  dashaWindows: CanonicalMarriageWindow[];
  primaryWindow: CanonicalMarriageWindow | null;
  displayWindowEn: string;
  displayWindowHi: string;
  sourceGrade: 'C';
  sourceVerified: false;
  limitationsEn: string;
  limitationsHi: string;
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

const MS_PER_YEAR = 365.2425 * 86_400_000;

export function computeCanonicalMarriageTiming(chart: ChartData): CanonicalMarriageTimingResult {
  const planets = chart.planets || [];
  const ascSign = chart.ascendant?.signIndex;

  if (typeof ascSign !== 'number' || planets.length < 7) {
    return {
      promise: 'insufficient_evidence',
      timingStatus: 'timing_unavailable',
      upapadaLagnaSign: 'Unavailable',
      upapadaLord: 'Venus',
      daraKaraka: 'Venus',
      seventhLord: null,
      supportingFactorsEn: [],
      supportingFactorsHi: [],
      delayFactorsEn: [],
      delayFactorsHi: [],
      obstaclesEn: [],
      obstaclesHi: [],
      dashaWindows: [],
      primaryWindow: null,
      displayWindowEn: 'Timing Unavailable (insufficient planetary chart data)',
      displayWindowHi: 'समय उपलब्ध नहीं (जन्मकुंडली का पर्याप्त ग्रह डेटा अनुपलब्ध)',
      sourceGrade: 'C',
      sourceVerified: false,
      limitationsEn: 'Incomplete chart data prevents canonical marriage promise and timing evaluation.',
      limitationsHi: 'अपूर्ण कुंडली डेटा के कारण प्रामाणिक विवाह विचार एवं समय-निर्धारण संभव नहीं है।',
    };
  }

  const h7Sign = (ascSign + 6) % 12;
  const h7LordId = SIGNS[h7Sign].lord as SevenPlanetId;
  const h7Lord = planets.find((p) => p.id === h7LordId);
  const venus = planets.find((p) => p.id === 'Venus');
  const jupiter = planets.find((p) => p.id === 'Jupiter');
  const saturn = planets.find((p) => p.id === 'Saturn');
  const rahu = planets.find((p) => p.id === 'Rahu');
  const ketu = planets.find((p) => p.id === 'Ketu');

  // Upapada Lagna (Arudha of 12th house)
  const h12Sign = (ascSign + 11) % 12;
  const h12LordId = SIGNS[h12Sign].lord as SevenPlanetId;
  const h12Lord = planets.find((p) => p.id === h12LordId);
  const h12Dist = h12Lord ? ((h12Lord.signIndex - h12Sign + 12) % 12) : 0;
  let ulSign = (h12Sign + h12Dist * 2) % 12;
  if (ulSign === h12Sign || ulSign === (h12Sign + 6) % 12) {
    ulSign = (ulSign + 9) % 12;
  }
  const ulLordId = SIGNS[ulSign].lord as SevenPlanetId;

  // Jaimini Dara Karaka (DK)
  const charaKarakas = computeCharaKarakas(chart);
  const dkRow = charaKarakas.find((k) => k.role === 'DK');
  const daraKaraka: NineGrahaId = (dkRow?.planet as NineGrahaId) || 'Venus';

  const supportingFactorsEn: string[] = [];
  const supportingFactorsHi: string[] = [];
  const delayFactorsEn: string[] = [];
  const delayFactorsHi: string[] = [];
  const obstaclesEn: string[] = [];
  const obstaclesHi: string[] = [];

  if (h7Lord && ['Exalted', 'Own Sign', 'Moolatrikona'].includes(h7Lord.dignity)) {
    supportingFactorsEn.push(`7th lord ${h7LordId} holds strong dignity (${h7Lord.dignity}).`);
    supportingFactorsHi.push(`सप्तमेश ${PLANET_HI[h7LordId]} सबल अवस्था (${h7Lord.dignity}) में है।`);
  }
  if (venus && ['Exalted', 'Own Sign', 'Moolatrikona'].includes(venus.dignity)) {
    supportingFactorsEn.push(`Natural significator Venus is dignified (${venus.dignity}).`);
    supportingFactorsHi.push(`विवाह कारक शुक्र बलवान (${venus.dignity}) है।`);
  }
  if (jupiter && [1, 5, 7, 9, 11].includes(jupiter.rasiHouseNumber)) {
    supportingFactorsEn.push(`Jupiter supports marriage axis from House ${jupiter.rasiHouseNumber}.`);
    supportingFactorsHi.push(`देवगुरु बृहस्पति भाव ${jupiter.rasiHouseNumber} से विवाह अक्ष को समर्थन दे रहे हैं।`);
  }

  // Delay factors (distinct from denial!)
  if (saturn && [1, 5, 7, 10].includes(saturn.rasiHouseNumber)) {
    delayFactorsEn.push(`Saturn influences 7th house from House ${saturn.rasiHouseNumber} (patience / mature timing).`);
    delayFactorsHi.push(`शनि भाव ${saturn.rasiHouseNumber} से सप्तम को प्रभावित करता है (धैर्य व परिपक्व समय)।`);
  }
  if (saturn && h7Lord && saturn.signIndex === h7Lord.signIndex) {
    delayFactorsEn.push(`Saturn conjoins 7th lord ${h7LordId}.`);
    delayFactorsHi.push(`शनि सप्तमेश ${PLANET_HI[h7LordId]} के साथ युत है।`);
  }
  if (jupiter && jupiter.isRetrograde && jupiter.rasiHouseNumber === 7) {
    delayFactorsEn.push('Retrograde Jupiter in 7th can pause early decisions.');
    delayFactorsHi.push('सप्तम में वक्री गुरु प्रारंभिक निर्णय में ठहराव दे सकता है।');
  }

  // Obstacles (never presented as absolute denial)
  if (h7Lord && h7Lord.dignity === 'Debilitated') {
    obstaclesEn.push(`7th lord ${h7LordId} is debilitated (check Neechabhanga & D9 support).`);
    obstaclesHi.push(`सप्तमेश ${PLANET_HI[h7LordId]} नीच राशि में है (नीचभंग व D9 समर्थन अवश्य जाँचें)।`);
  }
  if (venus && venus.isCombust) {
    obstaclesEn.push('Venus is combust — relationship clarity benefits from patience.');
    obstaclesHi.push('शुक्र अस्त है — रिश्तों में स्पष्टता व धैर्य अपेक्षित है।');
  }
  if (rahu && rahu.rasiHouseNumber === 7) {
    obstaclesEn.push('Rahu occupies 7th house — unconventional expectations or timing shifts possible.');
    obstaclesHi.push('सप्तम भाव में राहु — अपरंपरागत अपेक्षाएँ अथवा समय में परिवर्तन संभव।');
  }
  if (ketu && ketu.rasiHouseNumber === 7) {
    obstaclesEn.push('Ketu occupies 7th house — requires clear communication and mutual space.');
    obstaclesHi.push('सप्तम भाव में केतु — पारस्परिक संवाद व संवेदनशील संतुलन आवश्यक।');
  }

  const promise: MarriagePromiseStatus =
    delayFactorsEn.length >= 2 && obstaclesEn.length >= 1
      ? 'delayed'
      : obstaclesEn.length >= 2 && supportingFactorsEn.length === 0
        ? 'challenging'
        : supportingFactorsEn.length >= 2 && obstaclesEn.length === 0
          ? 'favorable'
          : delayFactorsEn.length >= 1
            ? 'delayed'
            : 'mixed';

  // Build actual Vimshottari MD/AD activation windows (adult range >= 18 and <= 65; NO hardcoded fallback!)
  const birthMs = chart.utcMs;
  const triggerPlanets = new Set<NineGrahaId>([h7LordId, 'Venus', 'Jupiter', ulLordId, daraKaraka]);
  const dashaWindows: CanonicalMarriageWindow[] = [];

  for (const md of chart.vimshottari || []) {
    for (const ad of md.children || []) {
      const ageStart = (ad.startMs - birthMs) / MS_PER_YEAR;
      const ageEnd = (ad.endMs - birthMs) / MS_PER_YEAR;
      if (ageEnd < 18 || ageStart > 65) continue;

      const matchedRoles: string[] = [];
      const checkLord = (p: NineGrahaId, prefix: string) => {
        if (p === h7LordId) matchedRoles.push(`${prefix}: 7th Lord (${p})`);
        if (p === 'Venus') matchedRoles.push(`${prefix}: Venus (Karaka)`);
        if (p === 'Jupiter') matchedRoles.push(`${prefix}: Jupiter`);
        if (p === ulLordId) matchedRoles.push(`${prefix}: UL Lord (${p})`);
        if (p === daraKaraka) matchedRoles.push(`${prefix}: Dara Karaka (${p})`);
      };
      checkLord(md.lord as NineGrahaId, 'MD');
      checkLord(ad.lord as NineGrahaId, 'AD');

      const bothActive =
        triggerPlanets.has(md.lord as NineGrahaId) && triggerPlanets.has(ad.lord as NineGrahaId);
      if (!bothActive && matchedRoles.length < 2) continue;

      const startYear = new Date(ad.startMs).getUTCFullYear();
      const endYear = new Date(ad.endMs).getUTCFullYear();
      dashaWindows.push({
        mdLord: md.lord as NineGrahaId,
        adLord: ad.lord as NineGrahaId,
        startYear,
        endYear,
        ageStart: Math.max(0, Math.round(ageStart * 10) / 10),
        ageEnd: Math.max(0, Math.round(ageEnd * 10) / 10),
        matchedRoles,
        reasonEn: `${md.lord}–${ad.lord} MD/AD activates ${matchedRoles.join(', ')}`,
        reasonHi: `${PLANET_HI[md.lord] || md.lord}–${PLANET_HI[ad.lord] || ad.lord} महादशा/अंतर्दशा विवाह कारकों को सक्रिय करती है`,
      });
    }
  }

  const primaryWindow = dashaWindows[0] ?? null;
  const timingStatus: MarriageTimingStatus = primaryWindow ? 'calculated_window' : 'timing_unavailable';
  const displayWindowEn = primaryWindow
    ? `${primaryWindow.startYear}–${primaryWindow.endYear} (${primaryWindow.mdLord}–${primaryWindow.adLord} MD/AD; no fixed age guarantee)`
    : 'Timing Unavailable — no qualifying Vimshottari MD/AD activation matched (verify D9 & transits)';
  const displayWindowHi = primaryWindow
    ? `${primaryWindow.startYear}–${primaryWindow.endYear} (${PLANET_HI[primaryWindow.mdLord] || primaryWindow.mdLord}–${PLANET_HI[primaryWindow.adLord] || primaryWindow.adLord} दशा; निश्चित आयु गारंटी नहीं)`
    : 'समय उपलब्ध नहीं — कोई स्पष्ट विंशोत्तरी दशा-अंतर्दशा मेल नहीं खाई (D9 व गोचर की जाँच करें)';

  return {
    promise,
    timingStatus,
    upapadaLagnaSign: SIGNS[ulSign].name,
    upapadaLord: ulLordId,
    daraKaraka,
    seventhLord: h7LordId,
    supportingFactorsEn,
    supportingFactorsHi,
    delayFactorsEn,
    delayFactorsHi,
    obstaclesEn,
    obstaclesHi,
    dashaWindows: dashaWindows.slice(0, 6),
    primaryWindow,
    displayWindowEn,
    displayWindowHi,
    sourceGrade: 'C',
    sourceVerified: false,
    limitationsEn:
      'Composite promise/delay synthesis is heuristic (Grade C). Actual marriage timing requires cross-checking D9 Navamsha, active transits (including Jupiter–Saturn double transit), and personal life context.',
    limitationsHi:
      'यह समन्वय एक पारंपरिक संकेतांक (Grade C) है। वास्तविक विवाह समय हेतु नवांश (D9), सक्रिय गोचर (गुरु-शनि दोहरा गोचर) व व्यावहारिक परिस्थितियों का मिलान आवश्यक है।',
  };
}
