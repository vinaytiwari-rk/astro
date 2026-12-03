import type { AyanamsaId, NodeMode } from '../../astro/types';
import { computeMediniSamvatsara, computeMediniSnapshot } from '../astronomy/mediniCalculationEngine';
import { evaluateArghaAndTejiMandi } from '../classical/mediniArghaTejiMandiEngine';
import { evaluateMediniBookRulebook } from '../classical/mediniBookRulebookEngine';
import { computeMediniMeteorologyReport } from '../classical/mediniMeteorologyEngine';
import { computeNewMoonDiwaliReport } from '../classical/knRaoMundaneEngine';
import { computeLiveSkyRadar } from '../classical/liveSkyRadarEngine';
import { computeSarvatobhadraReport } from '../classical/sarvatobhadraEngine';
import {
  computeMonthlyLunationTrigger,
  computeMundaneAstrocartography,
  computeOuterPlanetCycles,
  computeTropicalIngressChart,
} from '../western/westernMundaneEngine';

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
    moodBadgeEn: string;
    moodBadgeHi: string;
    politicsEn: string;
    politicsHi: string;
    economyEn: string;
    economyHi: string;
    weatherSafetyEn: string;
    weatherSafetyHi: string;
    rulesApplied: string[];
  };
  monthly: {
    lunationWindow: string;
    summaryEn: string;
    summaryHi: string;
    focusAreasEn: string;
    focusAreasHi: string;
    commoditySignalsEn: string;
    commoditySignalsHi: string;
    rulesApplied: string[];
  };
  annual: {
    samvatsaraLabel: string;
    ingressSign: string;
    summaryEn: string;
    summaryHi: string;
    weatherCropEn: string;
    weatherCropHi: string;
    watchPointsEn: string;
    watchPointsHi: string;
    rulesApplied: string[];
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
];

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
    evaluateMediniBookRulebook({ year, monthZeroIndexed: month, utcMs, ayanamsha, nodeMode });
  const radar =
    params.skyRadar ||
    computeLiveSkyRadar({ utcMs, ayanamsha, nodeMode });

  const moon = dailySnap.planets.find((p) => p.id === 'Moon');
  const mars = dailySnap.planets.find((p) => p.id === 'Mars');
  const mercury = dailySnap.planets.find((p) => p.id === 'Mercury');
  const jupiter = dailySnap.planets.find((p) => p.id === 'Jupiter');

  const moonHouse = moon ? ((moon.signIndex - dailySnap.ascendantSignIndex + 12) % 12) + 1 : 1;
  const marsHouse = mars ? ((mars.signIndex - dailySnap.ascendantSignIndex + 12) % 12) + 1 : 1;
  const isElevatedStress = stress > support || marsHouse === 1 || marsHouse === 7 || marsHouse === 8 || radar.strainScore >= 40;

  const moodBadgeEn = isElevatedStress ? 'Watchful / Active' : support > stress ? 'Supportive / Steady' : 'Balanced';
  const moodBadgeHi = isElevatedStress ? 'सक्रिय व सतर्क' : support > stress ? 'सहयोगी व स्थिर' : 'संतुलित';

  // Daily Politics (SBC Vedha + Sky Strain + Moon Nakshatra)
  const politicsEn = isElevatedStress
    ? `Leadership in ${c.capital} faces active policy friction today (Moon in ${moon?.nakshatraName || ''}, Strain ${radar.strainScore}/100, SBC: ${sbcCountry?.statusEn || ''}).`
    : `Steady governance rhythm in ${c.capital} today (Moon in ${moon?.nakshatraName || ''}, SBC: ${sbcCountry?.statusEn || 'Balanced'}).`;
  const politicsHi = isElevatedStress
    ? `आज ${c.nameHi} (${c.capital}) में प्रशासन व नीतिगत मुद्दों पर सक्रियता व दबाव रह सकता है (चंद्रमा ${moon?.nakshatraName || ''}, आकाश तनाव ${radar.strainScore}/100, सर्वतोभद्र: ${sbcCountry?.statusHi || ''})।`
    : `आज ${c.nameHi} में शासन व कूटनीतिक कामकाज सामान्य व संतुलित गति से आगे बढ़ेंगे (चंद्रमा ${moon?.nakshatraName || ''}, सर्वतोभद्र: ${sbcCountry?.statusHi || 'संतुलित'})।`;

  // Daily Economy (M10 Graha Char + SBC Commodity Alerts + Mercury state)
  const bullishPlanets = bookRb.grahaCharMonthly.filter((g) => g.commodityTrend.includes('Bullish')).map((g) => g.planetId);
  const bearishPlanets = bookRb.grahaCharMonthly.filter((g) => g.commodityTrend.includes('Bearish')).map((g) => g.planetId);
  const economyEn = mercury?.isRetrograde
    ? `Mercury retrograde signals short-term price/data revisions; M10 Graha Char shows bullish (Teji) pressure on ${bullishPlanets.join(', ') || 'none'} vs bearish (Mandi) on ${bearishPlanets.join(', ') || 'none'}.`
    : `Commerce & commodities: M10 Graha Char indicates Teji (bullish) for ${bullishPlanets.join(', ') || 'none'} and Mandi (bearish) for ${bearishPlanets.join(', ') || 'none'} (Jupiter in ${jupiter?.signName || ''}).`;
  const economyHi = mercury?.isRetrograde
    ? `बुध वक्री होने से बाज़ार व व्यापार में उतार-चढ़ाव संभव; अध्याय-10 ग्रहचार से ${bullishPlanets.join(', ') || 'कोई नहीं'} क्षेत्रों में तेजी व ${bearishPlanets.join(', ') || 'कोई नहीं'} में मंदी के संकेत हैं।`
    : `व्यापार व वस्तु बाज़ार (अध्याय 10): ${bullishPlanets.join(', ') || 'कोई नहीं'} से जुड़ी वस्तुओं में तेजी तथा ${bearishPlanets.join(', ') || 'कोई नहीं'} वर्ग में मंदी/स्थिरता के संकेत (गुरु ${jupiter?.signName || ''} में)।`;

  // Daily Weather & Safety (Ch 6 Nakshatra Sankhya Bodhak + M6-016 + M6-018)
  const rainYogaNoteHi = bookRb.planetaryRainfallYogas[0]?.indicationHi || bookRb.nakshatraSankhyaBodhak.resultHi;
  const rainYogaNoteEn = bookRb.planetaryRainfallYogas[0]?.indicationEn || bookRb.nakshatraSankhyaBodhak.resultEn;
  const weatherSafetyEn =
    moonHouse === 4 || moonHouse === 8 || marsHouse === 4 || bookRb.prashnaRainfall.length > 0
      ? `Classical Ch.6 Weather Check: ${rainYogaNoteEn} Monitor local weather & transport.`
      : `Classical Ch.6 Weather Check: ${rainYogaNoteEn}`;
  const weatherSafetyHi =
    moonHouse === 4 || moonHouse === 8 || marsHouse === 4 || bookRb.prashnaRainfall.length > 0
      ? `अध्याय-6 मौसम सूत्र: ${rainYogaNoteHi} स्थानीय मौसम व यातायात पर नज़र रखें।`
      : `अध्याय-6 मौसम सूत्र: ${rainYogaNoteHi}`;

  const dailyRulesApplied = [
    ...bookRb.nakshatraSankhyaBodhak.ruleIds,
    ...bookRb.planetaryRainfallYogas.map((y) => y.ruleId),
    ...bookRb.prashnaRainfall.map((p) => p.ruleId),
    'M9-SBC',
    'M10-GRAHACHAR',
  ];

  // Monthly: Aries Ingress + Lunation + Ch 10 Graha Char + Ch 11 Eclipse + ACG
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

  const monthlySummaryEn = `New Moon (${lunation.newMoonUtcIso.slice(0, 10)}) activates House ${lunation.newMoonHouseInIngress} for ${c.nameEn}, spotlighting ${lunation.newMoonHouseInIngress <= 4 ? 'domestic economy, agriculture & public welfare' : lunation.newMoonHouseInIngress <= 8 ? 'foreign ties, defense & trade treaties' : 'national leadership, treasury & global standing'}.`;
  const monthlySummaryHi = `इस माह की अमावस्या (${lunation.newMoonUtcIso.slice(0, 10)}) ${c.nameHi} की वार्षिक कुंडली के ${lunation.newMoonHouseInIngress}वें भाव को सक्रिय करती है — ${lunation.newMoonHouseInIngress <= 4 ? 'घरेलू अर्थव्यवस्था, कृषि व जन-सुविधाओं' : lunation.newMoonHouseInIngress <= 8 ? 'विदेश संबंध, सुरक्षा व व्यापारिक समझौतों' : 'नेतृत्व, राजकोष व अंतर्राष्ट्रीय छवि'} पर विशेष प्रभाव।`;

  const acg = (params.acgHits || computeMundaneAstrocartography(utcMs)).filter((h) => h.countryId === c.countryId);
  const focusAreasEn = acg.length > 0
    ? `Astrocartography: ${acg[0].meaningEn} | Eclipse Watch (M11): ${bookRb.eclipseMonthRules[0]?.indicationEn || ''}`
    : `SBC Vedha: ${sbcCountry?.statusEn || 'Balanced'} | Eclipse Watch (M11): ${bookRb.eclipseMonthRules[0]?.indicationEn || ''}`;
  const focusAreasHi = acg.length > 0
    ? `एस्ट्रोकार्टोग्राफी: ${acg[0].meaningHi} | ग्रहण नियम (M11): ${bookRb.eclipseMonthRules[0]?.indicationHi || ''}`
    : `सर्वतोभद्र: ${sbcCountry?.statusHi || 'संतुलित'} | ग्रहण नियम (M11): ${bookRb.eclipseMonthRules[0]?.indicationHi || ''}`;

  const commoditySignalsEn = `Ch.10 Monthly Graha Char (${bookRb.conflictingTrendsCount} conflicting signals): ${bookRb.grahaCharMonthly.slice(0, 4).map((g) => `${g.planetId} (${g.signName}) -> ${g.commodityTrend}`).join(' · ')}`;
  const commoditySignalsHi = `अध्याय-10 मासिक ग्रहचार (${bookRb.conflictingTrendsCount} विरोधाभासी संकेत): ${bookRb.grahaCharMonthly.slice(0, 4).map((g) => `${g.planetId} (${g.signName}) → ${g.commodityTrend}`).join(' · ')}`;

  // Annual: Samvatsara (Ch 1) + 10 Officials + 9 Megha/12 Naga + 4 Stambha + Rohini Vasa (Ch 2,3,5) + Sasya Jataka (Ch 7) + K.N. Rao + Western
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

  const angaAlertHi = bookRb.angaAfflictions.length > 0
    ? ` संवत्सर अंग वेध (M1-006): ${bookRb.angaAfflictions.map((a) => a.indicationHi).join('; ')}।`
    : '';
  const angaAlertEn = bookRb.angaAfflictions.length > 0
    ? ` Samvatsara Anga (M1-006): ${bookRb.angaAfflictions.map((a) => a.indicationEn).join('; ')}.`
    : '';

  const annualSummaryEn = `For ${year}, ${sam.samvatsaraNameEn} (Group Lord: ${bookRb.samvatsaraGroupLord.lord}) has Raja ${sam.rajaLord} & Mantri ${sam.mantriLord}, alongside ${ingress.ascendantSign} (${ingress.ascendantModality}) Aries Ingress.${angaAlertEn}`;
  const annualSummaryHi = `${year} में ${sam.samvatsaraNameHi} संवत्सर (समूह अधिपति: ${bookRb.samvatsaraGroupLord.lord}) में राजा ${sam.rajaLord} व मंत्री ${sam.mantriLord} हैं, तथा Aries Ingress ${ingress.ascendantSign} (${ingress.ascendantModality}) लग्न में है।${angaAlertHi}`;

  const weatherCropEn = `Ch.2–5 Weather: ${meteorology.megha.nameEn} Megha, ${meteorology.naga.nameEn} Naga, ${meteorology.activeStambhaCount}/4 Stambhas, Rohini Vasa in ${meteorology.rohiniVasa.vasaLocation}. Ch.7 Crops: Sharad (${argha.sharadSasya.cropSupplyOutlookEn}) & Grishma (${argha.grishmaSasya.cropSupplyOutlookEn}).`;
  const weatherCropHi = `अध्याय 2–5 मौसम: ${meteorology.megha.nameHi} मेघ, ${meteorology.naga.nameHi} नाग, ${meteorology.activeStambhaCount}/4 संवत् स्तम्भ, रोहिणी वास (${meteorology.rohiniVasa.vasaLocationHi})। अध्याय 7 कृषि: शरद (${argha.sharadSasya.cropSupplyOutlookHi}) व ग्रीष्म सस्य (${argha.grishmaSasya.cropSupplyOutlookHi})।`;

  const watchPointsEn = `${diwali.outlookEn} Global backdrop: ${cycles[0]?.cycleEraEn || ''}`;
  const watchPointsHi = `${diwali.outlookHi} वैश्विक पृष्ठभूमि: ${cycles[0]?.cycleEraHi || ''}`;

  return {
    country: c,
    daily: {
      moodBadgeEn,
      moodBadgeHi,
      politicsEn,
      politicsHi,
      economyEn,
      economyHi,
      weatherSafetyEn,
      weatherSafetyHi,
      rulesApplied: dailyRulesApplied,
    },
    monthly: {
      lunationWindow: lunation.monthLabel,
      summaryEn: monthlySummaryEn,
      summaryHi: monthlySummaryHi,
      focusAreasEn,
      focusAreasHi,
      commoditySignalsEn,
      commoditySignalsHi,
      rulesApplied: ['M10-GRAHACHAR', 'M11-001', 'WESTERN-LUNATION', 'ACG-LINES'],
    },
    annual: {
      samvatsaraLabel: `${sam.samvatsaraNameEn} / ${sam.samvatsaraNameHi}`,
      ingressSign: `${ingress.ascendantSign} (${ingress.ascendantModality})`,
      summaryEn: annualSummaryEn,
      summaryHi: annualSummaryHi,
      weatherCropEn,
      weatherCropHi,
      watchPointsEn,
      watchPointsHi,
      rulesApplied: ['M1-001..006', 'M2-ADHIKARI', 'M2-MEGHA-NAGA', 'M3-STAMBHA', 'M5-ROHINI-VASA', 'M7-SASYA', 'KN-RAO-DIWALI', 'ARIES-INGRESS'],
    },
  };
}
