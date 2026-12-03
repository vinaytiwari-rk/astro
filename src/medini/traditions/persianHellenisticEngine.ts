import type { AyanamsaId, NodeMode } from '../../astro/types';
import { computeMediniEclipsesForYear, computeMediniSnapshot } from '../astronomy/mediniCalculationEngine';
import { computeTropicalIngressChart } from '../western/westernMundaneEngine';

export interface HellenisticReport {
  year: number;
  triplicityDominant: 'Fire' | 'Earth' | 'Air' | 'Water';
  ptolemyRegionFocusEn: string;
  ptolemyRegionFocusHi: string;
  fixedStarHits: Array<{ starName: string; planetId: string; orbDeg: number; noteEn: string }>;
  stationingPlanets: string[];
  summaryEn: string;
  summaryHi: string;
}

export interface PersianArabicReport {
  year: number;
  ariesAscendantSign: string;
  lordOfTheYear: string;
  kingSignificator: string; // Sun / 10th house status
  peopleSignificator: string; // Moon / 1st house status
  greatConjunctionType: 'Lesser (20-yr)' | 'Middle (240-yr Triplicity)' | 'Greater (960-yr)';
  activeTriplicityEra: string;
  jupiterSaturnDeg: number;
  summaryEn: string;
  summaryHi: string;
}

export interface MedievalEclipseReport {
  year: number;
  eclipses: Array<{
    kind: 'solar_eclipse' | 'lunar_eclipse';
    dateDmy: string;
    signName: string;
    decanateNumber: 1 | 2 | 3;
    lillyDurationEffect: string;
    bonattiNoteEn: string;
  }>;
  firdariaNoteExperimental: string;
}

const SIGN_NAMES = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
];

const SIGN_RULERS = [
  'Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury',
  'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter',
];

// Major Royal & Classical Fixed Stars (Tropical J2000-adjusted approx longitudes)
const ROYAL_FIXED_STARS: ReadonlyArray<{ name: string; lonDeg: number; nature: string }> = [
  { name: 'Aldebaran (9° Gem)', lonDeg: 69.8, nature: 'Mars/Royal — military/honor test' },
  { name: 'Regulus (0° Vir)', lonDeg: 150.1, nature: 'Mars/Jupiter — rulers, monarchy, executive power' },
  { name: 'Spica (24° Lib)', lonDeg: 204.1, nature: 'Venus/Mars — harvest, diplomacy, abundance' },
  { name: 'Antares (10° Sag)', lonDeg: 249.8, nature: 'Mars/Jupiter — conflict escalation & transformation' },
  { name: 'Fomalhaut (4° Pis)', lonDeg: 334.2, nature: 'Venus/Mercury — ideals, maritime & treaties' },
];

function wrap180Abs(a: number, b: number): number {
  return Math.abs((((a - b) % 360) + 540) % 360 - 180);
}

export function computeHellenisticReport(params: {
  year: number;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  offsetMinutes?: number;
  ayanamsha?: AyanamsaId;
  nodeMode?: NodeMode;
}): HellenisticReport {
  const ingress = computeTropicalIngressChart({
    year: params.year,
    ingressType: 'aries',
    latitude: params.latitude,
    longitude: params.longitude,
    timezone: params.timezone,
    offsetMinutes: params.offsetMinutes,
    ayanamsha: params.ayanamsha,
    nodeMode: params.nodeMode,
  });

  const elemCounts: Record<'Fire' | 'Earth' | 'Air' | 'Water', number> = { Fire: 0, Earth: 0, Air: 0, Water: 0 };
  const elemOrder: Array<'Fire' | 'Earth' | 'Air' | 'Water'> = ['Fire', 'Earth', 'Air', 'Water'];

  for (const p of ingress.snapshot.planets) {
    const tropIdx = Math.floor((((p.tropicalLongitude % 360) + 360) % 360) / 30);
    elemCounts[elemOrder[tropIdx % 4]] += 1;
  }

  const triplicityDominant = (Object.entries(elemCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Fire') as HellenisticReport['triplicityDominant'];

  const ptolemyRegionFocusEn =
    triplicityDominant === 'Fire'
      ? 'Ptolemy Tetrabiblos II.3 NW/Fire Triplicity emphasis: Europe, Atlantic & Martial vigor.'
      : triplicityDominant === 'Air'
        ? 'Ptolemy SE/Air Triplicity emphasis: South Asia, Levant, commerce & diplomacy.'
        : triplicityDominant === 'Water'
          ? 'Ptolemy SW/Water Triplicity emphasis: Maritime trade, monsoon & coastal belts.'
          : 'Ptolemy NE/Earth Triplicity emphasis: East/Central Asia, agriculture & territorial stability.';

  const ptolemyRegionFocusHi =
    triplicityDominant === 'Fire'
      ? 'टॉलेमी (Tetrabiblos II.3) अग्नि त्रिकोण प्रधानता: पश्चिमी देश, सैन्य सक्रियता व तेज़ निर्णय।'
      : triplicityDominant === 'Air'
        ? 'टॉलेमी वायु त्रिकोण प्रधानता: दक्षिण एशिया, व्यापार, संवाद व कूटनीतिक बदलाव।'
        : triplicityDominant === 'Water'
          ? 'टॉलेमी जल त्रिकोण प्रधानता: समुद्री व्यापार, मानसून व तटीय क्षेत्र।'
          : 'टॉलेमी पृथ्वी त्रिकोण प्रधानता: एशिया/कृषि क्षेत्र व ढाँचागत स्थिरता।';

  const fixedStarHits: HellenisticReport['fixedStarHits'] = [];
  for (const p of ingress.snapshot.planets) {
    if (p.id === 'Rahu' || p.id === 'Ketu') continue;
    for (const st of ROYAL_FIXED_STARS) {
      const orb = wrap180Abs(p.tropicalLongitude, st.lonDeg);
      if (orb <= 1.5) {
        fixedStarHits.push({
          starName: st.name,
          planetId: p.id,
          orbDeg: Number(orb.toFixed(2)),
          noteEn: `${p.id} conjunct ${st.name}: ${st.nature}`,
        });
      }
    }
  }

  const stationingPlanets = ingress.snapshot.planets
    .filter((p) => p.id !== 'Sun' && p.id !== 'Moon' && Math.abs(p.speedDegPerDay) < 0.08)
    .map((p) => p.id);

  return {
    year: params.year,
    triplicityDominant,
    ptolemyRegionFocusEn,
    ptolemyRegionFocusHi,
    fixedStarHits,
    stationingPlanets,
    summaryEn: `Aries Ingress (${ingress.ascendantSign}) shows ${triplicityDominant} triplicity dominance; ${fixedStarHits.length} royal fixed-star conjunction(s).`,
    summaryHi: `टॉलेमी Aries Ingress (${ingress.ascendantSign}) में ${triplicityDominant} तत्व की प्रधानता है; ${fixedStarHits.length} प्रमुख स्थिर तारा संयोग सक्रिय हैं।`,
  };
}

export function computePersianArabicReport(params: {
  year: number;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  offsetMinutes?: number;
}): PersianArabicReport {
  const ingress = computeTropicalIngressChart({
    year: params.year,
    ingressType: 'aries',
    latitude: params.latitude,
    longitude: params.longitude,
    timezone: params.timezone,
    offsetMinutes: params.offsetMinutes,
  });

  const ascIdx = SIGN_NAMES.indexOf(ingress.ascendantSign);
  const lordOfTheYear = SIGN_RULERS[ascIdx >= 0 ? ascIdx : 0];
  const sun = ingress.snapshot.planets.find((p) => p.id === 'Sun');
  const moon = ingress.snapshot.planets.find((p) => p.id === 'Moon');
  const jup = ingress.snapshot.planets.find((p) => p.id === 'Jupiter');
  const sat = ingress.snapshot.planets.find((p) => p.id === 'Saturn');

  const jupSatDeg = Number(wrap180Abs(jup?.tropicalLongitude ?? 0, sat?.tropicalLongitude ?? 0).toFixed(1));
  const greatConjunctionType: PersianArabicReport['greatConjunctionType'] =
    params.year >= 2020 && params.year <= 2025 ? 'Middle (240-yr Triplicity)' : 'Lesser (20-yr)';

  const activeTriplicityEra =
    params.year < 2020
      ? 'Earth Triplicity Era (1802–2019)'
      : params.year < 2220
        ? 'Air Triplicity Era (2020–2219, Aquarius 0° Great Conjunction)'
        : 'Water Triplicity Era (2220–2419)';

  return {
    year: params.year,
    ariesAscendantSign: ingress.ascendantSign,
    lordOfTheYear,
    kingSignificator: `Sun in ${sun?.signName || '—'} (H${sun?.houseNumber || 1})`,
    peopleSignificator: `Moon in ${moon?.signName || '—'} (H${moon?.houseNumber || 1})`,
    greatConjunctionType,
    activeTriplicityEra,
    jupiterSaturnDeg: jupSatDeg,
    summaryEn: `Abu Ma'shar World Revolution (${params.year}): ${ingress.ascendantSign} rising, Lord of the Year ${lordOfTheYear}; Jupiter–Saturn separation ${jupSatDeg}° in ${activeTriplicityEra}.`,
    summaryHi: `अबू माशर वर्ष प्रवेश (${params.year}): ${ingress.ascendantSign} लग्न, वर्ष स्वामी ${lordOfTheYear}; गुरु–शनि कोणीय अंतर ${jupSatDeg}° (${activeTriplicityEra})।`,
  };
}

export function computeMedievalEclipseReport(params: {
  year: number;
  latitude?: number;
  longitude?: number;
  offsetMinutes?: number;
  ayanamsha?: AyanamsaId;
  nodeMode?: NodeMode;
}): MedievalEclipseReport {
  const eclipses = computeMediniEclipsesForYear({
    year: params.year,
    latitude: params.latitude ?? 28.6139,
    longitude: params.longitude ?? 77.209,
    offsetMinutes: params.offsetMinutes ?? 330,
    ayanamsha: params.ayanamsha || 'lahiri',
    nodeMode: params.nodeMode || 'mean',
  });

  const mapped = eclipses.map((ec) => {
    const degInSign = ((ec.sunSiderealLon % 30) + 30) % 30;
    const decanateNumber: 1 | 2 | 3 = degInSign < 10 ? 1 : degInSign < 20 ? 2 : 3;
    const hrs = ec.durationMinutes ? Number((ec.durationMinutes / 60).toFixed(2)) : 2.0;
    const lillyDurationEffect =
      ec.kind === 'solar_eclipse'
        ? `~${hrs} years of effect (William Lilly Solar rule: 1 hr = 1 yr)`
        : `~${hrs} months of effect (William Lilly Lunar rule: 1 hr = 1 mo)`;

    return {
      kind: ec.kind,
      dateDmy: ec.localDateDmy,
      signName: ec.signName,
      decanateNumber,
      lillyDurationEffect,
      bonattiNoteEn: `Decanate ${decanateNumber} in ${ec.signName}: affects governance & public welfare in ruled regions.`,
    };
  });

  return {
    year: params.year,
    eclipses: mapped,
    firdariaNoteExperimental: 'Experimental Research Note: Medieval Firdaria applied to national foundation charts is tracked separately from validated classical Mundane methods.',
  };
}
