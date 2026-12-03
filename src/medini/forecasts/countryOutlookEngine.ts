import type { AyanamsaId, NodeMode } from '../../astro/types';
import { computeMediniSamvatsara, computeMediniSnapshot } from '../astronomy/mediniCalculationEngine';
import { computeNewMoonDiwaliReport } from '../classical/knRaoMundaneEngine';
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
  };
  monthly: {
    lunationWindow: string;
    summaryEn: string;
    summaryHi: string;
    focusAreasEn: string;
    focusAreasHi: string;
  };
  annual: {
    samvatsaraLabel: string;
    ingressSign: string;
    summaryEn: string;
    summaryHi: string;
    watchPointsEn: string;
    watchPointsHi: string;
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

  const moon = dailySnap.planets.find((p) => p.id === 'Moon');
  const mars = dailySnap.planets.find((p) => p.id === 'Mars');
  const mercury = dailySnap.planets.find((p) => p.id === 'Mercury');
  const jupiter = dailySnap.planets.find((p) => p.id === 'Jupiter');

  const moonHouse = moon ? ((moon.signIndex - dailySnap.ascendantSignIndex + 12) % 12) + 1 : 1;
  const marsHouse = mars ? ((mars.signIndex - dailySnap.ascendantSignIndex + 12) % 12) + 1 : 1;

  const isElevatedStress = stress > support || marsHouse === 1 || marsHouse === 7 || marsHouse === 8;

  const moodBadgeEn = isElevatedStress ? 'Watchful / Active' : support > stress ? 'Supportive / Steady' : 'Balanced';
  const moodBadgeHi = isElevatedStress ? 'सक्रिय व सतर्क' : support > stress ? 'सहयोगी व स्थिर' : 'संतुलित';

  const politicsEn = isElevatedStress
    ? `Leadership and policy circles in ${c.capital} face active debates today (${moon?.nakshatraName || ''} Moon). Avoid hasty diplomatic reactions.`
    : `Steady governance rhythm in ${c.capital} today; constructive administrative and diplomatic meetings are favored.`;
  const politicsHi = isElevatedStress
    ? `आज ${c.nameHi} (${c.capital}) में प्रशासन व नीतिगत मुद्दों पर तीव्र बहस या सक्रियता रह सकती है (चंद्रमा ${moon?.nakshatraName || ''} में)।`
    : `आज ${c.nameHi} में शासन व कूटनीतिक कामकाज सामान्य व संतुलित गति से आगे बढ़ेंगे।`;

  const economyEn = mercury?.isRetrograde
    ? 'Markets and trade announcements may see short-term revisions or sideways movement today; verify financial data carefully.'
    : `Commerce and banking sentiment remains ${support >= stress ? 'constructive' : 'cautious'} with ${jupiter?.signName || ''} Jupiter influence.`;
  const economyHi = mercury?.isRetrograde
    ? 'व्यापार व शेयर बाज़ार में आज उतार-चढ़ाव या आंकड़ों में संशोधन संभव है; बड़े निवेश में सावधानी रखें।'
    : `${c.nameHi} के व्यापार, बैंकिंग व बाज़ार में आज ${support >= stress ? 'स्थिर से सकारात्मक' : 'सतर्क'} रुझान रहेगा।`;

  const weatherSafetyEn =
    moonHouse === 4 || moonHouse === 8 || marsHouse === 4
      ? 'Keep an eye on local weather updates, transport delays, and coastal/wind advisories.'
      : 'Normal seasonal weather pattern; routine travel and public infrastructure remain steady.';
  const weatherSafetyHi =
    moonHouse === 4 || moonHouse === 8 || marsHouse === 4
      ? 'आज स्थानीय मौसम, तेज़ हवा/बारिश व यातायात अलर्ट पर नज़र रखना उचित रहेगा।'
      : 'मौसम व यातायात सामान्यतः स्थिर रहने के संकेत हैं।';

  // Monthly: Aries Ingress + Lunation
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

  const monthlySummaryEn = `This month's New Moon (${lunation.newMoonUtcIso.slice(0, 10)}) activates House ${lunation.newMoonHouseInIngress} for ${c.nameEn}, spotlighting ${lunation.newMoonHouseInIngress <= 4 ? 'domestic economy, public mood & infrastructure' : lunation.newMoonHouseInIngress <= 8 ? 'foreign ties, security & trade agreements' : 'national leadership, treasury & global standing'}.`;
  const monthlySummaryHi = `इस माह की अमावस्या (${lunation.newMoonUtcIso.slice(0, 10)}) ${c.nameHi} की वार्षिक कुंडली के ${lunation.newMoonHouseInIngress}वें भाव को सक्रिय करती है, जिससे ${lunation.newMoonHouseInIngress <= 4 ? 'घरेलू अर्थव्यवस्था, कृषि व जन-सुविधाओं' : lunation.newMoonHouseInIngress <= 8 ? 'विदेश संबंध, सुरक्षा व व्यापारिक समझौतों' : 'नेतृत्व, राजकोष व अंतर्राष्ट्रीय छवि'} पर विशेष ध्यान रहेगा।`;

  const acg = (params.acgHits || computeMundaneAstrocartography(utcMs)).filter((h) => h.countryId === c.countryId);
  const focusAreasEn = acg.length > 0
    ? `Astrocartography highlight: ${acg[0].meaningEn}`
    : `SBC Vedha status: ${sbcCountry?.statusEn || 'Balanced'}.`;
  const focusAreasHi = acg.length > 0
    ? `एस्ट्रोकार्टोग्राफी संकेत: ${acg[0].meaningHi}`
    : `सर्वतोभद्र चक्र स्थिति: ${sbcCountry?.statusHi || 'संतुलित'}।`;

  // Annual: Samvatsara + Aries Ingress + Diwali New Moon + Outer Cycles
  const sam = computeMediniSamvatsara({ year, ayanamsha, offsetMinutes: c.offsetMinutes });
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

  const annualSummaryEn = `For ${year}, ${c.nameEn}'s Aries Ingress rises in ${ingress.ascendantSign} (${ingress.ascendantModality}) alongside ${sam.samvatsaraNameEn}. ${ingress.modalityMeaningEn}`;
  const annualSummaryHi = `${year} में ${c.nameHi} का Aries Ingress ${ingress.ascendantSign} (${ingress.ascendantModality}) लग्न में है और ${sam.samvatsaraNameHi} संवत्सर चल रहा है। ${ingress.modalityMeaningHi}`;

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
    },
    monthly: {
      lunationWindow: lunation.monthLabel,
      summaryEn: monthlySummaryEn,
      summaryHi: monthlySummaryHi,
      focusAreasEn,
      focusAreasHi,
    },
    annual: {
      samvatsaraLabel: `${sam.samvatsaraNameEn} / ${sam.samvatsaraNameHi}`,
      ingressSign: `${ingress.ascendantSign} (${ingress.ascendantModality})`,
      summaryEn: annualSummaryEn,
      summaryHi: annualSummaryHi,
      watchPointsEn,
      watchPointsHi,
    },
  };
}
