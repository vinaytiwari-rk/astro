import { DEBILITATION_SIGN, EXALTATION_SIGN, OWN_SIGNS, SEVEN_PLANETS, SIGNS } from './constants';
import type { ChartData, SevenPlanetId } from './types';

export interface PsychologicalAstrologyProfile {
  personaEn: string;
  egoEn: string;
  unconsciousEn: string;
  animaAnimusEn: string;
  shadowEn: string;
  motivationalDriveEn: string;
  huberAgePoint: {
    ageYears: number;
    houseNumber: number;
    signName: string;
    phaseEn: string;
  };
}

export interface TraditionalDignityRow {
  planetId: SevenPlanetId;
  signName: string;
  dignities: string[];
  score: number;
  dispositor: SevenPlanetId;
}

export interface ArabicLotEntry {
  nameEn: string;
  signName: string;
  degreeInSign: string;
  houseNumber: number;
  meaningEn: string;
}

export interface HamburgMidpointEntry {
  axis: string;
  midpointDeg: string;
  dial90Deg: string;
  signName: string;
  nearestContact: string | null;
}

export interface CulturalTraditionsReport {
  egyptianDecan: {
    ascDecanNumber: number;
    ascDecanRuler: string;
    sunDecanNumber: number;
    sunDecanRuler: string;
  };
  mayanTzolkin: {
    tone: number;
    daySign: string;
    combinedLabel: string;
  };
  chineseZodiac: {
    animal: string;
    element: string;
    polarity: 'Yang' | 'Yin';
    label: string;
  };
  nativeAmericanTotem: {
    totem: string;
    seasonSpirit: string;
  };
  babylonianOmens: string[];
}

export interface MultiTraditionAndPsychReport {
  psychological: PsychologicalAstrologyProfile;
  dignities: TraditionalDignityRow[];
  arabicLots: ArabicLotEntry[];
  hamburgMidpoints: HamburgMidpointEntry[];
  cultural: CulturalTraditionsReport;
}

const DETRIMENT_SIGN: Record<SevenPlanetId, number[]> = {
  Sun: [10], // Aquarius
  Moon: [9], // Capricorn
  Mars: [1, 6], // Taurus, Libra
  Mercury: [8, 11], // Sagittarius, Pisces
  Jupiter: [2, 5], // Gemini, Virgo
  Venus: [0, 7], // Aries, Scorpio
  Saturn: [3, 4], // Cancer, Leo
};

const TRIPLICITY_ELEMENT_RULERS: Record<number, SevenPlanetId[]> = {
  0: ['Sun', 'Jupiter'], // Fire
  1: ['Venus', 'Moon'], // Earth
  2: ['Saturn', 'Mercury'], // Air
  3: ['Mars', 'Venus'], // Water
};

const CHALDEAN_DECAN_ORDER: SevenPlanetId[] = ['Mars', 'Sun', 'Venus', 'Mercury', 'Moon', 'Saturn', 'Jupiter'];

const MAYAN_DAY_SIGNS = [
  'Imix (Crocodile)', 'Ik (Wind)', 'Akbal (Night)', 'Kan (Seed)', 'Chicchan (Serpent)',
  'Cimi (Worldbridger)', 'Manik (Deer)', 'Lamat (Star)', 'Muluc (Offering)', 'Oc (Dog)',
  'Chuen (Monkey)', 'Eb (Road)', 'Ben (Reed)', 'Ix (Jaguar)', 'Men (Eagle)',
  'Cib (Wisdom)', 'Caban (Earth)', 'Etznab (Mirror)', 'Cauac (Storm)', 'Ahau (Sun)',
];

const CHINESE_ANIMALS = [
  'Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake',
  'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig',
];

const CHINESE_ELEMENTS = ['Metal', 'Metal', 'Water', 'Water', 'Wood', 'Wood', 'Fire', 'Fire', 'Earth', 'Earth'];

const NATIVE_TOTEMS = [
  'Red Hawk (Aries)', 'Beaver (Taurus)', 'Deer (Gemini)', 'Woodpecker (Cancer)',
  'Sturgeon (Leo)', 'Brown Bear (Virgo)', 'Raven (Libra)', 'Snake (Scorpio)',
  'Owl / Elk (Sagittarius)', 'Snow Goose (Capricorn)', 'Otter (Aquarius)', 'Wolf / Puma (Pisces)',
];

function norm360(x: number): number {
  return ((x % 360) + 360) % 360;
}

function formatDeg(deg: number): string {
  const d = Math.floor(deg);
  const m = Math.floor((deg - d) * 60);
  return `${d}°${String(m).padStart(2, '0')}'`;
}

export function computeMultiTraditionAndPsychReport(
  chart: ChartData,
  referenceYear: number = new Date().getUTCFullYear(),
): MultiTraditionAndPsychReport {
  const ascLon = chart.ascendant.tropicalLongitude;
  const ascSignIdx = Math.floor(ascLon / 30) % 12;
  const sun = chart.planets.find((p) => p.id === 'Sun');
  const moon = chart.planets.find((p) => p.id === 'Moon');
  const venus = chart.planets.find((p) => p.id === 'Venus');
  const mars = chart.planets.find((p) => p.id === 'Mars');
  const saturn = chart.planets.find((p) => p.id === 'Saturn');

  // 1. Psychological Astrology
  const elementsCount = [0, 0, 0, 0]; // Fire, Earth, Air, Water
  const modalCount = [0, 0, 0]; // Cardinal, Fixed, Mutable
  for (const p of chart.planets) {
    const tSign = Math.floor(p.tropicalLongitude / 30) % 12;
    elementsCount[tSign % 4] += 1;
    modalCount[tSign % 3] += 1;
  }
  const domElemIdx = elementsCount.indexOf(Math.max(...elementsCount));
  const domModIdx = modalCount.indexOf(Math.max(...modalCount));
  const elemDrives = [
    'Self-Actualization & Creative Esteem (Fire dominant)',
    'Security, Tangible Stability & Craftsmanship (Earth dominant)',
    'Social Belonging, Ideas & Communication (Air dominant)',
    'Emotional Depth, Empathy & Transpersonal Integration (Water dominant)',
  ];
  const modDrives = ['Cardinal Initiative', 'Fixed Persistence', 'Mutable Adaptability'];

  const birthYear = Number(chart.input?.date?.slice(0, 4)) || 1990;
  const ageYears = Math.max(0, referenceYear - birthYear);
  const huberHouse = (Math.floor(ageYears / 6) % 12) + 1;
  const huberSignIdx = (chart.ascendant.signIndex + huberHouse - 1) % 12;

  const psychological: PsychologicalAstrologyProfile = {
    personaEn: `Ascendant in ${SIGNS[ascSignIdx].name} — projects ${SIGNS[ascSignIdx].modality.toLowerCase()} adaptation, ruled by ${SIGNS[ascSignIdx].lord}.`,
    egoEn: `Sun in ${SIGNS[Math.floor((sun?.tropicalLongitude ?? 0) / 30) % 12].name} (${sun?.houseNumber ?? 1}H) — conscious identity & life purpose.`,
    unconsciousEn: `Moon in ${SIGNS[Math.floor((moon?.tropicalLongitude ?? 0) / 30) % 12].name} (${moon?.houseNumber ?? 1}H) — instinctual needs & emotional memory.`,
    animaAnimusEn: `Venus (${SIGNS[Math.floor((venus?.tropicalLongitude ?? 0) / 30) % 12].name}) & Mars (${SIGNS[Math.floor((mars?.tropicalLongitude ?? 0) / 30) % 12].name}) shape relational projection.`,
    shadowEn: `Saturn in ${SIGNS[Math.floor((saturn?.tropicalLongitude ?? 0) / 30) % 12].name} (${saturn?.houseNumber ?? 1}H) highlights core growth boundary & discipline.`,
    motivationalDriveEn: `${elemDrives[domElemIdx]} · ${modDrives[domModIdx]}`,
    huberAgePoint: {
      ageYears,
      houseNumber: huberHouse,
      signName: SIGNS[huberSignIdx].name,
      phaseEn: `Age ${ageYears} activates House ${huberHouse} (${huberHouse <= 4 ? 'Identity & Roots' : huberHouse <= 8 ? 'Expression & Relating' : 'Vocation & Integration'})`,
    },
  };

  // 2. Traditional Essential Dignities (Tropical)
  const dignities: TraditionalDignityRow[] = SEVEN_PLANETS.map((pid) => {
    const body = chart.planets.find((p) => p.id === pid);
    const tLon = body?.tropicalLongitude ?? 0;
    const sIdx = Math.floor(tLon / 30) % 12;
    const deg = tLon % 30;
    const flags: string[] = [];
    let score = 0;

    if (OWN_SIGNS[pid].includes(sIdx)) {
      flags.push('Domicile (+5)');
      score += 5;
    }
    if (EXALTATION_SIGN[pid] === sIdx) {
      flags.push('Exaltation (+4)');
      score += 4;
    }
    if (TRIPLICITY_ELEMENT_RULERS[sIdx % 4].includes(pid)) {
      flags.push('Triplicity (+3)');
      score += 3;
    }
    const decanIdx = (sIdx * 3 + Math.floor(deg / 10)) % 7;
    if (CHALDEAN_DECAN_ORDER[decanIdx] === pid) {
      flags.push('Face/Decan (+1)');
      score += 1;
    }
    if (DETRIMENT_SIGN[pid].includes(sIdx)) {
      flags.push('Detriment (-5)');
      score -= 5;
    }
    if (DEBILITATION_SIGN[pid] === sIdx) {
      flags.push('Fall (-4)');
      score -= 4;
    }
    if (flags.length === 0) flags.push('Peregrine (0)');

    return {
      planetId: pid,
      signName: SIGNS[sIdx].name,
      dignities: flags,
      score,
      dispositor: SIGNS[sIdx].lord as SevenPlanetId,
    };
  });

  // 3. 7 Classical Arabic Lots
  const sunLon = sun?.tropicalLongitude ?? 0;
  const moonLon = moon?.tropicalLongitude ?? 0;
  const venusLon = venus?.tropicalLongitude ?? 0;
  const marsLon = mars?.tropicalLongitude ?? 0;
  const saturnLon = saturn?.tropicalLongitude ?? 0;
  const mcLon = norm360(chart.mcLongitude + chart.ayanamsaDeg);
  const isDayChart = sun ? sun.houseNumber >= 7 && sun.houseNumber <= 12 : true;

  const fortuneLon = isDayChart ? norm360(ascLon + moonLon - sunLon) : norm360(ascLon + sunLon - moonLon);
  const spiritLon = isDayChart ? norm360(ascLon + sunLon - moonLon) : norm360(ascLon + moonLon - sunLon);

  const makeLot = (nameEn: string, lon: number, meaningEn: string): ArabicLotEntry => {
    const sIdx = Math.floor(lon / 30) % 12;
    const h = ((sIdx - ascSignIdx) % 12 + 12) % 12 + 1;
    return {
      nameEn,
      signName: SIGNS[sIdx].name,
      degreeInSign: formatDeg(lon % 30),
      houseNumber: h,
      meaningEn,
    };
  };

  const arabicLots: ArabicLotEntry[] = [
    makeLot('Lot of Fortune (Pars Fortunae)', fortuneLon, 'Material wellbeing, vitality & worldly flow'),
    makeLot('Lot of Spirit (Pars Spiritus)', spiritLon, 'Purpose, intellect, agency & vocation'),
    makeLot('Lot of Occupation', norm360(ascLon + mcLon - moonLon), 'Career direction & public calling'),
    makeLot('Lot of Love (Eros)', isDayChart ? norm360(ascLon + venusLon - spiritLon) : norm360(ascLon + spiritLon - venusLon), 'Affection, desires & creative bonding'),
    makeLot('Lot of Marriage', norm360(ascLon + venusLon - saturnLon), 'Committed partnership & marital durability'),
    makeLot('Lot of Father', isDayChart ? norm360(ascLon + saturnLon - sunLon) : norm360(ascLon + sunLon - saturnLon), 'Paternal lineage & authority'),
    makeLot('Lot of Mother', isDayChart ? norm360(ascLon + moonLon - venusLon) : norm360(ascLon + venusLon - moonLon), 'Maternal care, home & nurture'),
  ];

  // 4. Hamburg / Uranian 90° Dial Midpoints
  const makeMidpoint = (axis: string, a: number, b: number): HamburgMidpointEntry => {
    const diff = ((b - a + 540) % 360) - 180;
    const mid = norm360(a + diff / 2);
    const dial90 = mid % 90;
    let nearestContact: string | null = null;
    for (const p of chart.planets) {
      const pDial = p.tropicalLongitude % 90;
      const orb = Math.min(Math.abs(pDial - dial90), 90 - Math.abs(pDial - dial90));
      if (orb <= 2.0) {
        nearestContact = `${p.id} (orb ${orb.toFixed(1)}°)`;
        break;
      }
    }
    return {
      axis,
      midpointDeg: formatDeg(mid % 30),
      dial90Deg: `${dial90.toFixed(1)}°`,
      signName: SIGNS[Math.floor(mid / 30) % 12].name,
      nearestContact,
    };
  };

  const hamburgMidpoints: HamburgMidpointEntry[] = [
    makeMidpoint('Sun / Moon', sunLon, moonLon),
    makeMidpoint('Asc / MC', ascLon, mcLon),
    makeMidpoint('Venus / Mars', venusLon, marsLon),
    makeMidpoint('Saturn / Mars', saturnLon, marsLon),
  ];

  // 5. Ancient Cultural Traditions
  const ascDecanIdx = Math.floor(ascLon / 10) % 36;
  const sunDecanIdx = Math.floor(sunLon / 10) % 36;

  // Mayan Tzolk'in (GMT 584283)
  const jdInt = Math.floor((chart.julianDayUT || 2451545) + 0.5);
  const mayanDays = jdInt - 584283;
  const tone = (((mayanDays + 3) % 13) + 13) % 13 + 1;
  const daySignIdx = (((mayanDays + 19) % 20) + 20) % 20;
  const daySign = MAYAN_DAY_SIGNS[daySignIdx];

  // Chinese Zodiac & Wu Xing
  const cAnimal = CHINESE_ANIMALS[((birthYear - 4) % 12 + 12) % 12];
  const stemIdx = ((birthYear - 4) % 10 + 10) % 10;
  const cElement = CHINESE_ELEMENTS[stemIdx];
  const cPolarity = stemIdx % 2 === 0 ? 'Yang' : 'Yin';

  // Native American Medicine Wheel
  const sunTropSign = Math.floor(sunLon / 30) % 12;
  const totem = NATIVE_TOTEMS[sunTropSign];
  const seasonSpirit =
    sunTropSign < 3
      ? 'Wabun (East — Spring Renewal)'
      : sunTropSign < 6
        ? 'Shawnodese (South — Summer Growth)'
        : sunTropSign < 9
          ? 'Mudjekeewis (West — Autumn Harvest)'
          : 'Waboose (North — Winter Wisdom)';

  // Babylonian Bit Nisirti
  const babylonianOmens: string[] = [];
  for (const pid of SEVEN_PLANETS) {
    const b = chart.planets.find((p) => p.id === pid);
    if (!b) continue;
    if (EXALTATION_SIGN[pid] === b.signIndex) {
      babylonianOmens.push(`${pid} in Bit Nisirti (${SIGNS[b.signIndex].name}) — favorable protective omen`);
    }
  }
  if (babylonianOmens.length === 0) {
    babylonianOmens.push('No planet occupies its classical Bit Nisirti (Secret Exaltation House); watch lunar phase omens.');
  }

  return {
    psychological,
    dignities,
    arabicLots,
    hamburgMidpoints,
    cultural: {
      egyptianDecan: {
        ascDecanNumber: ascDecanIdx + 1,
        ascDecanRuler: CHALDEAN_DECAN_ORDER[ascDecanIdx % 7],
        sunDecanNumber: sunDecanIdx + 1,
        sunDecanRuler: CHALDEAN_DECAN_ORDER[sunDecanIdx % 7],
      },
      mayanTzolkin: {
        tone,
        daySign,
        combinedLabel: `${tone} ${daySign}`,
      },
      chineseZodiac: {
        animal: cAnimal,
        element: cElement,
        polarity: cPolarity,
        label: `${cPolarity} ${cElement} ${cAnimal}`,
      },
      nativeAmericanTotem: {
        totem,
        seasonSpirit,
      },
      babylonianOmens,
    },
  };
}
