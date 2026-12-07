import type { ChartData } from './types';

export type WuXingElement = 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';

export interface BaZiPillar {
  pillarName: 'Year' | 'Month' | 'Day' | 'Hour';
  stemEn: string;
  stemZh: string;
  stemElement: WuXingElement;
  polarity: 'Yang' | 'Yin';
  branchEn: string;
  branchZh: string;
  zodiacAnimal: string;
  branchElement: WuXingElement;
}

export interface BaZiReport {
  pillars: BaZiPillar[];
  dayMaster: string;
  dayMasterElement: WuXingElement;
  elementCounts: Record<WuXingElement, number>;
  strongestElement: WuXingElement;
  weakestElement: WuXingElement;
  summaryEn: string;
  summaryHi: string;
}

export interface ZiWeiReport {
  lifePalaceBranch: string;
  bodyPalaceBranch: string;
  bureauName: string;
  ziWeiPalaceIndex: number;
  palaces: Array<{ index: number; branch: string; palaceEn: string; palaceHi: string; isLife: boolean; isBody: boolean; hasZiWei: boolean }>;
  summaryEn: string;
  summaryHi: string;
}

export interface AshtamangalaPrashnaReport {
  shells: [number, number, number];
  arudhaSignIndex: number;
  arudhaSignName: string;
  verdict: 'Shubha (Auspicious)' | 'Madhyama (Mixed / Effort)' | 'Vighna (Obstacle / Remedy)';
  verdictHi: string;
  guidanceEn: string;
  guidanceHi: string;
}

export interface IChingReport {
  lines: number[]; // 6 lines from bottom (0) to top (5): 6(old yin), 7(young yang), 8(young yin), 9(old yang)
  upperTrigram: string;
  lowerTrigram: string;
  hexagramNumber: number;
  hexagramNameEn: string;
  hexagramNameHi: string;
  changingLines: number[];
  judgmentEn: string;
  judgmentHi: string;
}

export interface FlyingStarCell {
  sector: string;
  baseStar: number;
  mountainStar: number;
  facingStar: number;
  annualStar: number;
  element: WuXingElement;
  auspiciousness: 'Prosperous' | 'Neutral' | 'Caution';
  remedyEn: string;
}

export interface FlyingStarReport {
  period: number;
  facingDirection: string;
  year: number;
  grid: FlyingStarCell[];
}

const HEAVENLY_STEMS: Array<{ en: string; zh: string; el: WuXingElement; pol: 'Yang' | 'Yin' }> = [
  { en: 'Jia', zh: '甲', el: 'Wood', pol: 'Yang' },
  { en: 'Yi', zh: '乙', el: 'Wood', pol: 'Yin' },
  { en: 'Bing', zh: '丙', el: 'Fire', pol: 'Yang' },
  { en: 'Ding', zh: '丁', el: 'Fire', pol: 'Yin' },
  { en: 'Wu', zh: '戊', el: 'Earth', pol: 'Yang' },
  { en: 'Ji', zh: '己', el: 'Earth', pol: 'Yin' },
  { en: 'Geng', zh: '庚', el: 'Metal', pol: 'Yang' },
  { en: 'Xin', zh: '辛', el: 'Metal', pol: 'Yin' },
  { en: 'Ren', zh: '壬', el: 'Water', pol: 'Yang' },
  { en: 'Gui', zh: '癸', el: 'Water', pol: 'Yin' },
];

const EARTHLY_BRANCHES: Array<{ en: string; zh: string; animal: string; el: WuXingElement }> = [
  { en: 'Zi', zh: '子', animal: 'Rat', el: 'Water' },
  { en: 'Chou', zh: '丑', animal: 'Ox', el: 'Earth' },
  { en: 'Yin', zh: '寅', animal: 'Tiger', el: 'Wood' },
  { en: 'Mao', zh: '卯', animal: 'Rabbit', el: 'Wood' },
  { en: 'Chen', zh: '辰', animal: 'Dragon', el: 'Earth' },
  { en: 'Si', zh: '巳', animal: 'Snake', el: 'Fire' },
  { en: 'Wu', zh: '午', animal: 'Horse', el: 'Fire' },
  { en: 'Wei', zh: '未', animal: 'Goat', el: 'Earth' },
  { en: 'Shen', zh: '申', animal: 'Monkey', el: 'Metal' },
  { en: 'You', zh: '酉', animal: 'Rooster', el: 'Metal' },
  { en: 'Xu', zh: '戌', animal: 'Dog', el: 'Earth' },
  { en: 'Hai', zh: '亥', animal: 'Pig', el: 'Water' },
];

const mod = (n: number, m: number) => ((n % m) + m) % m;

function makePillar(pillarName: BaZiPillar['pillarName'], stemIdx: number, branchIdx: number): BaZiPillar {
  const s = HEAVENLY_STEMS[mod(stemIdx, 10)];
  const b = EARTHLY_BRANCHES[mod(branchIdx, 12)];
  return {
    pillarName,
    stemEn: s.en,
    stemZh: s.zh,
    stemElement: s.el,
    polarity: s.pol,
    branchEn: b.en,
    branchZh: b.zh,
    zodiacAnimal: b.animal,
    branchElement: b.el,
  };
}

/**
 * Computes Chinese BaZi (Four Pillars of Destiny) from ChartData.
 */
export function computeBaZiChart(chart: ChartData): BaZiReport {
  const [yStr, mStr, dStr] = chart.input.date.split('-').map(Number);
  const [hhStr] = chart.input.time.split(':').map(Number);
  let solarYear = yStr || 2000;
  const month = mStr || 1;
  const day = dStr || 1;
  const hour = Number.isFinite(hhStr) ? hhStr : 12;

  // LiChun (~Feb 4) marks the solar BaZi new year
  if (month === 1 || (month === 2 && day < 4)) {
    solarYear -= 1;
  }

  const yearStemIdx = mod(solarYear - 4, 10);
  const yearBranchIdx = mod(solarYear - 4, 12);

  // Approximate solar month branch (Feb 4+ = Yin (2))
  const solarMonthOffset = mod(month - 2 + (day < 5 ? -1 : 0), 12);
  const monthBranchIdx = mod(2 + solarMonthOffset, 12);
  const monthStemStart = mod((yearStemIdx % 5) * 2 + 2, 10); // Five Tigers rule
  const monthStemIdx = mod(monthStemStart + solarMonthOffset, 10);

  // Day Pillar from Julian Day Number (JD at noon UT + 0.5)
  const jdInt = Math.floor(chart.julianDayUT + 0.5 + (chart.offsetMinutesUsed ?? 0) / 1440);
  const dayStemIdx = mod(jdInt + 9, 10);
  const dayBranchIdx = mod(jdInt + 1, 12);

  // Hour Pillar (23:00-01:00 = Zi (0))
  const hourBranchIdx = mod(Math.floor((hour + 1) / 2), 12);
  const hourStemStart = mod((dayStemIdx % 5) * 2, 10); // Five Rats rule
  const hourStemIdx = mod(hourStemStart + hourBranchIdx, 10);

  const pillars = [
    makePillar('Year', yearStemIdx, yearBranchIdx),
    makePillar('Month', monthStemIdx, monthBranchIdx),
    makePillar('Day', dayStemIdx, dayBranchIdx),
    makePillar('Hour', hourStemIdx, hourBranchIdx),
  ];

  const counts: Record<WuXingElement, number> = { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
  for (const p of pillars) {
    counts[p.stemElement] += 1;
    counts[p.branchElement] += 1;
  }

  const ordered = (Object.keys(counts) as WuXingElement[]).sort((a, b) => counts[b] - counts[a]);
  const strongestElement = ordered[0];
  const weakestElement = ordered[ordered.length - 1];
  const dayPillar = pillars[2];

  return {
    pillars,
    dayMaster: `${dayPillar.stemEn} (${dayPillar.stemZh}) · ${dayPillar.polarity} ${dayPillar.stemElement}`,
    dayMasterElement: dayPillar.stemElement,
    elementCounts: counts,
    strongestElement,
    weakestElement,
    summaryEn: `Day Master is ${dayPillar.polarity} ${dayPillar.stemElement} (${dayPillar.stemEn}). Strongest element: ${strongestElement}; balance with ${weakestElement} colors, directions, and habits.`,
    summaryHi: `आपका डे मास्टर ${dayPillar.polarity} ${dayPillar.stemElement} (${dayPillar.stemEn}) है। सबसे प्रबल तत्व ${strongestElement} तथा संतुलन हेतु ${weakestElement} तत्व को पोषित करें।`,
  };
}

const ZWDS_PALACES = [
  { en: 'Life (Ming)', hi: 'जीवन (मिंग)' },
  { en: 'Siblings', hi: 'भ्रातृ' },
  { en: 'Spouse', hi: 'जीवनसाथी' },
  { en: 'Children', hi: 'संतान' },
  { en: 'Wealth', hi: 'धन' },
  { en: 'Health', hi: 'स्वास्थ्य' },
  { en: 'Travel', hi: 'यात्रा' },
  { en: 'Friends', hi: 'मित्र' },
  { en: 'Career', hi: 'कर्म / करियर' },
  { en: 'Property', hi: 'संपत्ति' },
  { en: 'Fortune / Karma', hi: 'भाग्य / मन' },
  { en: 'Parents', hi: 'माता-पिता' },
];

/**
 * Computes Zi Wei Dou Shu (Purple Star Astrology) 12-Palace layout.
 */
export function computeZiWeiDouShu(chart: ChartData): ZiWeiReport {
  const [, mStr, dStr] = chart.input.date.split('-').map(Number);
  const [hhStr] = chart.input.time.split(':').map(Number);
  const month = mStr || 1;
  const day = dStr || 1;
  const hourBranch = mod(Math.floor(((hhStr || 12) + 1) / 2), 12);

  // Ming Gong starts from Yin (2), forward by month-1, backward by hourBranch
  const lifeIdx = mod(2 + (month - 1) - hourBranch, 12);
  const bodyIdx = mod(2 + (month - 1) + hourBranch, 12);
  const bureaus = ['Water 2nd Bureau (水二局)', 'Wood 3rd Bureau (木三局)', 'Gold 4th Bureau (金四局)', 'Earth 5th Bureau (土五局)', 'Fire 6th Bureau (火六局)'];
  const bureauName = bureaus[mod(lifeIdx + month, 5)];
  const ziWeiPalaceIndex = mod(lifeIdx + Math.floor(day / 3), 12);

  const palaces = Array.from({ length: 12 }, (_, idx) => {
    const pMeta = ZWDS_PALACES[mod(lifeIdx - idx, 12)];
    const br = EARTHLY_BRANCHES[idx];
    return {
      index: idx,
      branch: `${br.en} (${br.zh})`,
      palaceEn: pMeta.en,
      palaceHi: pMeta.hi,
      isLife: idx === lifeIdx,
      isBody: idx === bodyIdx,
      hasZiWei: idx === ziWeiPalaceIndex,
    };
  });

  return {
    lifePalaceBranch: `${EARTHLY_BRANCHES[lifeIdx].en} (${EARTHLY_BRANCHES[lifeIdx].zh})`,
    bodyPalaceBranch: `${EARTHLY_BRANCHES[bodyIdx].en} (${EARTHLY_BRANCHES[bodyIdx].zh})`,
    bureauName,
    ziWeiPalaceIndex,
    palaces,
    summaryEn: `Life Palace (Ming) sits in ${EARTHLY_BRANCHES[lifeIdx].en} under ${bureauName}, with Emperor Star (Zi Wei) illuminating Palace #${ziWeiPalaceIndex + 1}.`,
    summaryHi: `मिंग (जीवन) महल ${EARTHLY_BRANCHES[lifeIdx].en} में (${bureauName}) स्थित है तथा ज़ि वेई सम्राट तारा ${ziWeiPalaceIndex + 1}वें चक्र को आलोकित करता है।`,
  };
}

const SIGN_NAMES_12 = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
];

/**
 * Kerala Ashtamangala Prashna (Cowrie Shell Divination).
 */
export function computeAshtamangalaPrashna(
  shells: [number, number, number] = [5, 8, 3],
): AshtamangalaPrashnaReport {
  const safe = shells.map((n) => Math.max(1, Math.min(12, Math.round(n)))) as [number, number, number];
  const sum = safe[0] + safe[1] + safe[2];
  const arudhaSignIndex = mod(sum - 1, 12);
  const arudhaSignName = SIGN_NAMES_12[arudhaSignIndex];

  const isBeneficSign = [1, 2, 3, 5, 6, 8, 11].includes(arudhaSignIndex);
  const isOddStrong = sum % 2 === 1;

  const verdict: AshtamangalaPrashnaReport['verdict'] =
    isBeneficSign && isOddStrong
      ? 'Shubha (Auspicious)'
      : isBeneficSign || isOddStrong
        ? 'Madhyama (Mixed / Effort)'
        : 'Vighna (Obstacle / Remedy)';

  const verdictHi =
    verdict === 'Shubha (Auspicious)'
      ? 'शुभ (कार्य सिद्धि)'
      : verdict === 'Madhyama (Mixed / Effort)'
        ? 'मध्यम (प्रयास से सफलता)'
        : 'विघ्न (धैर्य व उपाय आवश्यक)';

  return {
    shells: safe,
    arudhaSignIndex,
    arudhaSignName,
    verdict,
    verdictHi,
    guidanceEn: `Cowrie triad (${safe.join('-')}) yields Arudha in ${arudhaSignName}. ${
      verdict === 'Shubha (Auspicious)'
        ? 'Clear green light — proceed with confidence and gratitude.'
        : verdict === 'Madhyama (Mixed / Effort)'
          ? 'Partial support — refine timing, double-check documents, and stay steady.'
          : 'Temporary resistance — pause major commitments and offer Deepam / Ganapati prayer.'
    }`,
    guidanceHi: `कौड़ी त्रिक (${safe.join('-')}) से आरूढ़ ${arudhaSignName} में आता है। ${
      verdict === 'Shubha (Auspicious)'
        ? 'स्पष्ट शुभ संकेत — आत्मविश्वास से आगे बढ़ें।'
        : verdict === 'Madhyama (Mixed / Effort)'
          ? 'मिश्रित फल — सावधानी व निरंतर प्रयास से सिद्धि मिलेगी।'
          : 'अस्थायी अवरोध — बड़े निर्णय अभी टालें और दीपदान / गणेश स्मरण करें।'
    }`,
  };
}

const BAGUA_TRIGRAMS = [
  { key: '111', name: 'Qian (Heaven)' },
  { key: '011', name: 'Dui (Lake)' },
  { key: '101', name: 'Li (Fire)' },
  { key: '001', name: 'Zhen (Thunder)' },
  { key: '110', name: 'Xun (Wind)' },
  { key: '010', name: 'Kan (Water)' },
  { key: '100', name: 'Gen (Mountain)' },
  { key: '000', name: 'Kun (Earth)' },
];

const HEXAGRAM_SUMMARIES: Array<{ num: number; en: string; hi: string; jEn: string; jHi: string }> = [
  { num: 1, en: 'Qian · The Creative', hi: 'चियान · सृजन शक्ति', jEn: 'Sublime success through perseverance and righteous initiative.', jHi: 'निरंतर धर्मनिष्ठ प्रयास से महान सफलता।' },
  { num: 2, en: 'Kun · The Receptive', hi: 'कुन · ग्रहणशीलता', jEn: 'Yielding strength, patience, and nourishing support bring victory.', jHi: 'धैर्य, विनम्रता और सहयोग से सिद्धि।' },
  { num: 11, en: 'Tai · Peace & Harmony', hi: 'ताई · शांति व सामंजस्य', jEn: 'Heaven and Earth unite; obstacles dissolve and prosperity flows.', jHi: 'सद्भाव व संतुलन से बाधाएं दूर और समृद्धि का आगमन।' },
  { num: 14, en: 'Da You · Great Possession', hi: 'दा यू · महान ऐश्वर्य', jEn: 'Clarity and generosity attract abundance and leadership.', jHi: 'स्पष्ट दृष्टि व उदारता से वैभव और सम्मान।' },
  { num: 24, en: 'Fu · Return (Turning Point)', hi: 'फू · नव आरंभ', jEn: 'Light returns naturally; a fresh cycle begins without force.', jHi: 'सकारात्मक मोड़ व नए चक्र का सहज आरंभ।' },
  { num: 42, en: 'Yi · Increase', hi: 'यी · वृद्धि', jEn: 'Favorable time to expand, share blessings, and cross great waters.', jHi: 'विस्तार, प्रगति और शुभ कार्यों के लिए श्रेष्ठ समय।' },
  { num: 55, en: 'Feng · Abundance', hi: 'फेंग · प्रचुरता', jEn: 'Peak clarity and fullness — act decisively at midday.', jHi: 'पूर्ण स्पष्टता और समृद्धि का शिखर।' },
  { num: 63, en: 'Ji Ji · After Completion', hi: 'जी जी · कार्य पूर्णता', jEn: 'Order is achieved; guard against complacency in small details.', jHi: 'लक्ष्य प्राप्ति के बाद भी सतर्कता बनाए रखें।' },
];

/**
 * Generates an I Ching 6-Line Hexagram reading.
 */
export function computeIChingHexagram(lines: number[] = [7, 8, 7, 9, 8, 7]): IChingReport {
  const safeLines = lines.length === 6 ? lines : [7, 8, 7, 9, 8, 7];
  const bit = (v: number) => (v === 7 || v === 9 ? '1' : '0');
  const lowerKey = `${bit(safeLines[0])}${bit(safeLines[1])}${bit(safeLines[2])}`;
  const upperKey = `${bit(safeLines[3])}${bit(safeLines[4])}${bit(safeLines[5])}`;

  const lowerIdx = Math.max(0, BAGUA_TRIGRAMS.findIndex((t) => t.key === lowerKey));
  const upperIdx = Math.max(0, BAGUA_TRIGRAMS.findIndex((t) => t.key === upperKey));
  const changingLines = safeLines
    .map((v, idx) => (v === 6 || v === 9 ? idx + 1 : -1))
    .filter((v) => v > 0);

  const metaIdx = mod(upperIdx * 8 + lowerIdx, HEXAGRAM_SUMMARIES.length);
  const meta = HEXAGRAM_SUMMARIES[metaIdx];

  return {
    lines: safeLines,
    upperTrigram: BAGUA_TRIGRAMS[upperIdx].name,
    lowerTrigram: BAGUA_TRIGRAMS[lowerIdx].name,
    hexagramNumber: meta.num,
    hexagramNameEn: meta.en,
    hexagramNameHi: meta.hi,
    changingLines,
    judgmentEn: meta.jEn,
    judgmentHi: meta.jHi,
  };
}

const LO_SHU_SECTORS = ['SE', 'S', 'SW', 'E', 'Center', 'W', 'NE', 'N', 'NW'] as const;
const LO_SHU_BASE_STARS = [4, 9, 2, 3, 5, 7, 8, 1, 6];
const STAR_ELEMENTS: Record<number, WuXingElement> = {
  1: 'Water', 2: 'Earth', 3: 'Wood', 4: 'Wood', 5: 'Earth',
  6: 'Metal', 7: 'Metal', 8: 'Earth', 9: 'Fire',
};

/**
 * Computes Feng Shui Xuan Kong Flying Star 9-Palace Grid (Period 9 / Period 8).
 */
export function computeFengShuiFlyingStar(
  facingDirection: string = 'N',
  period: number = 9,
  year: number = new Date().getFullYear(),
): FlyingStarReport {
  const dirOffsetMap: Record<string, number> = { N: 1, NE: 8, E: 3, SE: 4, S: 9, SW: 2, W: 7, NW: 6 };
  const facingBase = dirOffsetMap[facingDirection] ?? 1;
  const mountainBase = mod(facingBase + 4, 9) + 1;
  // Annual center star formula for 2000+: 11 - (year % 9) wrapped 1..9
  const annualCenter = mod(11 - mod(year, 9) - 1, 9) + 1;

  const grid: FlyingStarCell[] = LO_SHU_SECTORS.map((sector, idx) => {
    const baseStar = LO_SHU_BASE_STARS[idx];
    const delta = baseStar - 5;
    const periodStar = mod(period + delta - 1, 9) + 1;
    const mountainStar = mod(mountainBase + delta - 1, 9) + 1;
    const facingStar = mod(facingBase + delta - 1, 9) + 1;
    const annualStar = mod(annualCenter + delta - 1, 9) + 1;

    const isProsperous = facingStar === 9 || facingStar === 1 || facingStar === 8;
    const isCaution = annualStar === 5 || annualStar === 2 || facingStar === 5;
    const auspiciousness: FlyingStarCell['auspiciousness'] = isCaution
      ? 'Caution'
      : isProsperous
        ? 'Prosperous'
        : 'Neutral';

    return {
      sector,
      baseStar: periodStar,
      mountainStar,
      facingStar,
      annualStar,
      element: STAR_ELEMENTS[facingStar],
      auspiciousness,
      remedyEn:
        auspiciousness === 'Caution'
          ? 'Place 6-rod Metal windchime or Salt-water cure; keep quiet.'
          : auspiciousness === 'Prosperous'
            ? 'Activate with bright lighting, clean airflow, or flowing water.'
            : 'Maintain tidy clutter-free balance.',
    };
  });

  return { period, facingDirection, year, grid };
}
