import { SIGNS } from './constants';
import type { ChartData, NineGrahaId } from './types';

export interface BcpAgeActivation {
  age: number;
  calendarYear: number;
  house: number;
  signName: string;
  lord: string;
  occupants: NineGrahaId[];
  themeEn: string;
  themeHi: string;
  verdictEn: string;
  verdictHi: string;
}

export interface BspRuleTrigger {
  id: string;
  planet: NineGrahaId;
  triggerAge: number;
  calendarYear: number;
  targetHouse: number;
  ruleEn: string;
  ruleHi: string;
  status: 'Active Now' | 'Upcoming' | 'Past';
}

export interface BhriguChakraReport {
  currentAge: number;
  currentBcp: BcpAgeActivation;
  upcomingBcp: BcpAgeActivation[];
  bspTriggers: BspRuleTrigger[];
}

const HOUSE_THEMES: Record<number, { en: string; hi: string }> = {
  1: { en: 'Self, Health, New Direction & Identity', hi: 'स्वयं, स्वास्थ्य, नई दिशा एवं व्यक्तित्व' },
  2: { en: 'Wealth, Family, Speech & Accumulated Assets', hi: 'धन, कुटुंब, वाणी एवं संचित संपत्ति' },
  3: { en: 'Courage, Siblings, Writing, Short Travel & Initiative', hi: 'पराक्रम, भाई-बहन, लेखन, छोटी यात्रा एवं पहल' },
  4: { en: 'Home, Mother, Vehicles, Property & Inner Peace', hi: 'घर, माता, वाहन, संपत्ति एवं मानसिक सुख' },
  5: { en: 'Children, Speculation, Intellect, Romance & Purva Punya', hi: 'संतान, विद्या, बुद्धि, प्रेम एवं पूर्व पुण्य' },
  6: { en: 'Service, Competition, Health Recovery & Debt Resolution', hi: 'सेवा, प्रतियोगिता, रोग-निवारण एवं ऋण मुक्ति' },
  7: { en: 'Marriage, Business Partnerships, Contracts & Public Image', hi: 'विवाह, व्यापारिक साझेदारी, अनुबंध एवं प्रतिष्ठा' },
  8: { en: 'Transformation, Inheritance, Research & Hidden Obstacles', hi: 'परिवर्तन, पैतृक धन, शोध एवं गुप्त अवरोध' },
  9: { en: 'Fortune, Higher Learning, Guru, Dharma & Long Travel', hi: 'भाग्य, उच्च शिक्षा, गुरु, धर्म एवं लंबी यात्रा' },
  10: { en: 'Career Peak, Authority, Karma & Public Recognition', hi: 'करियर शिखर, पद-प्रतिष्ठा, कर्म एवं सम्मान' },
  11: { en: 'Income Gains, Network, Fulfillment of Desires & Elder Siblings', hi: 'आय वृद्धि, नेटवर्क, इच्छापूर्ति एवं बड़े भाई-बहन' },
  12: { en: 'Foreign Lands, Expenditure, Retreat, Sleep & Moksha', hi: 'विदेश, व्यय, एकांत, शयन एवं मोक्ष' },
};

function computeBcpForAge(chart: ChartData, age: number, birthYear: number): BcpAgeActivation {
  const house = ((Math.max(1, age) - 1) % 12) + 1;
  const signIdx = (chart.ascendant.signIndex + house - 1) % 12;
  const sign = SIGNS[signIdx];
  const occupants = chart.planets
    .filter((p) => p.houseNumber === house)
    .map((p) => p.id as NineGrahaId);
  const theme = HOUSE_THEMES[house];
  const occLabel = occupants.length > 0 ? occupants.join(', ') : 'Empty (Lord-driven)';
  const lordBody = chart.planets.find((p) => p.id === sign.lord);
  const lordPos = lordBody ? `H${lordBody.houseNumber} (${lordBody.dignity})` : '';

  return {
    age,
    calendarYear: birthYear + age,
    house,
    signName: sign.name,
    lord: sign.lord,
    occupants,
    themeEn: theme.en,
    themeHi: theme.hi,
    verdictEn: `BCP activates H${house} (${sign.name}, Lord ${sign.lord} in ${lordPos}). Occupants: ${occLabel}.`,
    verdictHi: `भृगु चक्र पद्धति भाव ${house} (${sign.name}, स्वामी ${sign.lord} ${lordPos}) को सक्रिय कर रही है। ग्रह: ${occLabel}।`,
  };
}

/**
 * Computes Bhrigu Chakra Paddhati (BCP) 12-year repeating house activations
 * and Bhrigu Saral Paddhati (BSP) planetary age-implementation triggers.
 */
export function computeBhriguChakraReport(
  chart: ChartData,
  referenceDateIso: string = new Date().toISOString().slice(0, 10),
): BhriguChakraReport {
  const birthYear = parseInt(chart.input.date.slice(0, 4), 10) || 1990;
  const refYear = parseInt(referenceDateIso.slice(0, 4), 10) || new Date().getFullYear();
  const currentAge = Math.max(1, refYear - birthYear + 1);

  const currentBcp = computeBcpForAge(chart, currentAge, birthYear);
  const upcomingBcp: BcpAgeActivation[] = [];
  for (let i = 1; i <= 6; i += 1) {
    upcomingBcp.push(computeBcpForAge(chart, currentAge + i, birthYear));
  }

  const planetHouse = (id: NineGrahaId) => chart.planets.find((p) => p.id === id)?.houseNumber ?? 1;
  const shiftHouse = (base: number, offset: number) => ((base - 1 + offset - 1) % 12) + 1;

  const rawRules: Array<{
    id: string;
    planet: NineGrahaId;
    triggerAge: number;
    offsetFromSelf: number;
    ruleEn: string;
    ruleHi: string;
  }> = [
    {
      id: 'bsp-jup-16',
      planet: 'Jupiter',
      triggerAge: 16,
      offsetFromSelf: 5,
      ruleEn: 'Jupiter implements itself in the 5th house from its natal position at age 16 (education/wisdom shift).',
      ruleHi: 'गुरु 16वें वर्ष में अपनी स्थिति से 5वें भाव के फल प्रकट करता है (शिक्षा एवं बुद्धि परिवर्तन)।',
    },
    {
      id: 'bsp-rahu-18',
      planet: 'Rahu',
      triggerAge: 18,
      offsetFromSelf: 1,
      ruleEn: '1st Nodal Return / Rahu activation at age 18–19 (independence & sudden direction).',
      ruleHi: '18–19वें वर्ष में प्रथम राहु चक्र सक्रियता (स्वतंत्रता एवं आकस्मिक दिशा)।',
    },
    {
      id: 'bsp-sun-22',
      planet: 'Sun',
      triggerAge: 22,
      offsetFromSelf: 1,
      ruleEn: 'Sun matures at age 22, activating authority, father karma, and career foundation.',
      ruleHi: 'सूर्य 22वें वर्ष में परिपक्व होकर अधिकार, पिता व करियर की नींव सक्रिय करता है।',
    },
    {
      id: 'bsp-jup-24',
      planet: 'Jupiter',
      triggerAge: 24,
      offsetFromSelf: 9,
      ruleEn: 'Jupiter activates the 9th house from its placement at age 24 (fortune, mentor, or higher step).',
      ruleHi: 'गुरु 24वें वर्ष में स्वयं से 9वें भाव को जाग्रत कर भाग्य एवं मार्गदर्शन देता है।',
    },
    {
      id: 'bsp-ven-25',
      planet: 'Venus',
      triggerAge: 25,
      offsetFromSelf: 7,
      ruleEn: 'Venus matures at age 25, implementing partnership & comfort themes in the 7th from itself.',
      ruleHi: 'शुक्र 25वें वर्ष में परिपक्व होकर स्वयं से 7वें भाव में विवाह व सुख सक्रिय करता है।',
    },
    {
      id: 'bsp-mars-28',
      planet: 'Mars',
      triggerAge: 28,
      offsetFromSelf: 8,
      ruleEn: 'Mars matures at age 28, triggering decisive action, property, or 8th-from-Mars transformation.',
      ruleHi: 'मंगल 28वें वर्ष में परिपक्व होकर साहस, संपत्ति या स्वयं से 8वें भाव में परिवर्तन लाता है।',
    },
    {
      id: 'bsp-mer-32',
      planet: 'Mercury',
      triggerAge: 32,
      offsetFromSelf: 1,
      ruleEn: 'Mercury matures at age 32, boosting commerce, communication, and analytical breakthroughs.',
      ruleHi: 'बुध 32वें वर्ष में परिपक्व होकर व्यापार, संवाद एवं बौद्धिक सफलता देता है।',
    },
    {
      id: 'bsp-sat-36',
      planet: 'Saturn',
      triggerAge: 36,
      offsetFromSelf: 3,
      ruleEn: 'Classic BSP: Saturn implements itself in the 3rd house from its natal placement in the 36th year.',
      ruleHi: 'प्रसिद्ध भृगु सरल नियम: शनि 36वें वर्ष में अपनी स्थिति से 3रे भाव के कर्मफल लागू करता है।',
    },
    {
      id: 'bsp-rahu-42',
      planet: 'Rahu',
      triggerAge: 42,
      offsetFromSelf: 5,
      ruleEn: 'Rahu matures at age 42, activating ambition and 5th-from-Rahu creative/speculative shifts.',
      ruleHi: 'राहु 42वें वर्ष में परिपक्व होकर महत्वाकांक्षा और स्वयं से 5वें भाव को सक्रिय करता है।',
    },
    {
      id: 'bsp-ketu-48',
      planet: 'Ketu',
      triggerAge: 48,
      offsetFromSelf: 12,
      ruleEn: 'Ketu matures at age 48, awakening detachment, spiritual depth, or 12th-from-Ketu liberation.',
      ruleHi: 'केतु 48वें वर्ष में परिपक्व होकर वैराग्य, आध्यात्मिक गहराई या 12वें भाव को जाग्रत करता है।',
    },
  ];

  const bspTriggers: BspRuleTrigger[] = rawRules.map((r) => {
    const baseH = planetHouse(r.planet);
    const targetHouse = shiftHouse(baseH, r.offsetFromSelf);
    const diff = r.triggerAge - currentAge;
    const status: BspRuleTrigger['status'] =
      Math.abs(diff) <= 1 ? 'Active Now' : diff > 1 ? 'Upcoming' : 'Past';
    return {
      id: r.id,
      planet: r.planet,
      triggerAge: r.triggerAge,
      calendarYear: birthYear + r.triggerAge,
      targetHouse,
      ruleEn: `${r.ruleEn} (Impacts H${targetHouse})`,
      ruleHi: `${r.ruleHi} (प्रभाव: भाव ${targetHouse})`,
      status,
    };
  });

  return {
    currentAge,
    currentBcp,
    upcomingBcp,
    bspTriggers,
  };
}
