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
import {
  evaluateCrimeAndLawOrder,
  evaluateDiseaseAndHealthSector,
  evaluateFarmersForestsAndAnimals,
  evaluatePoliticsAndFuturePossibilities,
  evaluateSeasonalWeatherAndHazards,
  type DetailedPredictionItem,
} from './mediniSectorForecasts';

export type PredictionPolarity = 'positive' | 'mixed' | 'negative';

export interface DetailedDomainPrediction {
  titleEn: string;
  titleHi: string;
  polarity: PredictionPolarity;
  polarityLabelEn: string;
  polarityLabelHi: string;
  detailEn: string;
  detailHi: string;
  items?: DetailedPredictionItem[];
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

  const weeklyUtcMs = utcMs + 3.5 * 86_400_000;
  const monthlyUtcMs = utcMs + 15 * 86_400_000;
  const annualUtcMs = utcMs + 180 * 86_400_000;

  const weeklySnap = computeMediniSnapshot({ utcMs: weeklyUtcMs, latitude: c.lat, longitude: c.lon, timezone: c.timezone, utcOffsetMinutes: c.offsetMinutes, ayanamsha, nodeMode });
  const monthlySnap = computeMediniSnapshot({ utcMs: monthlyUtcMs, latitude: c.lat, longitude: c.lon, timezone: c.timezone, utcOffsetMinutes: c.offsetMinutes, ayanamsha, nodeMode });
  const annualSnap = computeMediniSnapshot({ utcMs: annualUtcMs, latitude: c.lat, longitude: c.lon, timezone: c.timezone, utcOffsetMinutes: c.offsetMinutes, ayanamsha, nodeMode });

  const sbcWeekly = computeSarvatobhadraReport({ utcMs: weeklyUtcMs, ayanamsha, nodeMode });
  const sbcMonthly = computeSarvatobhadraReport({ utcMs: monthlyUtcMs, ayanamsha, nodeMode });
  const sbcAnnual = computeSarvatobhadraReport({ utcMs: annualUtcMs, ayanamsha, nodeMode });

  const radarWeekly = computeLiveSkyRadar({ utcMs: weeklyUtcMs, ayanamsha, nodeMode });
  const radarMonthly = computeLiveSkyRadar({ utcMs: monthlyUtcMs, ayanamsha, nodeMode });
  const radarAnnual = computeLiveSkyRadar({ utcMs: annualUtcMs, ayanamsha, nodeMode });

  const isIndia = c.countryId === 'IN';
  const indiaDaily = isIndia ? evaluateAllIndianStatesAndUts(dailySnap, sbc, radar, 'Daily') : null;
  const indiaWeekly = isIndia ? evaluateAllIndianStatesAndUts(weeklySnap, sbcWeekly, radarWeekly, 'Weekly') : null;
  const indiaMonthly = isIndia ? evaluateAllIndianStatesAndUts(monthlySnap, sbcMonthly, radarMonthly, 'Monthly') : null;
  const indiaAnnual = isIndia ? evaluateAllIndianStatesAndUts(annualSnap, sbcAnnual, radarAnnual, 'Annual') : null;

  const diploDaily = evaluateForeignRelations(c.countryId, c.nameEn, c.nameHi, dailySnap, sbc, radar, 'Daily');
  const diploWeekly = evaluateForeignRelations(c.countryId, c.nameEn, c.nameHi, weeklySnap, sbcWeekly, radarWeekly, 'Weekly');
  const diploMonthly = evaluateForeignRelations(c.countryId, c.nameEn, c.nameHi, monthlySnap, sbcMonthly, radarMonthly, 'Monthly');
  const diploAnnual = evaluateForeignRelations(c.countryId, c.nameEn, c.nameHi, annualSnap, sbcAnnual, radarAnnual, 'Annual');

  const weatherDaily = evaluateSeasonalWeatherAndHazards(c.countryId, utcMs, dailySnap, radar, 'Daily');
  const weatherWeekly = evaluateSeasonalWeatherAndHazards(c.countryId, weeklyUtcMs, weeklySnap, radarWeekly, 'Weekly');
  const weatherMonthly = evaluateSeasonalWeatherAndHazards(c.countryId, monthlyUtcMs, monthlySnap, radarMonthly, 'Monthly');
  const weatherAnnual = evaluateSeasonalWeatherAndHazards(c.countryId, annualUtcMs, annualSnap, radarAnnual, 'Annual');

  const healthBundle = evaluateDiseaseAndHealthSector(utcMs, dailySnap, radar);
  const agriForestBundle = evaluateFarmersForestsAndAnimals(utcMs, dailySnap);
  const crimeBundle = evaluateCrimeAndLawOrder(dailySnap, radar);
  const politicsDaily = evaluatePoliticsAndFuturePossibilities(c.nameEn, c.nameHi, dailySnap, sbc, radar, samForHorizon.rajaLord, samForHorizon.mantriLord, 'Daily');
  const politicsWeekly = evaluatePoliticsAndFuturePossibilities(c.nameEn, c.nameHi, weeklySnap, sbcWeekly, radarWeekly, samForHorizon.rajaLord, samForHorizon.mantriLord, 'Weekly');
  const politicsMonthly = evaluatePoliticsAndFuturePossibilities(c.nameEn, c.nameHi, monthlySnap, sbcMonthly, radarMonthly, samForHorizon.rajaLord, samForHorizon.mantriLord, 'Monthly');
  const politicsAnnual = evaluatePoliticsAndFuturePossibilities(c.nameEn, c.nameHi, annualSnap, sbcAnnual, radarAnnual, samForHorizon.rajaLord, samForHorizon.mantriLord, 'Annual');

  const buildRegionItems = (reg: ReturnType<typeof evaluateAllIndianStatesAndUts> | null): DetailedPredictionItem[] | undefined => {
    if (!reg) return undefined;
    const pos = reg.regions.filter((r) => r.polarity === 'positive');
    const mix = reg.regions.filter((r) => r.polarity === 'mixed');
    const neg = reg.regions.filter((r) => r.polarity === 'negative');
    return [
      {
        labelEn: `Favorable / Growth States & UTs (${pos.length})`,
        labelHi: `सकारात्मक / उन्नति वाले राज्य व केंद्र शासित प्रदेश (${pos.length})`,
        polarity: 'positive',
        textEn: pos.map((r) => `${r.spec.nameEn} (${r.spec.citiesEn})`).join('; ') || 'None',
        textHi: pos.map((r) => `${r.spec.nameHi} (${r.spec.citiesHi})`).join('; ') || 'कोई नहीं',
      },
      {
        labelEn: `Balanced / Watchful States & UTs (${mix.length})`,
        labelHi: `संतुलित / मध्यम राज्य व केंद्र शासित प्रदेश (${mix.length})`,
        polarity: 'mixed',
        textEn: mix.map((r) => `${r.spec.nameEn} (${r.spec.citiesEn})`).join('; ') || 'None',
        textHi: mix.map((r) => `${r.spec.nameHi} (${r.spec.citiesHi})`).join('; ') || 'कोई नहीं',
      },
      {
        labelEn: `High-Vigilance / Caution States & UTs (${neg.length})`,
        labelHi: `सतर्कता / दबाव वाले राज्य व केंद्र शासित प्रदेश (${neg.length})`,
        polarity: 'negative',
        textEn: neg.map((r) => `${r.spec.nameEn} (${r.spec.citiesEn})`).join('; ') || 'None',
        textHi: neg.map((r) => `${r.spec.nameHi} (${r.spec.citiesHi})`).join('; ') || 'कोई नहीं',
      },
    ];
  };

  const buildDiploItems = (d: ReturnType<typeof evaluateForeignRelations>): DetailedPredictionItem[] => {
    if (c.countryId !== 'IN') {
      return [{ labelEn: 'Diplomatic & Border Posture', labelHi: 'कूटनीति व सीमा स्थिति', polarity: d.polarity, textEn: d.detailEn, textHi: d.detailHi }];
    }
    const splitSection = (txt: string, key1: string, key2: string, key3: string) => {
      const i1 = txt.indexOf(key1);
      const i2 = txt.indexOf(key2);
      const i3 = txt.indexOf(key3);
      return {
        p1: i1 >= 0 && i2 > i1 ? txt.slice(i1 + key1.length, i2).trim() : txt,
        p2: i2 >= 0 && i3 > i2 ? txt.slice(i2 + key2.length, i3).trim() : '',
        p3: i3 >= 0 ? txt.slice(i3 + key3.length).trim() : '',
      };
    };
    const enParts = splitSection(d.detailEn, 'Friendly & Strategic Partners:', 'Neutral & Balancing Nations:', 'Enemy / Adversarial & High-Friction Nations:');
    const hiParts = splitSection(d.detailHi, 'मित्र व रणनीतिक साझेदार देश:', 'तटस्थ व संतुलित देश:', 'शत्रु / प्रतिद्वंद्वी व तनाव वाले देश:');
    return [
      { labelEn: 'Friendly & Strategic Partner Countries', labelHi: 'मित्र व रणनीतिक साझेदार देश', polarity: 'positive', textEn: enParts.p1, textHi: hiParts.p1 },
      { labelEn: 'Neutral & Balancing Countries', labelHi: 'तटस्थ व संतुलित देश', polarity: 'mixed', textEn: enParts.p2, textHi: hiParts.p2 },
      { labelEn: 'Enemy / Adversarial & High-Friction Countries', labelHi: 'शत्रु / प्रतिद्वंद्वी व तनाव वाले देश', polarity: 'negative', textEn: enParts.p3, textHi: hiParts.p3 },
    ];
  };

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
      titleEn: '1. Daily Politics, Governance & Future Possibilities',
      titleHi: '1. दैनिक राजनीति, शासन व भावी संभावनाएँ',
      polarity: politicsDaily.polarity,
      polarityLabelEn: polarityLabels(politicsDaily.polarity).en,
      polarityLabelHi: polarityLabels(politicsDaily.polarity).hi,
      detailEn: `${horizonTexts.dailyEn} Sky Configuration: ${planetaryDigestEn} Medini Diagnostics: ${panchakLabelEn}.`,
      detailHi: `${horizonTexts.dailyHi} ग्रहीय स्थिति: ${planetaryDigestHi} मेदिनी सूत्र: ${panchakLabelHi}।`,
      items: [
        { labelEn: 'Planetary & Panchakam Sky', labelHi: 'ग्रह व पंचकम स्थिति', polarity: polPol, textEn: `${planetaryDigestEn} ${panchakLabelEn}; SBC ${support} support / ${stress} stress.`, textHi: `${planetaryDigestHi} ${panchakLabelHi}; SBC ${support} शुभ / ${stress} दबाव।` },
        ...politicsDaily.items,
      ],
    },
    {
      titleEn: '2. Weather, Seasons, Rainfall, Fog, Snowfall & Heatwaves',
      titleHi: '2. मौसम, ऋतुएँ, वर्षा, कोहरा, हिमपात व लू/गर्मी',
      polarity: weatherDaily.polarity,
      polarityLabelEn: polarityLabels(weatherDaily.polarity).en,
      polarityLabelHi: polarityLabels(weatherDaily.polarity).hi,
      detailEn: weatherDaily.summaryEn,
      detailHi: weatherDaily.summaryHi,
      items: weatherDaily.items,
    },
    {
      titleEn: isIndia ? '3. All 28 Indian States, 8 UTs & Key Cities (Daily)' : '3. Regional States & Key Cities (Daily)',
      titleHi: isIndia ? '3. संपूर्ण भारत: 28 राज्य, 8 केंद्र शासित प्रदेश व प्रमुख नगर' : '3. क्षेत्रीय राज्य व प्रमुख नगर (दैनिक)',
      polarity: indiaDaily ? indiaDaily.polarity : polPol,
      polarityLabelEn: polarityLabels(indiaDaily ? indiaDaily.polarity : polPol).en,
      polarityLabelHi: polarityLabels(indiaDaily ? indiaDaily.polarity : polPol).hi,
      detailEn: indiaDaily ? indiaDaily.summaryEn : `Regional focus: ${statesListEn} (${c.capital}).`,
      detailHi: indiaDaily ? indiaDaily.summaryHi : `क्षेत्रीय केंद्र: ${statesListHi} (${c.capital})।`,
      items: buildRegionItems(indiaDaily),
    },
    {
      titleEn: '4. Foreign Relations: Friendly, Neutral & Enemy Countries',
      titleHi: '4. विदेश संबंध: मित्र, तटस्थ व शत्रु/प्रतिद्वंद्वी देश',
      polarity: diploDaily.polarity,
      polarityLabelEn: polarityLabels(diploDaily.polarity).en,
      polarityLabelHi: polarityLabels(diploDaily.polarity).hi,
      detailEn: diploDaily.detailEn,
      detailHi: diploDaily.detailHi,
      items: buildDiploItems(diploDaily),
    },
    {
      titleEn: '5. Disease, Public Health & Medical Sector',
      titleHi: '5. रोग, जन-स्वास्थ्य व चिकित्सा क्षेत्र',
      polarity: healthBundle.polarity,
      polarityLabelEn: polarityLabels(healthBundle.polarity).en,
      polarityLabelHi: polarityLabels(healthBundle.polarity).hi,
      detailEn: healthBundle.summaryEn,
      detailHi: healthBundle.summaryHi,
      items: healthBundle.items,
    },
    {
      titleEn: '6. Farmers, Agriculture, Forests & Animals',
      titleHi: '6. किसान, कृषि, वन व पशु-पक्षी',
      polarity: agriForestBundle.polarity,
      polarityLabelEn: polarityLabels(agriForestBundle.polarity).en,
      polarityLabelHi: polarityLabels(agriForestBundle.polarity).hi,
      detailEn: agriForestBundle.summaryEn,
      detailHi: agriForestBundle.summaryHi,
      items: agriForestBundle.items,
    },
    {
      titleEn: '7. Crime, Cyber Fraud, Law & Order',
      titleHi: '7. अपराध, साइबर ठगी व कानून-व्यवस्था',
      polarity: crimeBundle.polarity,
      polarityLabelEn: polarityLabels(crimeBundle.polarity).en,
      polarityLabelHi: polarityLabels(crimeBundle.polarity).hi,
      detailEn: crimeBundle.summaryEn,
      detailHi: crimeBundle.summaryHi,
      items: crimeBundle.items,
    },
    {
      titleEn: '8. Economy, Stock Market (Teji-Mandi) & Commodities',
      titleHi: '8. अर्थव्यवस्था, शेयर बाज़ार (तेजी-मंदी) व कमोडिटी',
      polarity: econPol,
      polarityLabelEn: polarityLabels(econPol).en,
      polarityLabelHi: polarityLabels(econPol).hi,
      detailEn: `Mercury (${mercury?.signName || '—'}${mercury?.isRetrograde ? ' Retrograde' : ''}) & Jupiter (${jupiter?.signName || '—'}): Bullish (Teji) in ${bullishPlanets.join(', ') || 'energy & bullion'}; Soft/Mandi in ${bearishPlanets.join(', ') || 'consumer staples'}.`,
      detailHi: `बुध (${mercury?.signName || '—'}${mercury?.isRetrograde ? ' वक्री' : ''}) व गुरु (${jupiter?.signName || '—'}): ${bullishPlanets.join(', ') || 'ऊर्जा/धातु'} में तेजी व ${bearishPlanets.join(', ') || 'दैनिक उपभोग'} में नरमी।`,
      items: [
        {
          labelEn: 'Banking, Currency & Market Sentiment',
          labelHi: 'बैंकिंग, मुद्रा व बाज़ार की चाल',
          polarity: econPol,
          textEn: mercury?.isRetrograde ? `Mercury retrograde in ${mercury.signName} signals sharp intraday volatility across ${deptListEn}.` : `Mercury direct in ${mercury?.signName || '—'} supports steady institutional liquidity.`,
          textHi: mercury?.isRetrograde ? `बुध के ${mercury.signName} में वक्री होने से ${deptListHi} में उतार-चढ़ाव संभव है।` : `बुध (${mercury?.signName || '—'}) के मार्गी होने से बाज़ार तरलता स्थिर रहेगी।`,
        },
        {
          labelEn: 'Teji-Mandi Commodity Bias',
          labelHi: 'तेजी-मंदी वस्तु संकेत',
          polarity: bullishPlanets.length >= bearishPlanets.length ? 'positive' : 'mixed',
          textEn: `Bullish (Teji): ${bullishPlanets.join(', ') || 'Energy & Metals'}. Bearish/Soft (Mandi): ${bearishPlanets.join(', ') || 'Consumer & Agri'}.`,
          textHi: `तेजी (Teji): ${bullishPlanets.join(', ') || 'ऊर्जा व धातु'}। मंदी/नरमी (Mandi): ${bearishPlanets.join(', ') || 'उपभोक्ता व कृषि'}।`,
        },
      ],
    },
  ];

  // --- WEEKLY SECTIONS ---
  const weeklyOverallPol: PredictionPolarity =
    polPol === 'negative' || secPol === 'negative' ? 'negative' : econPol === 'positive' ? 'positive' : 'mixed';
  const weeklySections: DetailedDomainPrediction[] = [
    {
      titleEn: '1. Weekly Politics, Governance & Future Possibilities',
      titleHi: '1. साप्ताहिक राजनीति, शासन व भावी संभावनाएँ',
      polarity: politicsWeekly.polarity,
      polarityLabelEn: polarityLabels(politicsWeekly.polarity).en,
      polarityLabelHi: polarityLabels(politicsWeekly.polarity).hi,
      detailEn: `${horizonTexts.weeklyEn} Weekly Planetary Backdrop: ${planetaryDigestEn}`,
      detailHi: `${horizonTexts.weeklyHi} साप्ताहिक ग्रहीय आधार: ${planetaryDigestHi}`,
      items: politicsWeekly.items,
    },
    {
      titleEn: '2. Weekly Weather, Seasons, Rainfall, Fog, Snow & Heatwaves',
      titleHi: '2. साप्ताहिक मौसम, ऋतु, वर्षा, कोहरा, हिमपात व गर्मी',
      polarity: weatherWeekly.polarity,
      polarityLabelEn: polarityLabels(weatherWeekly.polarity).en,
      polarityLabelHi: polarityLabels(weatherWeekly.polarity).hi,
      detailEn: weatherWeekly.summaryEn,
      detailHi: weatherWeekly.summaryHi,
      items: weatherWeekly.items,
    },
    {
      titleEn: isIndia ? '3. All 28 Indian States, 8 UTs & Key Cities (Weekly)' : '3. Regional States & Key Cities (Weekly)',
      titleHi: isIndia ? '3. संपूर्ण भारत: 28 राज्य, 8 केंद्र शासित प्रदेश व प्रमुख नगर (साप्ताहिक)' : '3. क्षेत्रीय राज्य व प्रमुख नगर (साप्ताहिक)',
      polarity: indiaWeekly ? indiaWeekly.polarity : weeklyOverallPol,
      polarityLabelEn: polarityLabels(indiaWeekly ? indiaWeekly.polarity : weeklyOverallPol).en,
      polarityLabelHi: polarityLabels(indiaWeekly ? indiaWeekly.polarity : weeklyOverallPol).hi,
      detailEn: indiaWeekly ? indiaWeekly.summaryEn : `Weekly regional activity focuses on ${statesListEn} (${c.capital}).`,
      detailHi: indiaWeekly ? indiaWeekly.summaryHi : `इस सप्ताह ${statesListHi} (${c.capital}) क्षेत्रों में सक्रियता रहेगी।`,
      items: buildRegionItems(indiaWeekly),
    },
    {
      titleEn: '4. Weekly Foreign Relations: Friendly, Neutral & Enemy Countries',
      titleHi: '4. साप्ताहिक विदेश संबंध: मित्र, तटस्थ व शत्रु/प्रतिद्वंद्वी देश',
      polarity: diploWeekly.polarity,
      polarityLabelEn: polarityLabels(diploWeekly.polarity).en,
      polarityLabelHi: polarityLabels(diploWeekly.polarity).hi,
      detailEn: diploWeekly.detailEn,
      detailHi: diploWeekly.detailHi,
      items: buildDiploItems(diploWeekly),
    },
    {
      titleEn: '5. Weekly Health, Farmers, Forests, Animals & Crime Watch',
      titleHi: '5. साप्ताहिक स्वास्थ्य, किसान, वन, पशु व अपराध सतर्कता',
      polarity: healthBundle.polarity,
      polarityLabelEn: polarityLabels(healthBundle.polarity).en,
      polarityLabelHi: polarityLabels(healthBundle.polarity).hi,
      detailEn: `${healthBundle.summaryEn} ${agriForestBundle.summaryEn} ${crimeBundle.summaryEn}`,
      detailHi: `${healthBundle.summaryHi} ${agriForestBundle.summaryHi} ${crimeBundle.summaryHi}`,
      items: [...healthBundle.items.slice(0, 1), ...agriForestBundle.items.slice(0, 2), ...crimeBundle.items],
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
      titleEn: '1. Monthly Surya Sankranti, Lunation, Politics & Possibilities',
      titleHi: '1. मासिक सूर्य संक्रांति, अमावस्या/पूर्णिमा, राजनीति व संभावनाएँ',
      polarity: monPolPos,
      polarityLabelEn: polarityLabels(monPolPos).en,
      polarityLabelHi: polarityLabels(monPolPos).hi,
      detailEn: `${horizonTexts.monthlyEn} New Moon (${lunation.newMoonUtcIso.slice(0, 10)} in ${lunation.newMoonSign}) activates House ${lunHouse} of the ${ingress.ascendantSign} Aries Ingress chart, while Full Moon (${lunation.fullMoonUtcIso.slice(0, 10)}) brings public policy, legislative debates, and executive accountability to a peak. Monthly Sky Configuration: ${planetaryDigestEn} Sarvatobhadra Chakra shows ${support} supportive vs ${stress} stress Vedhas.`,
      detailHi: `${horizonTexts.monthlyHi} मेष संक्रांति (${ingress.ascendantSign}) कुंडली में अमावस्या (${lunation.newMoonUtcIso.slice(0, 10)}, ${lunation.newMoonSign}) ${lunHouse}वें भाव को सक्रिय कर रही है तथा पूर्णिमा (${lunation.fullMoonUtcIso.slice(0, 10)}) जन-नीति व प्रशासनिक निर्णयों को चरम पर लाएगी। मासिक ग्रहीय स्थिति: ${planetaryDigestHi} SBC में ${support} शुभ व ${stress} वेध दबाव हैं।`,
      items: [
        { labelEn: 'Lunation & Sankranti Window', labelHi: 'अमावस्या/पूर्णिमा व संक्रांति', polarity: monPolPos, textEn: `New Moon (${lunation.newMoonUtcIso.slice(0, 10)}, ${lunation.newMoonSign}) activates House ${lunHouse}; Full Moon (${lunation.fullMoonUtcIso.slice(0, 10)}) peaks public matters.`, textHi: `अमावस्या (${lunation.newMoonUtcIso.slice(0, 10)}, ${lunation.newMoonSign}) ${lunHouse}वें भाव को सक्रिय कर रही है; पूर्णिमा (${lunation.fullMoonUtcIso.slice(0, 10)}) जन-प्रभाव चरम पर लाएगी।` },
        ...politicsMonthly.items,
      ],
    },
    {
      titleEn: '2. Monthly Weather, Seasons, Rainfall, Fog, Snow & Heatwaves',
      titleHi: '2. मासिक मौसम, ऋतु, वर्षा, कोहरा, हिमपात व गर्मी',
      polarity: weatherMonthly.polarity,
      polarityLabelEn: polarityLabels(weatherMonthly.polarity).en,
      polarityLabelHi: polarityLabels(weatherMonthly.polarity).hi,
      detailEn: weatherMonthly.summaryEn,
      detailHi: weatherMonthly.summaryHi,
      items: weatherMonthly.items,
    },
    {
      titleEn: isIndia ? '3. All 28 Indian States, 8 UTs & Key Cities (Monthly)' : '3. Regional States & Key Cities (Monthly)',
      titleHi: isIndia ? '3. संपूर्ण भारत: 28 राज्य, 8 केंद्र शासित प्रदेश व प्रमुख नगर (मासिक)' : '3. क्षेत्रीय राज्य व प्रमुख नगर (मासिक)',
      polarity: indiaMonthly ? indiaMonthly.polarity : monPolPos,
      polarityLabelEn: polarityLabels(indiaMonthly ? indiaMonthly.polarity : monPolPos).en,
      polarityLabelHi: polarityLabels(indiaMonthly ? indiaMonthly.polarity : monPolPos).hi,
      detailEn: indiaMonthly ? indiaMonthly.summaryEn : `Monthly regional dynamics across ${statesListEn} and ${c.capital}.`,
      detailHi: indiaMonthly ? indiaMonthly.summaryHi : `इस माह ${statesListHi} व ${c.capital} में क्षेत्रीय गतिशीलता रहेगी।`,
      items: buildRegionItems(indiaMonthly),
    },
    {
      titleEn: '4. Monthly Foreign Relations: Friendly, Neutral & Enemy Countries',
      titleHi: '4. मासिक विदेश संबंध: मित्र, तटस्थ व शत्रु/प्रतिद्वंद्वी देश',
      polarity: diploMonthly.polarity,
      polarityLabelEn: polarityLabels(diploMonthly.polarity).en,
      polarityLabelHi: polarityLabels(diploMonthly.polarity).hi,
      detailEn: diploMonthly.detailEn,
      detailHi: diploMonthly.detailHi,
      items: buildDiploItems(diploMonthly),
    },
    {
      titleEn: '5. Monthly Health, Farmers, Forests, Animals & Crime',
      titleHi: '5. मासिक स्वास्थ्य, किसान, वन, पशु व अपराध सतर्कता',
      polarity: healthBundle.polarity,
      polarityLabelEn: polarityLabels(healthBundle.polarity).en,
      polarityLabelHi: polarityLabels(healthBundle.polarity).hi,
      detailEn: `${healthBundle.summaryEn} ${agriForestBundle.summaryEn} ${crimeBundle.summaryEn}`,
      detailHi: `${healthBundle.summaryHi} ${agriForestBundle.summaryHi} ${crimeBundle.summaryHi}`,
      items: [...healthBundle.items, ...agriForestBundle.items, ...crimeBundle.items],
    },
    {
      titleEn: '6. Monthly Market, Currency & Commodity Outlook (Teji-Mandi)',
      titleHi: '6. मासिक व्यापार, मुद्रा व वस्तु बाज़ार (तेजी-मंदी)',
      polarity: monEconPos,
      polarityLabelEn: polarityLabels(monEconPos).en,
      polarityLabelHi: polarityLabels(monEconPos).hi,
      detailEn: `Bullish (Teji): ${bullishPlanets.join(', ') || 'metals/energy'}; Softer (Mandi): ${bearishPlanets.join(', ') || 'consumer/agri'}.`,
      detailHi: `तेजी: ${bullishPlanets.join(', ') || 'धातु/ऊर्जा'}; नरमी: ${bearishPlanets.join(', ') || 'कृषि/उपभोक्ता'}।`,
      items: [
        { labelEn: 'Sectoral Trends & Mid-Month Reversal', labelHi: 'क्षेत्रीय चाल व मध्य-माह मोड़', polarity: monEconPos, textEn: `${bookRb.conflictingTrendsCount} opposing signals; Bullish: ${bullishPlanets.join(', ') || 'Metals/Energy'}, Soft: ${bearishPlanets.join(', ') || 'Consumer/Agri'}.`, textHi: `${bookRb.conflictingTrendsCount} विरोधाभासी संकेत; तेजी: ${bullishPlanets.join(', ') || 'धातु/ऊर्जा'}, नरमी: ${bearishPlanets.join(', ') || 'कृषि/उपभोक्ता'}।` },
      ],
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
      titleEn: `1. Annual Politics, Samvatsara Cabinet & Future Possibilities (${year})`,
      titleHi: `1. वार्षिक राजनीति, संवत्सर मंत्रिमंडल व भावी संभावनाएँ (${year})`,
      polarity: annPolPol,
      polarityLabelEn: polarityLabels(annPolPol).en,
      polarityLabelHi: polarityLabels(annPolPol).hi,
      detailEn: `${horizonTexts.yearlyEn} Annual Aries Ingress Ascendant rises in ${ingress.ascendantSign} (${ingress.ascendantModality}): ${ingress.modalityMeaningEn} Nav-Varsh Cabinet: Raja ${sam.rajaLord}, Mantri ${sam.mantriLord}. Planetary Backdrop: ${planetaryDigestEn} ${bookRb.angaAfflictions.length > 0 ? `Watchful Brihat Samhita Anga note: ${bookRb.angaAfflictions.map((a) => a.indicationEn).join('; ')}.` : 'Core Samvatsara cabinet indicators remain structurally resilient across the year.'}`,
      detailHi: `${horizonTexts.yearlyHi} वार्षिक मेष संक्रांति लग्न ${ingress.ascendantSign} (${ingress.ascendantModality}) होने से ${ingress.modalityMeaningHi} नव-वर्ष मंत्रिमंडल: राजा ${sam.rajaLord}, मंत्री ${sam.mantriLord}। ग्रहीय आधार: ${planetaryDigestHi} ${bookRb.angaAfflictions.length > 0 ? `विशेष बृहत् संहिता सावधानी: ${bookRb.angaAfflictions.map((a) => a.indicationHi).join('; ')}।` : 'पूरे वर्ष मुख्य संवत्सर मंत्रिमंडल के संकेत सुदृढ़ बने रहेंगे।'}`,
      items: [
        { labelEn: 'Aries Ingress & Samvatsara Cabinet', labelHi: 'मेष संक्रांति व संवत्सर मंत्रिमंडल', polarity: annPolPol, textEn: `${ingress.ascendantSign} (${ingress.ascendantModality}) Ingress · Raja ${sam.rajaLord}, Mantri ${sam.mantriLord}. ${ingress.modalityMeaningEn}`, textHi: `${ingress.ascendantSign} संक्रांति · राजा ${sam.rajaLord}, मंत्री ${sam.mantriLord}। ${ingress.modalityMeaningHi}` },
        ...politicsAnnual.items,
      ],
    },
    {
      titleEn: `2. Annual Weather, Seasons, Monsoon, Fog, Snow & Heatwaves (${year})`,
      titleHi: `2. वार्षिक मौसम, ऋतु, मानसून, कोहरा, हिमपात व गर्मी (${year})`,
      polarity: annWeatherPol,
      polarityLabelEn: polarityLabels(annWeatherPol).en,
      polarityLabelHi: polarityLabels(annWeatherPol).hi,
      detailEn: `${weatherAnnual.summaryEn} Megha: ${meteorology.megha.nameEn}, Naga: ${meteorology.naga.nameEn}, Stambha: ${meteorology.activeStambhaCount}/4, Rohini Vasa: ${meteorology.rohiniVasa.vasaLocation}.`,
      detailHi: `${weatherAnnual.summaryHi} मेघ: ${meteorology.megha.nameHi}, नाग: ${meteorology.naga.nameHi}, स्तम्भ: ${meteorology.activeStambhaCount}/4, रोहिणी वास: ${meteorology.rohiniVasa.vasaLocationHi}।`,
      items: [
        ...weatherAnnual.items,
        { labelEn: 'Classical Samvatsara Meteorology (Megha/Naga/Rohini)', labelHi: 'शास्त्रीय संवत्सर वर्षा विज्ञान (मेघ/नाग/रोहिणी)', polarity: annWeatherPol, textEn: `${meteorology.megha.nameEn} Megha, ${meteorology.naga.nameEn} Naga, ${meteorology.activeStambhaCount}/4 pillars, Rohini Vasa in ${meteorology.rohiniVasa.vasaLocation}.`, textHi: `${meteorology.megha.nameHi} मेघ, ${meteorology.naga.nameHi} नाग, ${meteorology.activeStambhaCount}/4 स्तम्भ, रोहिणी वास ${meteorology.rohiniVasa.vasaLocationHi}।` },
      ],
    },
    {
      titleEn: isIndia ? `3. All 28 Indian States, 8 UTs & Key Cities (${year} Annual)` : `3. Regional States & Key Cities (${year} Annual)`,
      titleHi: isIndia ? `3. संपूर्ण भारत: 28 राज्य, 8 केंद्र शासित प्रदेश व प्रमुख नगर (${year} वार्षिक)` : `3. क्षेत्रीय राज्य व प्रमुख नगर (${year} वार्षिक)`,
      polarity: indiaAnnual ? indiaAnnual.polarity : annPolPol,
      polarityLabelEn: polarityLabels(indiaAnnual ? indiaAnnual.polarity : annPolPol).en,
      polarityLabelHi: polarityLabels(indiaAnnual ? indiaAnnual.polarity : annPolPol).hi,
      detailEn: indiaAnnual ? indiaAnnual.summaryEn : `Annual regional trajectory for ${c.nameEn}: ${statesListEn} (${c.capital}).`,
      detailHi: indiaAnnual ? indiaAnnual.summaryHi : `${year} में ${c.nameHi} के ${statesListHi} (${c.capital}) का वार्षिक परिदृश्य।`,
      items: buildRegionItems(indiaAnnual),
    },
    {
      titleEn: `4. Annual Foreign Relations: Friendly, Neutral & Enemy Nations (${year})`,
      titleHi: `4. वार्षिक विदेश संबंध: मित्र, तटस्थ व शत्रु/प्रतिद्वंद्वी देश (${year})`,
      polarity: diploAnnual.polarity,
      polarityLabelEn: polarityLabels(diploAnnual.polarity).en,
      polarityLabelHi: polarityLabels(diploAnnual.polarity).hi,
      detailEn: diploAnnual.detailEn,
      detailHi: diploAnnual.detailHi,
      items: buildDiploItems(diploAnnual),
    },
    {
      titleEn: `5. Annual Disease, Public Health, Farmers, Forests, Animals & Crime (${year})`,
      titleHi: `5. वार्षिक स्वास्थ्य, किसान, वन, पशु व अपराध सतर्कता (${year})`,
      polarity: healthBundle.polarity,
      polarityLabelEn: polarityLabels(healthBundle.polarity).en,
      polarityLabelHi: polarityLabels(healthBundle.polarity).hi,
      detailEn: `${healthBundle.summaryEn} ${agriForestBundle.summaryEn} ${crimeBundle.summaryEn}`,
      detailHi: `${healthBundle.summaryHi} ${agriForestBundle.summaryHi} ${crimeBundle.summaryHi}`,
      items: [...healthBundle.items, ...agriForestBundle.items, ...crimeBundle.items],
    },
    {
      titleEn: '6. Annual Economy, Trade, Inflation & Diwali New Moon Chart',
      titleHi: '6. वार्षिक अर्थव्यवस्था, व्यापार, महंगाई व दीपावली अमावस्या कुंडली',
      polarity: annEconPol,
      polarityLabelEn: polarityLabels(annEconPol).en,
      polarityLabelHi: polarityLabels(annEconPol).hi,
      detailEn: `${diwali.outlookEn} ${diwali.saturnMarsRelationEn}`,
      detailHi: `${diwali.outlookHi} ${diwali.saturnMarsRelationHi}`,
      items: [
        { labelEn: 'Diwali New Moon & Inflation Outlook', labelHi: 'दीपावली अमावस्या व मुद्रास्फीति', polarity: annEconPol, textEn: `${diwali.outlookEn} ${diwali.saturnMarsRelationEn}`, textHi: `${diwali.outlookHi} ${diwali.saturnMarsRelationHi}` },
        { labelEn: 'Argha-Kanda Kharif & Rabi Crop Supply', labelHi: 'अर्घ-कांड खरीफ व रबी उपज', polarity: annWeatherPol, textEn: `Kharif: ${argha.sharadSasya.cropSupplyOutlookEn}; Rabi: ${argha.grishmaSasya.cropSupplyOutlookEn}. ${cycles[0]?.cycleEraEn || ''}`, textHi: `खरीफ: ${argha.sharadSasya.cropSupplyOutlookHi}; रबी: ${argha.grishmaSasya.cropSupplyOutlookHi}। ${cycles[0]?.cycleEraHi || ''}` },
      ],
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
