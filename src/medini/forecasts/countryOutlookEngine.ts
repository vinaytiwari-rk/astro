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

  const dailySections: DetailedDomainPrediction[] = [
    {
      titleEn: '1. Politics, Leadership & Public Mood',
      titleHi: '1. राजनीति, शासन और जन-मन',
      polarity: polPol,
      polarityLabelEn: polarityLabels(polPol).en,
      polarityLabelHi: polarityLabels(polPol).hi,
      detailEn:
        polPol === 'negative'
          ? `Today brings heightened political pressure and public debate in ${c.capital}. With the Moon transiting ${moon?.nakshatraName || 'its current star'} and overall planetary strain at ${radar.strainScore}/100, administrative announcements may face pushback or sudden revisions. Leaders should avoid confrontational statements today.`
          : polPol === 'positive'
            ? `A constructive and stable day for governance in ${c.nameEn}. The Moon in ${moon?.nakshatraName || 'a supportive star'} and favorable stellar alignment support smooth policy execution, diplomatic dialogue, and calm public sentiment.`
            : `Mixed administrative currents in ${c.nameEn} today. Routine governance moves ahead smoothly in ${c.capital}, though opposition voices or policy scrutiny remain active while Moon transits ${moon?.nakshatraName || ''}.`,
      detailHi:
        polPol === 'negative'
          ? `आज ${c.nameHi} (${c.capital}) में शासन व राजनीतिक स्तर पर दबाव और तीखी बहस का वातावरण रह सकता है। चंद्रमा के ${moon?.nakshatraName || ''} नक्षत्र में गोचर और ग्रह तनाव स्कोर (${radar.strainScore}/100) के कारण लिए गए फैसलों का विरोध या अचानक बदलाव संभव है। आज बड़े विवादित बयानों से बचना बेहतर रहेगा।`
          : polPol === 'positive'
            ? `आज ${c.nameHi} के प्रशासन और नेतृत्व के लिए सकारात्मक दिन है। ${moon?.nakshatraName || ''} नक्षत्र में चंद्रमा की अनुकूल स्थिति से सरकारी कामकाज सुचारु रूप से आगे बढ़ेंगे, महत्वपूर्ण बैठकों में सहमति बनेगी और जन-मानस शांत रहेगा।`
            : `आज ${c.nameHi} में शासन-प्रशासन की स्थिति मिली-जुली रहेगी। दैनिक सरकारी कार्य समय पर पूरे होंगे, लेकिन ${moon?.nakshatraName || ''} चंद्रमा के प्रभाव से कुछ नीतिगत विषयों पर समीक्षा और चर्चा बनी रह सकती है।`,
    },
    {
      titleEn: '2. Economy, Trade & Commodity Markets',
      titleHi: '2. अर्थव्यवस्था, व्यापार और वस्तु बाज़ार',
      polarity: econPol,
      polarityLabelEn: polarityLabels(econPol).en,
      polarityLabelHi: polarityLabels(econPol).hi,
      detailEn:
        mercury?.isRetrograde
          ? `With Mercury retrograde in ${mercury.signName}, markets and financial announcements may experience intraday volatility or data revisions. Bullish price pressure is indicated in sectors linked to ${bullishPlanets.join(', ') || 'energy/metals'}, while ${bearishPlanets.join(', ') || 'consumer goods'} remain softer. Avoid impulsive large positions.`
          : `Commercial activity in ${c.nameEn} shows ${econPol === 'positive' ? 'steady and constructive momentum' : 'selective movement'}. Jupiter in ${jupiter?.signName || ''} supports banking and institutional confidence, while commodity signals point toward firmness in ${bullishPlanets.join(', ') || 'select metals'} and moderation in ${bearishPlanets.join(', ') || 'grains/textiles'}.`,
      detailHi:
        mercury?.isRetrograde
          ? `बुध के ${mercury.signName} में वक्री होने के कारण आज शेयर बाज़ार, बैंकिंग व व्यापारिक आंकड़ों में उतार-चढ़ाव रह सकता है। ग्रह स्थिति के अनुसार ${bullishPlanets.join(', ') || 'धातु/ऊर्जा'} से जुड़ी वस्तुओं में तेजी और ${bearishPlanets.join(', ') || 'दैनिक उपभोग'} वर्ग में नरमी रह सकती है। बड़े आर्थिक निवेश में जल्दबाज़ी न करें।`
          : `${c.nameHi} के व्यापार और बाज़ार में आज ${econPol === 'positive' ? 'सकारात्मक और स्थिर गति' : 'संतुलित चाल'} देखने को मिल सकती है। गुरु के ${jupiter?.signName || ''} में होने से बैंकिंग व संस्थागत भरोसा मजबूत रहेगा; वस्तु बाज़ार में ${bullishPlanets.join(', ') || 'चुनिंदा क्षेत्रों'} में मजबूती और ${bearishPlanets.join(', ') || 'अनाज/वस्त्र'} में सामान्य या मंदी का रुख संभावित है।`,
    },
    {
      titleEn: '3. Weather, Rainfall & Public Safety',
      titleHi: '3. मौसम, वर्षा और जन-सुरक्षा',
      polarity: weatherPol,
      polarityLabelEn: polarityLabels(weatherPol).en,
      polarityLabelHi: polarityLabels(weatherPol).hi,
      detailEn:
        weatherPol === 'negative'
          ? `Heightened atmospheric and tidal sensitivity today (Sun–Moon angle ${radar.sunMoonElongationDeg}°). Local weather shifts, strong winds, or transport delays are possible in vulnerable zones of ${c.nameEn}. Follow official weather advisories for travel.`
          : `Weather and public infrastructure across ${c.nameEn} remain largely steady today (${bookRb.nakshatraSankhyaBodhak.resultEn}). Routine rail, road, and aviation movement faces no major planetary disruption.`,
      detailHi:
        weatherPol === 'negative'
          ? `आज सूर्य–चंद्र के कोणीय दबाव (${radar.sunMoonElongationDeg}°) और चंद्र-मंगल स्थिति के कारण ${c.nameHi} के संवेदनशील हिस्सों में मौसम में अचानक बदलाव, तेज़ हवा, वर्षा या यातायात में देरी की संभावना है। यात्रा से पहले आधिकारिक मौसम सूचना देख लें।`
          : `आज ${c.nameHi} में मौसम और जन-सुरक्षा की स्थिति सामान्य व अनुकूल रहने के संकेत हैं (${bookRb.nakshatraSankhyaBodhak.resultHi})। सड़क, रेल व हवाई यातायात सामान्य रूप से सुचारु रहने की उम्मीद है।`,
    },
    {
      titleEn: '4. Foreign Relations & Border Security',
      titleHi: '4. विदेश संबंध और सीमा सुरक्षा',
      polarity: secPol,
      polarityLabelEn: polarityLabels(secPol).en,
      polarityLabelHi: polarityLabels(secPol).hi,
      detailEn:
        secPol === 'negative'
          ? `Mars (${mars?.signName || ''}) and Saturn (${saturn?.signName || ''}) separation (${radar.marsSaturnSeparationDeg}°) activates defense and diplomatic sensitivity for ${c.nameEn}. Border vigilance and measured foreign-policy communication are advised.`
          : `Diplomatic channels and border security remain stable for ${c.nameEn} today. Constructive bilateral talks and trade coordination are favored.`,
      detailHi:
        secPol === 'negative'
          ? `मंगल (${mars?.signName || ''}) और शनि (${saturn?.signName || ''}) के प्रभाव से आज ${c.nameHi} के लिए सीमा सुरक्षा व कूटनीतिक मोर्चे पर सतर्कता जरूरी है। रक्षा व विदेश मामलों में संयमित और सावधानीपूर्ण रुख लाभदायक रहेगा।`
          : `आज ${c.nameHi} के अंतर्राष्ट्रीय संबंधों और सीमा सुरक्षा की स्थिति शांत व स्थिर रहने के संकेत हैं। द्विपक्षीय बातचीत और व्यापारिक सहयोग के लिए समय अनुकूल है।`,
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
      titleEn: '1. Monthly Political & Public Focus',
      titleHi: '1. मासिक राजनीतिक व प्रशासनिक दिशा',
      polarity: monPolPos,
      polarityLabelEn: polarityLabels(monPolPos).en,
      polarityLabelHi: polarityLabels(monPolPos).hi,
      detailEn: `This month's New Moon (${lunation.newMoonUtcIso.slice(0, 10)} in ${lunation.newMoonSign}) activates House ${lunHouse} of ${c.nameEn}'s annual chart, while the Full Moon (${lunation.fullMoonUtcIso.slice(0, 10)}) brings public matters to a peak. Expect major focus on ${lunHouse <= 4 ? 'domestic welfare, public infrastructure, and cost of living' : lunHouse <= 8 ? 'foreign partnerships, defense readiness, and legal reforms' : 'executive leadership, national budget, and global standing'}.`,
      detailHi: `इस माह की अमावस्या (${lunation.newMoonUtcIso.slice(0, 10)}, ${lunation.newMoonSign}) ${c.nameHi} की वार्षिक कुंडली के ${lunHouse}वें भाव को सक्रिय कर रही है, और पूर्णिमा (${lunation.fullMoonUtcIso.slice(0, 10)}) जन-मन व घटनाओं को चरम पर लाएगी। इस महीने मुख्य रूप से ${lunHouse <= 4 ? 'घरेलू अर्थव्यवस्था, आम जनता की सुविधाओं और बुनियादी ढाँचे' : lunHouse <= 8 ? 'विदेश नीति, रक्षा तैयारियों और कानूनी/संविदा सुधारों' : 'शीर्ष नेतृत्व, राजकोष और अंतर्राष्ट्रीय प्रतिष्ठा'} पर विशेष ध्यान रहेगा।`,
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
      titleEn: `1. Annual Governance & National Direction (${year})`,
      titleHi: `1. वार्षिक शासन, नेतृत्व व राष्ट्रीय दिशा (${year})`,
      polarity: annPolPol,
      polarityLabelEn: polarityLabels(annPolPol).en,
      polarityLabelHi: polarityLabels(annPolPol).hi,
      detailEn: `For ${year}, ${c.nameEn} enters the ${sam.samvatsaraNameEn} cycle with King ${sam.rajaLord} and Minister ${sam.mantriLord}. The annual chart rises in ${ingress.ascendantSign} (${ingress.ascendantModality}), indicating ${ingress.modalityMeaningEn}${bookRb.angaAfflictions.length > 0 ? ` Watchful note: ${bookRb.angaAfflictions.map((a) => a.indicationEn).join('; ')}.` : ''}`,
      detailHi: `वर्ष ${year} में ${c.nameHi} के लिए ${sam.samvatsaraNameHi} संवत्सर चल रहा है, जिसमें वर्ष के राजा ${sam.rajaLord} और मंत्री ${sam.mantriLord} हैं। वार्षिक लग्न ${ingress.ascendantSign} (${ingress.ascendantModality}) होने से ${ingress.modalityMeaningHi}${bookRb.angaAfflictions.length > 0 ? ` विशेष सावधानी: ${bookRb.angaAfflictions.map((a) => a.indicationHi).join('; ')}।` : ''}`,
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
