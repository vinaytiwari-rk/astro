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

  const dailySections: DetailedDomainPrediction[] = [
    {
      titleEn: '1. Daily Jyotish Synthesis, States & Departments',
      titleHi: '1. दैनिक ज्योतिष संश्लेषण, राज्य व विभाग',
      polarity: polPol,
      polarityLabelEn: polarityLabels(polPol).en,
      polarityLabelHi: polarityLabels(polPol).hi,
      detailEn: horizonTexts.dailyEn,
      detailHi: horizonTexts.dailyHi,
    },
    {
      titleEn: '2. Economy, Trade & Commodity Markets',
      titleHi: '2. अर्थव्यवस्था, व्यापार और वस्तु बाज़ार',
      polarity: econPol,
      polarityLabelEn: polarityLabels(econPol).en,
      polarityLabelHi: polarityLabels(econPol).hi,
      detailEn:
        mercury?.isRetrograde
          ? `Mercury retrograde in ${mercury.signName} brings intraday volatility across ${deptListEn}. Bullish pressure in ${bullishPlanets.join(', ') || 'energy/metals'}, softer ${bearishPlanets.join(', ') || 'consumer goods'}.`
          : `Commercial momentum in ${c.nameEn} is ${econPol === 'positive' ? 'constructive' : 'selective'} with Jupiter in ${jupiter?.signName || ''}; active focus across ${statesListEn}.`,
      detailHi:
        mercury?.isRetrograde
          ? `बुध के ${mercury.signName} में वक्री होने से ${deptListHi} में उतार-चढ़ाव संभव है। ${bullishPlanets.join(', ') || 'धातु/ऊर्जा'} में तेजी व ${bearishPlanets.join(', ') || 'दैनिक उपभोग'} में नरमी रह सकती है।`
          : `${c.nameHi} के व्यापार में ${econPol === 'positive' ? 'सकारात्मक गति' : 'संतुलित चाल'} तथा ${statesListHi} क्षेत्रों में सक्रियता रहेगी।`,
    },
    {
      titleEn: '3. Weather, Rainfall & Public Safety',
      titleHi: '3. मौसम, वर्षा और जन-सुरक्षा',
      polarity: weatherPol,
      polarityLabelEn: polarityLabels(weatherPol).en,
      polarityLabelHi: polarityLabels(weatherPol).hi,
      detailEn:
        weatherPol === 'negative'
          ? `Atmospheric sensitivity (Sun–Moon ${radar.sunMoonElongationDeg}°) highlights wind, rain, or transit delays across ${statesListEn}.`
          : `Weather and infrastructure across ${c.nameEn} (${statesListEn}) remain steady (${bookRb.nakshatraSankhyaBodhak.resultEn}).`,
      detailHi:
        weatherPol === 'negative'
          ? `सूर्य–चंद्र कोणीय दबाव (${radar.sunMoonElongationDeg}°) से ${statesListHi} में मौसम बदलाव या यातायात विलंब संभव है।`
          : `${c.nameHi} (${statesListHi}) में मौसम व जन-सुरक्षा सामान्य रहने के संकेत हैं (${bookRb.nakshatraSankhyaBodhak.resultHi})।`,
    },
    {
      titleEn: '4. Foreign Relations & Border Security',
      titleHi: '4. विदेश संबंध और सीमा सुरक्षा',
      polarity: secPol,
      polarityLabelEn: polarityLabels(secPol).en,
      polarityLabelHi: polarityLabels(secPol).hi,
      detailEn:
        secPol === 'negative'
          ? `Mars (${mars?.signName || ''}) and Saturn (${saturn?.signName || ''}) separation (${radar.marsSaturnSeparationDeg}°) calls for vigilance across ${deptListEn}.`
          : `Diplomatic channels and border security remain stable for ${c.nameEn}.`,
      detailHi:
        secPol === 'negative'
          ? `मंगल (${mars?.signName || ''}) व शनि (${saturn?.signName || ''}) से ${deptListHi} में सतर्कता आवश्यक है।`
          : `${c.nameHi} के अंतर्राष्ट्रीय संबंध व सीमा सुरक्षा शांत रहने के संकेत हैं।`,
    },
  ];

  // --- WEEKLY SECTIONS (matched length with Daily) ---
  const weeklyOverallPol: PredictionPolarity =
    polPol === 'negative' || secPol === 'negative' ? 'negative' : econPol === 'positive' ? 'positive' : 'mixed';
  const weeklySections: DetailedDomainPrediction[] = [
    {
      titleEn: '1. Weekly Jyotish Progression, States & Cities',
      titleHi: '1. साप्ताहिक ज्योतिष संचरण, राज्य व नगर',
      polarity: weeklyOverallPol,
      polarityLabelEn: polarityLabels(weeklyOverallPol).en,
      polarityLabelHi: polarityLabels(weeklyOverallPol).hi,
      detailEn: horizonTexts.weeklyEn,
      detailHi: horizonTexts.weeklyHi,
    },
    {
      titleEn: '2. Weekly Ministries, Departments & Divisions',
      titleHi: '2. साप्ताहिक मंत्रालय, विभाग व कार्यक्षेत्र',
      polarity: econPol,
      polarityLabelEn: polarityLabels(econPol).en,
      polarityLabelHi: polarityLabels(econPol).hi,
      detailEn: `Primary weekly institutional load falls on ${deptListEn}. Mid-week Moon and Mars transits test execution speed, regulatory compliance, and market liquidity across ${statesListEn}.`,
      detailHi: `इस सप्ताह मुख्य प्रशासनिक दबाव ${deptListHi} पर रहेगा। सप्ताह के मध्य में चंद्र व मंगल का गोचर ${statesListHi} क्षेत्रों में कार्य-गति व बाज़ार तरलता की परीक्षा लेगा।`,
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
      titleEn: '1. Monthly Surya Sankranti, Lunation & Regional Focus',
      titleHi: '1. मासिक सूर्य संक्रांति, अमावस्या/पूर्णिमा व क्षेत्रीय दिशा',
      polarity: monPolPos,
      polarityLabelEn: polarityLabels(monPolPos).en,
      polarityLabelHi: polarityLabels(monPolPos).hi,
      detailEn: `${horizonTexts.monthlyEn} New Moon (${lunation.newMoonUtcIso.slice(0, 10)} in ${lunation.newMoonSign}) activates House ${lunHouse}, while Full Moon (${lunation.fullMoonUtcIso.slice(0, 10)}) brings public matters to a peak.`,
      detailHi: `${horizonTexts.monthlyHi} अमावस्या (${lunation.newMoonUtcIso.slice(0, 10)}, ${lunation.newMoonSign}) ${lunHouse}वें भाव को सक्रिय कर रही है तथा पूर्णिमा (${lunation.fullMoonUtcIso.slice(0, 10)}) जन-मन को चरम पर लाएगी।`,
    },
    {
      titleEn: '2. Monthly Market & Commodity Outlook',
      titleHi: '2. मासिक व्यापार व वस्तु बाज़ार (तेजी-मंदी)',
      polarity: monEconPos,
      polarityLabelEn: polarityLabels(monEconPos).en,
      polarityLabelHi: polarityLabels(monEconPos).hi,
      detailEn: `Across this month's planetary transits (${bookRb.conflictingTrendsCount} opposing sector signals), bullish (price-firming) tendencies appear in ${bullishPlanets.join(', ') || 'metals/energy'}, whereas ${bearishPlanets.join(', ') || 'consumer/agri'} sectors show softer or range-bound movement. Watch mid-month transitions for trend reversals.`,
      detailHi: `इस महीने ग्रहों के गोचर में ${bookRb.conflictingTrendsCount} विरोधाभासी संकेत दिख रहे हैं। ${bullishPlanets.join(', ') || 'धातु व ऊर्जा'} से जुड़े क्षेत्रों में तेजी (भाव बढ़ने) की संभावना है, जबकि ${bearishPlanets.join(', ') || 'कृषि व उपभोक्ता'} वर्ग में मंदी या स्थिरता रह सकती है। महीने के मध्य में बाज़ार की दिशा में बदलाव संभावित है।`,
    },
    {
      titleEn: '3. Geopolitical & Regional Spotlight',
      titleHi: '3. भू-राजनीतिक व क्षेत्रीय संवेदनशीलता',
      polarity: monSecPos,
      polarityLabelEn: polarityLabels(monSecPos).en,
      polarityLabelHi: polarityLabels(monSecPos).hi,
      detailEn: acg.length > 0
        ? `Planetary angular lines pass close to ${c.capital}: ${acg.map((a) => `${a.planetId} (${a.lineType})`).join(', ')}. ${acg[0].meaningEn}`
        : `No harsh angular planetary line directly crosses ${c.capital} this month, keeping regional security and diplomatic posture manageable.`,
      detailHi: acg.length > 0
        ? `इस माह ${c.capital} के निकट ${acg.map((a) => `${a.planetId} (${a.lineType})`).join(', ')} की प्रमुख ग्रह रेखा गुजर रही है। ${acg[0].meaningHi}`
        : `इस महीने ${c.capital} के ऊपर कोई तीव्र टकराव वाली ग्रह रेखा नहीं है, जिससे क्षेत्रीय सुरक्षा व कूटनीतिक स्थिति सामान्यतः नियंत्रित रहेगी।`,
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
      titleEn: `1. Annual Governance, States, Departments & Leadership (${year})`,
      titleHi: `1. वार्षिक शासन, राज्य, विभाग व नेतृत्व (${year})`,
      polarity: annPolPol,
      polarityLabelEn: polarityLabels(annPolPol).en,
      polarityLabelHi: polarityLabels(annPolPol).hi,
      detailEn: `${horizonTexts.yearlyEn} Annual Ascendant rises in ${ingress.ascendantSign} (${ingress.ascendantModality}): ${ingress.modalityMeaningEn}${bookRb.angaAfflictions.length > 0 ? ` Watchful note: ${bookRb.angaAfflictions.map((a) => a.indicationEn).join('; ')}.` : ''}`,
      detailHi: `${horizonTexts.yearlyHi} वार्षिक लग्न ${ingress.ascendantSign} (${ingress.ascendantModality}) होने से ${ingress.modalityMeaningHi}${bookRb.angaAfflictions.length > 0 ? ` विशेष सावधानी: ${bookRb.angaAfflictions.map((a) => a.indicationHi).join('; ')}।` : ''}`,
    },
    {
      titleEn: '2. Annual Economy, Trade & Inflation',
      titleHi: '2. वार्षिक अर्थव्यवस्था, व्यापार व महंगाई',
      polarity: annEconPol,
      polarityLabelEn: polarityLabels(annEconPol).en,
      polarityLabelHi: polarityLabels(annEconPol).hi,
      detailEn: `${diwali.outlookEn} ${diwali.saturnMarsRelationEn} Long-term backdrop: ${cycles[0]?.cycleEraEn || ''}`,
      detailHi: `${diwali.outlookHi} ${diwali.saturnMarsRelationHi} दीर्घकालिक वैश्विक प्रभाव: ${cycles[0]?.cycleEraHi || ''}`,
    },
    {
      titleEn: '3. Annual Monsoon, Agriculture & Food Supply',
      titleHi: '3. वार्षिक वर्षा, मानसून, कृषि व अनाज उत्पादन',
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
