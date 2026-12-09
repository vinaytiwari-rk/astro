import type { AyanamsaId, NodeMode } from '../../astro/types';
import { computeMediniSamvatsara, computeMediniSnapshot } from '../astronomy/mediniCalculationEngine';
import { evaluateArghaAndTejiMandi } from '../classical/mediniArghaTejiMandiEngine';
import { evaluateMediniBookRulebook } from '../classical/mediniBookRulebookEngine';
import { computeMediniMeteorologyReport } from '../classical/mediniMeteorologyEngine';
import { computeNewMoonDiwaliReport } from '../classical/knRaoMundaneEngine';
import { computeLiveSkyRadar } from '../classical/liveSkyRadarEngine';
import { evaluateMundaneChartDiagnostics } from '../classical/mundaneChartDiagnostics';
import { computeSarvatobhadraReport } from '../classical/sarvatobhadraEngine';
import {
  buildEventTimeHorizonForecasts,
  computeDynamicDepartmentImpacts,
  computeDynamicGeoImpacts,
} from './mediniEventHorizonEngine';
import {
  computeMonthlyLunationTrigger,
  computeMundaneAstrocartography,
  computeOuterPlanetCycles,
  computeTropicalIngressChart,
} from '../western/westernMundaneEngine';
import {
  evaluateAllIndianStatesAndUts,
  evaluateForeignRelations,
} from './indiaStatesAndDiplomacy';

export type PredictionPolarity = 'positive' | 'mixed' | 'negative';

export interface DetailedDomainPrediction {
  titleEn: string;
  titleHi: string;
  polarity: PredictionPolarity;
  polarityLabelEn: string;
  polarityLabelHi: string;
  detailEn: string;
  detailHi: string;
}

export interface MainCountryMeta {
  countryId: string;
  nameEn: string;
  nameHi: string;
  capital: string;
  lat: number;
  lon: number;
  timezone: string;
  offsetMinutes: number;
  foundationIso: string;
}

export interface SimpleCountryOutlook {
  country: MainCountryMeta;
  daily: {
    overallPolarity: PredictionPolarity;
    moodBadgeEn: string;
    moodBadgeHi: string;
    sections: DetailedDomainPrediction[];
  };
  weekly: {
    overallPolarity: PredictionPolarity;
    moodBadgeEn: string;
    moodBadgeHi: string;
    sections: DetailedDomainPrediction[];
  };
  monthly: {
    overallPolarity: PredictionPolarity;
    lunationWindow: string;
    sections: DetailedDomainPrediction[];
  };
  annual: {
    overallPolarity: PredictionPolarity;
    samvatsaraLabel: string;
    ingressSign: string;
    sections: DetailedDomainPrediction[];
  };
}

export const MAIN_PREDICTION_COUNTRIES: ReadonlyArray<MainCountryMeta> = [
  { countryId: 'IN', nameEn: 'India', nameHi: 'भारत', capital: 'New Delhi', lat: 28.6139, lon: 77.209, timezone: 'Asia/Kolkata', offsetMinutes: 330, foundationIso: '1947-08-15' },
  { countryId: 'US', nameEn: 'United States', nameHi: 'अमेरिका (USA)', capital: 'Washington DC', lat: 38.9072, lon: -77.0369, timezone: 'America/New_York', offsetMinutes: -300, foundationIso: '1776-07-04' },
  { countryId: 'CN', nameEn: 'China', nameHi: 'चीन', capital: 'Beijing', lat: 39.9042, lon: 116.4074, timezone: 'Asia/Shanghai', offsetMinutes: 480, foundationIso: '1949-10-01' },
  { countryId: 'RU', nameEn: 'Russia', nameHi: 'रूस', capital: 'Moscow', lat: 55.7558, lon: 37.6173, timezone: 'Europe/Moscow', offsetMinutes: 180, foundationIso: '1990-06-12' },
  { countryId: 'GB', nameEn: 'United Kingdom', nameHi: 'ब्रिटेन (UK)', capital: 'London', lat: 51.5074, lon: -0.1278, timezone: 'Europe/London', offsetMinutes: 0, foundationIso: '1801-01-01' },
  { countryId: 'PK', nameEn: 'Pakistan', nameHi: 'पाकिस्तान', capital: 'Islamabad', lat: 33.6844, lon: 73.0479, timezone: 'Asia/Karachi', offsetMinutes: 300, foundationIso: '1947-08-14' },
  { countryId: 'JP', nameEn: 'Japan', nameHi: 'जापान', capital: 'Tokyo', lat: 35.6762, lon: 139.6503, timezone: 'Asia/Tokyo', offsetMinutes: 540, foundationIso: '1947-05-03' },
  { countryId: 'DE', nameEn: 'Germany', nameHi: 'जर्मनी', capital: 'Berlin', lat: 52.52, lon: 13.405, timezone: 'Europe/Berlin', offsetMinutes: 60, foundationIso: '1990-10-03' },
  { countryId: 'IL', nameEn: 'Israel', nameHi: 'इज़राइल', capital: 'Jerusalem', lat: 31.7683, lon: 35.2137, timezone: 'Asia/Jerusalem', offsetMinutes: 120, foundationIso: '1948-05-14' },
  { countryId: 'UA', nameEn: 'Ukraine', nameHi: 'यूक्रेन', capital: 'Kyiv', lat: 50.4501, lon: 30.5234, timezone: 'Europe/Kyiv', offsetMinutes: 120, foundationIso: '1991-08-24' },
  { countryId: 'FR', nameEn: 'France', nameHi: 'फ़्रांस', capital: 'Paris', lat: 48.8566, lon: 2.3522, timezone: 'Europe/Paris', offsetMinutes: 60, foundationIso: '1958-10-04' },
  { countryId: 'AU', nameEn: 'Australia', nameHi: 'ऑस्ट्रेलिया', capital: 'Canberra', lat: -35.2809, lon: 149.13, timezone: 'Australia/Sydney', offsetMinutes: 600, foundationIso: '1901-01-01' },
  { countryId: 'BR', nameEn: 'Brazil', nameHi: 'ब्राज़ील', capital: 'Brasília', lat: -15.7975, lon: -47.8919, timezone: 'America/Sao_Paulo', offsetMinutes: -180, foundationIso: '1822-09-07' },
  { countryId: 'SA', nameEn: 'Saudi Arabia', nameHi: 'सऊदी अरब', capital: 'Riyadh', lat: 24.7136, lon: 46.6753, timezone: 'Asia/Riyadh', offsetMinutes: 180, foundationIso: '1932-09-23' },
  { countryId: 'IR', nameEn: 'Iran', nameHi: 'ईरान', capital: 'Tehran', lat: 35.6892, lon: 51.389, timezone: 'Asia/Tehran', offsetMinutes: 210, foundationIso: '1979-04-01' },
  { countryId: 'TR', nameEn: 'Turkey', nameHi: 'तुर्किये', capital: 'Ankara', lat: 39.9334, lon: 32.8597, timezone: 'Europe/Istanbul', offsetMinutes: 180, foundationIso: '1923-10-29' },
  { countryId: 'CA', nameEn: 'Canada', nameHi: 'कनाडा', capital: 'Ottawa', lat: 45.4215, lon: -75.6972, timezone: 'America/Toronto', offsetMinutes: -300, foundationIso: '1867-07-01' },
  { countryId: 'ID', nameEn: 'Indonesia', nameHi: 'इंडोनेशिया', capital: 'Jakarta', lat: -6.2088, lon: 106.8456, timezone: 'Asia/Jakarta', offsetMinutes: 420, foundationIso: '1945-08-17' },
  { countryId: 'KR', nameEn: 'South Korea', nameHi: 'दक्षिण कोरिया', capital: 'Seoul', lat: 37.5665, lon: 126.978, timezone: 'Asia/Seoul', offsetMinutes: 540, foundationIso: '1948-08-15' },
  { countryId: 'BD', nameEn: 'Bangladesh', nameHi: 'बांग्लादेश', capital: 'Dhaka', lat: 23.8103, lon: 90.4125, timezone: 'Asia/Dhaka', offsetMinutes: 360, foundationIso: '1971-12-16' },
];

function polarityLabels(p: PredictionPolarity): { en: string; hi: string } {
  if (p === 'positive') return { en: 'Positive / Favorable', hi: 'सकारात्मक (शुभ)' };
  if (p === 'negative') return { en: 'Negative / Caution', hi: 'नकारात्मक (सावधानी)' };
  return { en: 'Mixed / Watchful', hi: 'मिश्रित (सतर्क)' };
}

function overallFromSections(sections: DetailedDomainPrediction[]): PredictionPolarity {
  let score = 0;
  for (const s of sections) {
    if (s.polarity === 'positive') score += 1;
    else if (s.polarity === 'negative') score -= 1;
  }
  if (score >= 2) return 'positive';
  if (score <= -1) return 'negative';
  return 'mixed';
}

export function computeCountrySimpleOutlook(params: {
  country: MainCountryMeta;
  utcMs?: number;
  ayanamsha?: AyanamsaId;
  nodeMode?: NodeMode;
  sbcReport?: ReturnType<typeof computeSarvatobhadraReport>;
  outerCycles?: ReturnType<typeof computeOuterPlanetCycles>;
  acgHits?: ReturnType<typeof computeMundaneAstrocartography>;
  bookRulebook?: ReturnType<typeof evaluateMediniBookRulebook>;
  skyRadar?: ReturnType<typeof computeLiveSkyRadar>;
}): SimpleCountryOutlook {
  const utcMs = params.utcMs ?? Date.now();
  const dt = new Date(utcMs);
  const year = dt.getUTCFullYear();
  const month = dt.getUTCMonth();
  const ayanamsha = params.ayanamsha || 'lahiri';
  const nodeMode = params.nodeMode || 'mean';
  const c = params.country;

  const dailySnap = computeMediniSnapshot({
    utcMs,
    latitude: c.lat,
    longitude: c.lon,
    timezone: c.timezone,
    utcOffsetMinutes: c.offsetMinutes,
    ayanamsha,
    nodeMode,
  });

  const sbc = params.sbcReport || computeSarvatobhadraReport({ utcMs, ayanamsha, nodeMode });
  const sbcCountry = sbc.countryScores.find((x) => x.countryId === c.countryId);
  const stress = sbcCountry?.stressCount ?? 0;
  const support = sbcCountry?.supportCount ?? 0;

  const bookRb =
    params.bookRulebook ||
    evaluateMediniBookRulebook({
      year,
      monthZeroIndexed: month,
      utcMs,
      ayanamsha,
      nodeMode,
      latitude: c.lat,
      longitude: c.lon,
      timezone: c.timezone,
      utcOffsetMinutes: c.offsetMinutes,
    });
  const radar =
    params.skyRadar ||
    computeLiveSkyRadar({ utcMs, ayanamsha, nodeMode });

  const sun = dailySnap.planets.find((p) => p.id === 'Sun');
  const moon = dailySnap.planets.find((p) => p.id === 'Moon');
  const mars = dailySnap.planets.find((p) => p.id === 'Mars');
  const mercury = dailySnap.planets.find((p) => p.id === 'Mercury');
  const jupiter = dailySnap.planets.find((p) => p.id === 'Jupiter');
  const saturn = dailySnap.planets.find((p) => p.id === 'Saturn');

  const moonHouse = moon ? ((moon.signIndex - dailySnap.ascendantSignIndex + 12) % 12) + 1 : 1;
  const marsHouse = mars ? ((mars.signIndex - dailySnap.ascendantSignIndex + 12) % 12) + 1 : 1;
  const saturnHouse = saturn ? ((saturn.signIndex - dailySnap.ascendantSignIndex + 12) % 12) + 1 : 1;

  // --- DAILY SECTIONS ---
  const polPol: PredictionPolarity =
    stress > support + 1 || marsHouse === 1 || marsHouse === 7 || radar.strainScore >= 50
      ? 'negative'
      : support > stress && radar.strainScore < 30
        ? 'positive'
        : 'mixed';

  const econPol: PredictionPolarity =
    mercury?.isRetrograde || (saturn?.isRetrograde && stress > support)
      ? 'mixed'
      : jupiter && !jupiter.isRetrograde && support >= stress
        ? 'positive'
        : 'mixed';

  const weatherPol: PredictionPolarity =
    moonHouse === 4 || moonHouse === 8 || marsHouse === 4 || bookRb.prashnaRainfall.length > 0 || radar.sunMoonElongationDeg <= 15
      ? 'negative'
      : 'positive';

  const secPol: PredictionPolarity =
    marsHouse === 6 || marsHouse === 7 || marsHouse === 8 || saturnHouse === 12 || radar.marsSaturnSeparationDeg <= 12
      ? 'negative'
      : support >= stress
        ? 'positive'
        : 'mixed';

  const bullishPlanets = bookRb.grahaCharMonthly.filter((g) => g.commodityTrend.includes('Bullish')).map((g) => g.planetId);
  const bearishPlanets = bookRb.grahaCharMonthly.filter((g) => g.commodityTrend.includes('Bearish')).map((g) => g.planetId);

  const diagnostics = evaluateMundaneChartDiagnostics(dailySnap, utcMs);
  const departments = computeDynamicDepartmentImpacts(dailySnap, 'politics_governance', c.countryId);
  const geoImpacts = computeDynamicGeoImpacts({
    countryId: c.countryId,
    countryNameEn: c.nameEn,
    countryNameHi: c.nameHi,
    capitalCity: c.capital,
    utcMs,
    latitude: c.lat,
    longitude: c.lon,
    timezone: c.timezone,
    offsetMinutes: c.offsetMinutes,
    ayanamsa: ayanamsha,
    nodeMode,
    sbc,
  });
  const samForHorizon = computeMediniSamvatsara({ year, ayanamsha, offsetMinutes: c.offsetMinutes });
  const horizonTexts = buildEventTimeHorizonForecasts({
    countryId: c.countryId,
    countryNameEn: c.nameEn,
    countryNameHi: c.nameHi,
    foundationIso: c.foundationIso,
    utcMs,
    latitude: c.lat,
    longitude: c.lon,
    timezone: c.timezone,
    offsetMinutes: c.offsetMinutes,
    ayanamsa: ayanamsha,
    nodeMode,
    placeName: `${c.capital}, ${c.nameEn}`,
    detectedType: 'politics_governance',
    snapshot: dailySnap,
    samvatsaraNameEn: samForHorizon.samvatsaraNameEn,
    samvatsaraNameHi: samForHorizon.samvatsaraNameHi,
    rajaLord: samForHorizon.rajaLord,
    mantriLord: samForHorizon.mantriLord,
    nearbyEclipses: [],
    diagnostics,
    geoImpacts,
    departments,
  });
  const statesListEn = geoImpacts.slice(0, 3).map((g) => g.statesAndCitiesEn).join(' · ') || c.capital;
  const statesListHi = geoImpacts.slice(0, 3).map((g) => g.statesAndCitiesHi).join(' · ') || c.capital;
  const deptListEn = departments.slice(0, 3).map((d) => `${d.departmentEn} (${d.divisionEn})`).join('; ');
  const deptListHi = departments.slice(0, 3).map((d) => `${d.departmentHi} (${d.divisionHi})`).join('; ');

  const retroPlanets = dailySnap.planets.filter((p) => p.isRetrograde).map((p) => `${p.id} (${p.signName})`);
  const combustPlanets = sun
    ? dailySnap.planets
        .filter((p) => p.id !== 'Sun' && p.id !== 'Rahu' && p.id !== 'Ketu')
        .filter((p) => {
          const diff = Math.abs(p.siderealLongitude - sun.siderealLongitude);
          const sep = diff > 180 ? 360 - diff : diff;
          return sep <= 8;
        })
        .map((p) => p.id)
    : [];
  const warPairs = dailySnap.grahaYuddhaActive.map((g) => `${g.planetA} vs ${g.planetB}`).join(', ');
  const panchakLabelEn = diagnostics.panchakam.isTravelRisk
    ? `${diagnostics.panchakam.nameEn} active (caution in travel & administrative haste)`
    : `${diagnostics.panchakam.nameEn} (steady)`;
  const panchakLabelHi = diagnostics.panchakam.isTravelRisk
    ? `${diagnostics.panchakam.nameHi} सक्रिय (यात्रा व प्रशासनिक निर्णय में सावधानी)`
    : `${diagnostics.panchakam.nameHi} (सामान्य)`;

  const isIndia = c.countryId === 'IN';
  const indiaDaily = isIndia ? evaluateAllIndianStatesAndUts(dailySnap, sbc, radar, 'Daily') : null;
  const indiaWeekly = isIndia ? evaluateAllIndianStatesAndUts(dailySnap, sbc, radar, 'Weekly') : null;
  const indiaMonthly = isIndia ? evaluateAllIndianStatesAndUts(dailySnap, sbc, radar, 'Monthly') : null;
  const indiaAnnual = isIndia ? evaluateAllIndianStatesAndUts(dailySnap, sbc, radar, 'Annual') : null;

  const diploDaily = evaluateForeignRelations(c.countryId, c.nameEn, c.nameHi, dailySnap, sbc, radar, 'Daily');
  const diploWeekly = evaluateForeignRelations(c.countryId, c.nameEn, c.nameHi, dailySnap, sbc, radar, 'Weekly');
  const diploMonthly = evaluateForeignRelations(c.countryId, c.nameEn, c.nameHi, dailySnap, sbc, radar, 'Monthly');
  const diploAnnual = evaluateForeignRelations(c.countryId, c.nameEn, c.nameHi, dailySnap, sbc, radar, 'Annual');

  const planetaryDigestEn =
    `Sun in ${sun?.signName || '—'}, Moon in ${moon?.signName || '—'} (${moon?.nakshatraName || '—'}), Mars in ${mars?.signName || '—'} (H${marsHouse}), Mercury in ${mercury?.signName || '—'}${mercury?.isRetrograde ? ' (Retrograde)' : ''}, Jupiter in ${jupiter?.signName || '—'}, Saturn in ${saturn?.signName || '—'} (H${saturnHouse}).` +
    (retroPlanets.length > 0 ? ` Retrograde: ${retroPlanets.join(', ')}.` : '') +
    (combustPlanets.length > 0 ? ` Combust: ${combustPlanets.join(', ')}.` : '') +
    (warPairs ? ` Graha Yuddha (Planetary War): ${warPairs}.` : '');

  const planetaryDigestHi =
    `सूर्य ${sun?.signName || '—'} में, चंद्र ${moon?.signName || '—'} (${moon?.nakshatraName || '—'}) में, मंगल ${mars?.signName || '—'} (${marsHOrFallback(marsHouse)}वें भाव) में, बुध ${mercury?.signName || '—'}${mercury?.isRetrograde ? ' (वक्री)' : ''} में, गुरु ${jupiter?.signName || '—'} में तथा शनि ${saturn?.signName || '—'} (${saturnHouse}वें भाव) में स्थित हैं।` +
    (retroPlanets.length > 0 ? ` वक्री ग्रह: ${retroPlanets.join(', ')}।` : '') +
    (combustPlanets.length > 0 ? ` अस्त ग्रह: ${combustPlanets.join(', ')}।` : '') +
    (warPairs ? ` ग्रह युद्ध: ${warPairs}।` : '');

  function marsHOrFallback(h: number): number {
    return h;
  }

  const dailySections: DetailedDomainPrediction[] = [
    {
      titleEn: '1. Daily Governance, Panchakam & Planetary Synthesis',
      titleHi: '1. दैनिक शासन, पंचकम व ग्रह संश्लेषण',
      polarity: polPol,
      polarityLabelEn: polarityLabels(polPol).en,
      polarityLabelHi: polarityLabels(polPol).hi,
      detailEn: `${horizonTexts.dailyEn} Sky Configuration: ${planetaryDigestEn} Medini Diagnostics: ${panchakLabelEn}; Sarvatobhadra Chakra (SBC) shows ${support} supportive vs ${stress} stress Vedhas; Samvatsara Raja is ${samForHorizon.rajaLord} and Mantri is ${samForHorizon.mantriLord}. Key administrative focus: ${deptListEn}.`,
      detailHi: `${horizonTexts.dailyHi} ग्रहीय स्थिति: ${planetaryDigestHi} मेदिनी सूत्र: ${panchakLabelHi}; सर्वतोभद्र चक्र (SBC) में ${support} शुभ एवं ${stress} वेध दबाव; संवत्सर राजा ${samForHorizon.rajaLord} व मंत्री ${samForHorizon.mantriLord} हैं। प्रमुख प्रशासनिक विभाग: ${deptListHi}।`,
    },
    {
      titleEn: isIndia ? '2. All 28 Indian States, 8 UTs & Key Cities (Daily)' : '2. Regional States & Key Cities (Daily)',
      titleHi: isIndia ? '2. संपूर्ण भारत: 28 राज्य, 8 केंद्र शासित प्रदेश व प्रमुख नगर (दैनिक)' : '2. क्षेत्रीय राज्य व प्रमुख नगर (दैनिक)',
      polarity: indiaDaily ? indiaDaily.polarity : polPol,
      polarityLabelEn: polarityLabels(indiaDaily ? indiaDaily.polarity : polPol).en,
      polarityLabelHi: polarityLabels(indiaDaily ? indiaDaily.polarity : polPol).hi,
      detailEn: indiaDaily
        ? indiaDaily.summaryEn
        : `Daily regional momentum in ${c.nameEn} centers on ${statesListEn}, with ${c.capital} responding to Moon in ${moon?.nakshatraName || '—'} and ${support >= stress ? 'balanced SBC support' : 'elevated SBC Vedha vigilance'}.`,
      detailHi: indiaDaily
        ? indiaDaily.summaryHi
        : `${c.nameHi} में आज का क्षेत्रीय प्रभाव ${statesListHi} तथा राजधानी ${c.capital} पर केंद्रित है, जहाँ चंद्र (${moon?.nakshatraName || '—'}) और SBC (${support}/${stress}) के अनुसार गतिशीलता रहेगी।`,
    },
    {
      titleEn: '3. Foreign Relations: Friendly, Neutral & Enemy/Adversarial Nations',
      titleHi: '3. विदेश संबंध: मित्र, तटस्थ व शत्रु/प्रतिद्वंद्वी देश',
      polarity: diploDaily.polarity,
      polarityLabelEn: polarityLabels(diploDaily.polarity).en,
      polarityLabelHi: polarityLabels(diploDaily.polarity).hi,
      detailEn: diploDaily.detailEn,
      detailHi: diploDaily.detailHi,
    },
    {
      titleEn: '4. Economy, Stock Market (Teji-Mandi) & Commodities',
      titleHi: '4. अर्थव्यवस्था, शेयर बाज़ार (तेजी-मंदी) व वस्तु व्यापार',
      polarity: econPol,
      polarityLabelEn: polarityLabels(econPol).en,
      polarityLabelHi: polarityLabels(econPol).hi,
      detailEn:
        (mercury?.isRetrograde
          ? `Mercury retrograde in ${mercury.signName} signals sharp intraday swings in banking, IT, and currency desks across ${deptListEn}. `
          : `Mercury direct in ${mercury?.signName || '—'} with Jupiter in ${jupiter?.signName || '—'} supports steady trade turnover and institutional liquidity. `) +
        `Argha-Kanda & Graha Char highlight bullish (Teji) momentum in ${bullishPlanets.join(', ') || 'energy & bullion'} and softer/Mandi tone in ${bearishPlanets.join(', ') || 'consumer staples'}.`,
      detailHi:
        (mercury?.isRetrograde
          ? `बुध के ${mercury.signName} में वक्री होने से बैंकिंग, आईटी और मुद्रा बाज़ार (${deptListHi}) में तीव्र उतार-चढ़ाव संभव है। `
          : `बुध (${mercury?.signName || '—'}) व गुरु (${jupiter?.signName || '—'}) की स्थिति से व्यापारिक तरलता व संस्थागत कारोबार स्थिर रहेगा। `) +
        `अर्घ-कांड व ग्रह-चार के अनुसार ${bullishPlanets.join(', ') || 'ऊर्जा व धातु'} में तेजी (Teji) तथा ${bearishPlanets.join(', ') || 'दैनिक उपभोग'} में नरमी (Mandi) के संकेत हैं।`,
    },
    {
      titleEn: '5. Weather, Rainfall & Public Safety (Prashna & Elongation)',
      titleHi: '5. मौसम, वर्षा व जन-सुरक्षा (प्रश्न व कोणीय विश्लेषण)',
      polarity: weatherPol,
      polarityLabelEn: polarityLabels(weatherPol).en,
      polarityLabelHi: polarityLabels(weatherPol).hi,
      detailEn:
        (weatherPol === 'negative'
          ? `Atmospheric & coastal sensitivity (Sun–Moon elongation ${radar.sunMoonElongationDeg}°, Moon in H${moonHouse}, Mars in H${marsHouse}) indicates gusty winds, localized rain, or transit delays across ${statesListEn}. `
          : `Weather, rail/air corridors, and civic utilities across ${c.nameEn} (${statesListEn}) remain broadly stable. `) +
        `Nakshatra Sankhya Bodhak verdict: ${bookRb.nakshatraSankhyaBodhak.resultEn}.`,
      detailHi:
        (weatherPol === 'negative'
          ? `सूर्य–चंद्र कोणीय अंतर (${radar.sunMoonElongationDeg}°), चंद्र ${moonHouse}वें व मंगल ${marsHouse}वें भाव से ${statesListHi} में तेज़ हवा, वर्षा या यातायात विलंब की संभावना है। `
          : `${c.nameHi} (${statesListHi}) में मौसम, परिवहन व जन-सुरक्षा सामान्यतः अनुकूल रहेंगे। `) +
        `नक्षत्र संख्या बोधक संकेत: ${bookRb.nakshatraSankhyaBodhak.resultHi}।`,
    },
    {
      titleEn: '6. Technology, Infrastructure, Society & Public Health',
      titleHi: '6. तकनीक, अवसंरचना, समाज व जन-स्वास्थ्य',
      polarity: secPol === 'negative' ? 'mixed' : 'positive',
      polarityLabelEn: polarityLabels(secPol === 'negative' ? 'mixed' : 'positive').en,
      polarityLabelHi: polarityLabels(secPol === 'negative' ? 'mixed' : 'positive').hi,
      detailEn: `Saturn in ${saturn?.signName || '—'} (H${saturnHouse}) and Rahu/Ketu axis drive infrastructure, digital public systems, and medical/cyber vigilance. ${warPairs ? `Active Graha Yuddha (${warPairs}) warrants grid and telecom resilience checks.` : 'Grid, space, and digital services operate within normal bounds.'}`,
      detailHi: `शनि (${saturn?.signName || '—'}, ${saturnHouse}वां भाव) व राहु-केतु अक्ष से अवसंरचना, डिजिटल प्रणाली और साइबर/स्वास्थ्य सतर्कता प्रमुख रहेगी। ${warPairs ? `सक्रिय ग्रह युद्ध (${warPairs}) के कारण ऊर्जा व संचार नेटवर्क की निगरानी आवश्यक है।` : 'ऊर्जा, अंतरिक्ष व डिजिटल सेवाएं सामान्य गति से चलेंगी।'}`,
    },
  ];

  // --- WEEKLY SECTIONS ---
  const weeklyOverallPol: PredictionPolarity =
    polPol === 'negative' || secPol === 'negative' ? 'negative' : econPol === 'positive' ? 'positive' : 'mixed';
  const weeklySections: DetailedDomainPrediction[] = [
    {
      titleEn: '1. Weekly Governance, Leadership & Samvatsara Progression',
      titleHi: '1. साप्ताहिक शासन, नेतृत्व व संवत्सर प्रगति',
      polarity: weeklyOverallPol,
      polarityLabelEn: polarityLabels(weeklyOverallPol).en,
      polarityLabelHi: polarityLabels(weeklyOverallPol).hi,
      detailEn: `${horizonTexts.weeklyEn} Weekly Planetary Backdrop: ${planetaryDigestEn} With Raja ${samForHorizon.rajaLord} and Mantri ${samForHorizon.mantriLord}, legislative, regulatory, and cabinet priorities center on ${deptListEn}.`,
      detailHi: `${horizonTexts.weeklyHi} साप्ताहिक ग्रहीय आधार: ${planetaryDigestHi} राजा ${samForHorizon.rajaLord} व मंत्री ${samForHorizon.mantriLord} के प्रभाव में विधायी व प्रशासनिक केंद्रबिंदु ${deptListHi} पर रहेगा।`,
    },
    {
      titleEn: isIndia ? '2. All 28 Indian States, 8 UTs & Key Cities (Weekly)' : '2. Regional States & Key Cities (Weekly)',
      titleHi: isIndia ? '2. संपूर्ण भारत: 28 राज्य, 8 केंद्र शासित प्रदेश व प्रमुख नगर (साप्ताहिक)' : '2. क्षेत्रीय राज्य व प्रमुख नगर (साप्ताहिक)',
      polarity: indiaWeekly ? indiaWeekly.polarity : weeklyOverallPol,
      polarityLabelEn: polarityLabels(indiaWeekly ? indiaWeekly.polarity : weeklyOverallPol).en,
      polarityLabelHi: polarityLabels(indiaWeekly ? indiaWeekly.polarity : weeklyOverallPol).hi,
      detailEn: indiaWeekly
        ? indiaWeekly.summaryEn
        : `Weekly regional activity focuses on ${statesListEn} (${c.capital}), shaped by Moon's 7-day transit across 3–4 signs and SBC Vedha count (${support} support vs ${stress} stress).`,
      detailHi: indiaWeekly
        ? indiaWeekly.summaryHi
        : `इस सप्ताह ${statesListHi} (${c.capital}) क्षेत्रों में चंद्र के 7-दिवसीय गोचर व SBC (${support} शुभ / ${stress} दबाव) के अनुसार प्रशासनिक सक्रियता रहेगी।`,
    },
    {
      titleEn: '3. Weekly Foreign Relations: Friendly, Neutral & Enemy Countries',
      titleHi: '3. साप्ताहिक विदेश संबंध: मित्र, तटस्थ व शत्रु/प्रतिद्वंद्वी देश',
      polarity: diploWeekly.polarity,
      polarityLabelEn: polarityLabels(diploWeekly.polarity).en,
      polarityLabelHi: polarityLabels(diploWeekly.polarity).hi,
      detailEn: diploWeekly.detailEn,
      detailHi: diploWeekly.detailHi,
    },
    {
      titleEn: '4. Weekly Economy, Banking, Markets & Commodities',
      titleHi: '4. साप्ताहिक अर्थव्यवस्था, बैंकिंग, शेयर बाज़ार व कमोडिटी',
      polarity: econPol,
      polarityLabelEn: polarityLabels(econPol).en,
      polarityLabelHi: polarityLabels(econPol).hi,
      detailEn: `Mid-week Moon and Mars transits test execution speed, RBI/central bank liquidity, and equity rotation across ${deptListEn}. Bullish sectors: ${bullishPlanets.join(', ') || 'Metals & Energy'}; defensive/soft sectors: ${bearishPlanets.join(', ') || 'FMCG & Agri'}.`,
      detailHi: `सप्ताह के मध्य में चंद्र व मंगल का गोचर ${deptListHi}, बैंकिंग तरलता और शेयर बाज़ार की दिशा की परीक्षा लेगा। तेजी वाले क्षेत्र: ${bullishPlanets.join(', ') || 'धातु व ऊर्जा'}; नरमी वाले क्षेत्र: ${bearishPlanets.join(', ') || 'कृषि व उपभोक्ता'}।`,
    },
    {
      titleEn: '5. Weekly Weather, Agriculture & Disaster Vigilance',
      titleHi: '5. साप्ताहिक मौसम, कृषि व आपदा सतर्कता',
      polarity: weatherPol,
      polarityLabelEn: polarityLabels(weatherPol).en,
      polarityLabelHi: polarityLabels(weatherPol).hi,
      detailEn: `Weekly meteorological watch (${panchakLabelEn}) highlights ${bookRb.prashnaRainfall.length > 0 ? 'active rain/storm triggers in coastal and river belts' : 'seasonal weather progression with localized cloudburst/wind alerts in vulnerable zones'}.`,
      detailHi: `साप्ताहिक मौसम निगरानी (${panchakLabelHi}) के अनुसार ${bookRb.prashnaRainfall.length > 0 ? 'तटीय व नदी पट्टियों में वर्षा/आंधी के सक्रिय संकेत हैं' : 'मौसमी चक्र सामान्यतः आगे बढ़ेगा, संवेदनशील क्षेत्रों में सतर्कता अपेक्षित है'}।`,
    },
  ];

  // --- MONTHLY SECTIONS ---
  const ingress = computeTropicalIngressChart({
    year,
    ingressType: 'aries',
    latitude: c.lat,
    longitude: c.lon,
    timezone: c.timezone,
    offsetMinutes: c.offsetMinutes,
    ayanamsha,
    nodeMode,
  });
  const lunation = computeMonthlyLunationTrigger({
    year,
    monthZeroIndexed: month,
    ingressAscSignIdx: ingress.snapshot.ascendantSignIndex,
  });
  const acg = (params.acgHits || computeMundaneAstrocartography(utcMs)).filter((h) => h.countryId === c.countryId);

  const lunHouse = lunation.newMoonHouseInIngress;
  const monPolPos: PredictionPolarity = lunHouse === 1 || lunHouse === 4 || lunHouse === 9 || lunHouse === 10 || lunHouse === 11 ? 'positive' : lunHouse === 6 || lunHouse === 8 || lunHouse === 12 ? 'negative' : 'mixed';
  const monEconPos: PredictionPolarity = bookRb.conflictingTrendsCount >= 4 ? 'mixed' : bullishPlanets.length > bearishPlanets.length ? 'positive' : 'mixed';
  const monSecPos: PredictionPolarity = acg.some((a) => a.planetId === 'Mars' || a.planetId === 'Saturn' || a.planetId === 'Pluto') ? 'negative' : 'positive';

  const monthlySections: DetailedDomainPrediction[] = [
    {
      titleEn: '1. Monthly Surya Sankranti, Lunation & Governance',
      titleHi: '1. मासिक सूर्य संक्रांति, अमावस्या/पूर्णिमा व शासन',
      polarity: monPolPos,
      polarityLabelEn: polarityLabels(monPolPos).en,
      polarityLabelHi: polarityLabels(monPolPos).hi,
      detailEn: `${horizonTexts.monthlyEn} New Moon (${lunation.newMoonUtcIso.slice(0, 10)} in ${lunation.newMoonSign}) activates House ${lunHouse} of the ${ingress.ascendantSign} Aries Ingress chart, while Full Moon (${lunation.fullMoonUtcIso.slice(0, 10)}) brings public policy, legislative debates, and executive accountability to a peak. Monthly Sky Configuration: ${planetaryDigestEn} Sarvatobhadra Chakra shows ${support} supportive vs ${stress} stress Vedhas.`,
      detailHi: `${horizonTexts.monthlyHi} मेष संक्रांति (${ingress.ascendantSign}) कुंडली में अमावस्या (${lunation.newMoonUtcIso.slice(0, 10)}, ${lunation.newMoonSign}) ${lunHouse}वें भाव को सक्रिय कर रही है तथा पूर्णिमा (${lunation.fullMoonUtcIso.slice(0, 10)}) जन-नीति व प्रशासनिक निर्णयों को चरम पर लाएगी। मासिक ग्रहीय स्थिति: ${planetaryDigestHi} SBC में ${support} शुभ व ${stress} वेध दबाव हैं।`,
    },
    {
      titleEn: isIndia ? '2. All 28 Indian States, 8 UTs & Key Cities (Monthly)' : '2. Regional States & Key Cities (Monthly)',
      titleHi: isIndia ? '2. संपूर्ण भारत: 28 राज्य, 8 केंद्र शासित प्रदेश व प्रमुख नगर (मासिक)' : '2. क्षेत्रीय राज्य व प्रमुख नगर (मासिक)',
      polarity: indiaMonthly ? indiaMonthly.polarity : monPolPos,
      polarityLabelEn: polarityLabels(indiaMonthly ? indiaMonthly.polarity : monPolPos).en,
      polarityLabelHi: polarityLabels(indiaMonthly ? indiaMonthly.polarity : monPolPos).hi,
      detailEn: indiaMonthly
        ? indiaMonthly.summaryEn
        : `Monthly regional dynamics across ${statesListEn} and ${c.capital} are governed by House ${lunHouse} lunation and ${acg.length > 0 ? `${acg.map((a) => a.planetId).join(', ')} angular lines` : 'steady regional astrocartography'}.`,
      detailHi: indiaMonthly
        ? indiaMonthly.summaryHi
        : `इस माह ${statesListHi} व ${c.capital} में ${lunHouse}वें भाव की अमावस्या/पूर्णिमा तथा ${acg.length > 0 ? `${acg.map((a) => a.planetId).join(', ')} ग्रह रेखाओं` : 'संतुलित ग्रह स्थिति'} का प्रभाव रहेगा।`,
    },
    {
      titleEn: '3. Monthly Foreign Relations: Friendly, Neutral & Enemy Countries',
      titleHi: '3. मासिक विदेश संबंध: मित्र, तटस्थ व शत्रु/प्रतिद्वंद्वी देश',
      polarity: diploMonthly.polarity,
      polarityLabelEn: polarityLabels(diploMonthly.polarity).en,
      polarityLabelHi: polarityLabels(diploMonthly.polarity).hi,
      detailEn: `${diploMonthly.detailEn} ${acg.length > 0 ? `Astrocartography Alert near ${c.capital}: ${acg.map((a) => `${a.planetId} (${a.lineType})`).join(', ')} — ${acg[0].meaningEn}` : `No harsh planetary angular line directly crosses ${c.capital} this month.`}`,
      detailHi: `${diploMonthly.detailHi} ${acg.length > 0 ? `${c.capital} के निकट ग्रह रेखा (${acg.map((a) => `${a.planetId} ${a.lineType}`).join(', ')}): ${acg[0].meaningHi}` : `इस माह ${c.capital} पर कोई तीव्र टकराव वाली ग्रह रेखा नहीं है।`}`,
    },
    {
      titleEn: '4. Monthly Market, Currency & Commodity Outlook (Teji-Mandi)',
      titleHi: '4. मासिक व्यापार, मुद्रा व वस्तु बाज़ार (तेजी-मंदी)',
      polarity: monEconPos,
      polarityLabelEn: polarityLabels(monEconPos).en,
      polarityLabelHi: polarityLabels(monEconPos).hi,
      detailEn: `Across this month's planetary transits (${bookRb.conflictingTrendsCount} opposing sector signals; Mercury in ${mercury?.signName || '—'}${mercury?.isRetrograde ? ' Retrograde' : ''}), bullish (Teji) tendencies appear in ${bullishPlanets.join(', ') || 'metals/energy'}, whereas ${bearishPlanets.join(', ') || 'consumer/agri'} sectors show softer or range-bound movement. Watch mid-month Surya Sankranti and Full Moon transitions for trend reversals across ${deptListEn}.`,
      detailHi: `इस महीने ग्रहों के गोचर में ${bookRb.conflictingTrendsCount} विरोधाभासी संकेत दिख रहे हैं (बुध ${mercury?.signName || '—'}${mercury?.isRetrograde ? ' वक्री' : ''})। ${bullishPlanets.join(', ') || 'धातु व ऊर्जा'} में तेजी (Teji) तथा ${bearishPlanets.join(', ') || 'कृषि व उपभोक्ता'} वर्ग में मंदी या स्थिरता रह सकती है। सूर्य संक्रांति व पूर्णिमा के आसपास ${deptListHi} में बदलाव संभावित है।`,
    },
    {
      titleEn: '5. Monthly Weather, Rainfall & Civic Infrastructure',
      titleHi: '5. मासिक मौसम, वर्षा व नागरिक अवसंरचना',
      polarity: weatherPol,
      polarityLabelEn: polarityLabels(weatherPol).en,
      polarityLabelHi: polarityLabels(weatherPol).hi,
      detailEn: `Monthly atmospheric assessment (Sun–Moon ${radar.sunMoonElongationDeg}°, ${bookRb.nakshatraSankhyaBodhak.resultEn}): ${bookRb.prashnaRainfall.length > 0 ? 'Elevated monsoon/storm triggers around New Moon and Full Moon syzygies.' : 'Seasonal rainfall and transport corridors maintain normal flow with routine vigilance.'}`,
      detailHi: `मासिक मौसम आकलन (सूर्य-चंद्र ${radar.sunMoonElongationDeg}°, ${bookRb.nakshatraSankhyaBodhak.resultHi}): ${bookRb.prashnaRainfall.length > 0 ? 'अमावस्या व पूर्णिमा के आसपास वर्षा/आंधी के तीव्र संकेत हैं।' : 'मौसमी वर्षा व परिवहन मार्ग सामान्य गति से चलते रहेंगे।'}`,
    },
  ];

  // --- ANNUAL SECTIONS ---
  const sam = computeMediniSamvatsara({ year, ayanamsha, offsetMinutes: c.offsetMinutes });
  const meteorology = computeMediniMeteorologyReport({
    year,
    ayanamsha,
    nodeMode,
    latitude: c.lat,
    longitude: c.lon,
    timezone: c.timezone,
    offsetMinutes: c.offsetMinutes,
  });
  const argha = evaluateArghaAndTejiMandi({
    year,
    targetUtcMs: utcMs,
    ayanamsha,
    nodeMode,
    latitude: c.lat,
    longitude: c.lon,
    timezone: c.timezone,
    offsetMinutes: c.offsetMinutes,
  });
  const diwali = computeNewMoonDiwaliReport({
    year,
    ayanamsha,
    nodeMode,
    latitude: c.lat,
    longitude: c.lon,
    timezone: c.timezone,
    offsetMinutes: c.offsetMinutes,
  });
  const cycles = params.outerCycles || computeOuterPlanetCycles(utcMs);

  const annPolPol: PredictionPolarity = diwali.saturnMarsSameDegreeAlert || bookRb.angaAfflictions.length > 0 ? 'negative' : ingress.ascendantModality === 'Fixed' ? 'positive' : 'mixed';
  const annEconPol: PredictionPolarity = diwali.dusthanaPlanetCount >= 4 ? 'negative' : 'positive';
  const annWeatherPol: PredictionPolarity = meteorology.activeStambhaCount >= 3 ? 'positive' : meteorology.activeStambhaCount <= 1 ? 'negative' : 'mixed';

  const annualSections: DetailedDomainPrediction[] = [
    {
      titleEn: `1. Annual Governance, Samvatsara Cabinet & Leadership (${year})`,
      titleHi: `1. वार्षिक शासन, संवत्सर मंत्रिमंडल व नेतृत्व (${year})`,
      polarity: annPolPol,
      polarityLabelEn: polarityLabels(annPolPol).en,
      polarityLabelHi: polarityLabels(annPolPol).hi,
      detailEn: `${horizonTexts.yearlyEn} Annual Aries Ingress Ascendant rises in ${ingress.ascendantSign} (${ingress.ascendantModality}): ${ingress.modalityMeaningEn} Nav-Varsh Cabinet: Raja ${sam.rajaLord}, Mantri ${sam.mantriLord}. Planetary Backdrop: ${planetaryDigestEn} ${bookRb.angaAfflictions.length > 0 ? `Watchful Brihat Samhita Anga note: ${bookRb.angaAfflictions.map((a) => a.indicationEn).join('; ')}.` : 'Core Samvatsara cabinet indicators remain structurally resilient across the year.'}`,
      detailHi: `${horizonTexts.yearlyHi} वार्षिक मेष संक्रांति लग्न ${ingress.ascendantSign} (${ingress.ascendantModality}) होने से ${ingress.modalityMeaningHi} नव-वर्ष मंत्रिमंडल: राजा ${sam.rajaLord}, मंत्री ${sam.mantriLord}। ग्रहीय आधार: ${planetaryDigestHi} ${bookRb.angaAfflictions.length > 0 ? `विशेष बृहत् संहिता सावधानी: ${bookRb.angaAfflictions.map((a) => a.indicationHi).join('; ')}।` : 'पूरे वर्ष मुख्य संवत्सर मंत्रिमंडल के संकेत सुदृढ़ बने रहेंगे।'}`,
    },
    {
      titleEn: isIndia ? `2. All 28 Indian States, 8 UTs & Key Cities (${year} Annual)` : `2. Regional States & Key Cities (${year} Annual)`,
      titleHi: isIndia ? `2. संपूर्ण भारत: 28 राज्य, 8 केंद्र शासित प्रदेश व प्रमुख नगर (${year} वार्षिक)` : `2. क्षेत्रीय राज्य व प्रमुख नगर (${year} वार्षिक)`,
      polarity: indiaAnnual ? indiaAnnual.polarity : annPolPol,
      polarityLabelEn: polarityLabels(indiaAnnual ? indiaAnnual.polarity : annPolPol).en,
      polarityLabelHi: polarityLabels(indiaAnnual ? indiaAnnual.polarity : annPolPol).hi,
      detailEn: indiaAnnual
        ? indiaAnnual.summaryEn
        : `Annual regional trajectory for ${c.nameEn} highlights ${statesListEn} and ${c.capital} under ${ingress.ascendantSign} Ingress and ${cycles[0]?.cycleEraEn || 'outer planetary cycles'}.`,
      detailHi: indiaAnnual
        ? indiaAnnual.summaryHi
        : `${year} में ${c.nameHi} के ${statesListHi} व ${c.capital} क्षेत्रों पर ${ingress.ascendantSign} संक्रांति तथा ${cycles[0]?.cycleEraHi || 'दीर्घकालिक ग्रह चक्र'} का प्रभाव रहेगा।`,
    },
    {
      titleEn: `3. Annual Foreign Relations: Friendly, Neutral & Enemy Nations (${year})`,
      titleHi: `3. वार्षिक विदेश संबंध: मित्र, तटस्थ व शत्रु/प्रतिद्वंद्वी देश (${year})`,
      polarity: diploAnnual.polarity,
      polarityLabelEn: polarityLabels(diploAnnual.polarity).en,
      polarityLabelHi: polarityLabels(diploAnnual.polarity).hi,
      detailEn: `${diploAnnual.detailEn} Annual Diwali/Ingress Geopolitical Note: ${diwali.saturnMarsRelationEn}`,
      detailHi: `${diploAnnual.detailHi} वार्षिक दीपावली व संक्रांति भू-राजनीतिक संकेत: ${diwali.saturnMarsRelationHi}`,
    },
    {
      titleEn: '4. Annual Economy, Trade, Inflation & Diwali New Moon Chart',
      titleHi: '4. वार्षिक अर्थव्यवस्था, व्यापार, महंगाई व दीपावली अमावस्या कुंडली',
      polarity: annEconPol,
      polarityLabelEn: polarityLabels(annEconPol).en,
      polarityLabelHi: polarityLabels(annEconPol).hi,
      detailEn: `${diwali.outlookEn} ${diwali.saturnMarsRelationEn} Argha-Kanda & Teji-Mandi Outlook: ${argha.sharadSasya.cropSupplyOutlookEn}; ${argha.grishmaSasya.cropSupplyOutlookEn}. Long-term global macro cycle: ${cycles[0]?.cycleEraEn || ''}`,
      detailHi: `${diwali.outlookHi} ${diwali.saturnMarsRelationHi} अर्घ-कांड व तेजी-मंदी संकेत: ${argha.sharadSasya.cropSupplyOutlookHi}; ${argha.grishmaSasya.cropSupplyOutlookHi}। दीर्घकालिक वैश्विक प्रभाव: ${cycles[0]?.cycleEraHi || ''}`,
    },
    {
      titleEn: '5. Annual Monsoon, Megha/Naga, Rohini Vasa & Agriculture',
      titleHi: '5. वार्षिक वर्षा, मानसून, मेघ/नाग, रोहिणी वास व कृषि उत्पादन',
      polarity: annWeatherPol,
      polarityLabelEn: polarityLabels(annWeatherPol).en,
      polarityLabelHi: polarityLabels(annWeatherPol).hi,
      detailEn: `Annual rainfall indicators show ${meteorology.megha.nameEn} Megha, ${meteorology.naga.nameEn} Naga, ${meteorology.activeStambhaCount}/4 supportive weather pillars, and Rohini placement in ${meteorology.rohiniVasa.vasaLocation}. Crop outlook: Autumn/Kharif (${argha.sharadSasya.cropSupplyOutlookEn}) and Summer/Rabi (${argha.grishmaSasya.cropSupplyOutlookEn}).`,
      detailHi: `वार्षिक वर्षा संकेतों के अनुसार ${meteorology.megha.nameHi} मेघ, ${meteorology.naga.nameHi} नाग, ${meteorology.activeStambhaCount}/4 संवत् स्तम्भ सक्रिय हैं तथा रोहिणी वास ${meteorology.rohiniVasa.vasaLocationHi} में है। कृषि उपज परिदृश्य: खरीफ/शरद फसल (${argha.sharadSasya.cropSupplyOutlookHi}) एवं रबी/ग्रीष्म फसल (${argha.grishmaSasya.cropSupplyOutlookHi})।`,
    },
  ];

  const dailyOverall = overallFromSections(dailySections);
  const weeklyOverall = overallFromSections(weeklySections);
  const monthlyOverall = overallFromSections(monthlySections);
  const annualOverall = overallFromSections(annualSections);

  return {
    country: c,
    daily: {
      overallPolarity: dailyOverall,
      moodBadgeEn: polarityLabels(dailyOverall).en,
      moodBadgeHi: polarityLabels(dailyOverall).hi,
      sections: dailySections,
    },
    weekly: {
      overallPolarity: weeklyOverall,
      moodBadgeEn: polarityLabels(weeklyOverall).en,
      moodBadgeHi: polarityLabels(weeklyOverall).hi,
      sections: weeklySections,
    },
    monthly: {
      overallPolarity: monthlyOverall,
      lunationWindow: lunation.monthLabel,
      sections: monthlySections,
    },
    annual: {
      overallPolarity: annualOverall,
      samvatsaraLabel: `${sam.samvatsaraNameEn} / ${sam.samvatsaraNameHi}`,
      ingressSign: `${ingress.ascendantSign} (${ingress.ascendantModality})`,
      sections: annualSections,
    },
  };
}
