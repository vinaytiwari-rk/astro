import * as Astronomy from 'astronomy-engine';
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
  hiddenStems: string[];
  tenGodToDayMaster: string;
}

export interface BaZiLuckPillar {
  ageStart: number;
  stemZh: string;
  branchZh: string;
  stemEn: string;
  branchEn: string;
  element: WuXingElement;
}

export interface BaZiReport {
  pillars: BaZiPillar[];
  dayMaster: string;
  dayMasterElement: WuXingElement;
  solarLongitudeDeg: number;
  solarTermMonthIndex: number;
  elementCounts: Record<WuXingElement, number>;
  strongestElement: WuXingElement;
  weakestElement: WuXingElement;
  luckPillars: BaZiLuckPillar[];
  summaryEn: string;
  summaryHi: string;
}

export interface ZiWeiReport {
  lunarYear: number;
  lunarMonth: number;
  lunarDay: number;
  isLeapMonth: boolean;
  lifePalaceBranch: string;
  bodyPalaceBranch: string;
  bureauName: string;
  bureauNumber: 2 | 3 | 4 | 5 | 6;
  ziWeiPalaceIndex: number;
  palaces: Array<{
    index: number;
    branch: string;
    palaceEn: string;
    palaceHi: string;
    isLife: boolean;
    isBody: boolean;
    hasZiWei: boolean;
    majorStars: string[];
  }>;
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
  transformedHexagramNumber: number | null;
  transformedHexagramNameEn: string | null;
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

const EARTHLY_BRANCHES: Array<{ en: string; zh: string; animal: string; el: WuXingElement; hidden: string[] }> = [
  { en: 'Zi', zh: '子', animal: 'Rat', el: 'Water', hidden: ['癸 Gui'] },
  { en: 'Chou', zh: '丑', animal: 'Ox', el: 'Earth', hidden: ['己 Ji', '癸 Gui', '辛 Xin'] },
  { en: 'Yin', zh: '寅', animal: 'Tiger', el: 'Wood', hidden: ['甲 Jia', '丙 Bing', '戊 Wu'] },
  { en: 'Mao', zh: '卯', animal: 'Rabbit', el: 'Wood', hidden: ['乙 Yi'] },
  { en: 'Chen', zh: '辰', animal: 'Dragon', el: 'Earth', hidden: ['戊 Wu', '乙 Yi', '癸 Gui'] },
  { en: 'Si', zh: '巳', animal: 'Snake', el: 'Fire', hidden: ['丙 Bing', '戊 Wu', '庚 Geng'] },
  { en: 'Wu', zh: '午', animal: 'Horse', el: 'Fire', hidden: ['丁 Ding', '己 Ji'] },
  { en: 'Wei', zh: '未', animal: 'Goat', el: 'Earth', hidden: ['己 Ji', '丁 Ding', '乙 Yi'] },
  { en: 'Shen', zh: '申', animal: 'Monkey', el: 'Metal', hidden: ['庚 Geng', '壬 Ren', '戊 Wu'] },
  { en: 'You', zh: '酉', animal: 'Rooster', el: 'Metal', hidden: ['辛 Xin'] },
  { en: 'Xu', zh: '戌', animal: 'Dog', el: 'Earth', hidden: ['戊 Wu', '辛 Xin', '丁 Ding'] },
  { en: 'Hai', zh: '亥', animal: 'Pig', el: 'Water', hidden: ['壬 Ren', '甲 Jia'] },
];

const mod = (n: number, m: number) => ((n % m) + m) % m;

const ELEMENT_ORDER: WuXingElement[] = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];

function computeTenGod(dayStemIdx: number, otherStemIdx: number): string {
  const dm = HEAVENLY_STEMS[mod(dayStemIdx, 10)];
  const ot = HEAVENLY_STEMS[mod(otherStemIdx, 10)];
  const samePol = dm.pol === ot.pol;
  const diff = mod(ELEMENT_ORDER.indexOf(ot.el) - ELEMENT_ORDER.indexOf(dm.el), 5);
  if (diff === 0) return samePol ? 'Friend (比肩)' : 'Rob Wealth (劫財)';
  if (diff === 1) return samePol ? 'Eating God (食神)' : 'Hurting Officer (傷官)';
  if (diff === 2) return samePol ? 'Indirect Wealth (偏財)' : 'Direct Wealth (正財)';
  if (diff === 3) return samePol ? 'Seven Killings (七殺)' : 'Direct Officer (正官)';
  return samePol ? 'Indirect Resource (偏印)' : 'Direct Resource (正印)';
}

function makePillar(
  pillarName: BaZiPillar['pillarName'],
  stemIdx: number,
  branchIdx: number,
  dayStemIdx: number,
): BaZiPillar {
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
    hiddenStems: b.hidden,
    tenGodToDayMaster: pillarName === 'Day' ? 'Day Master (日主)' : computeTenGod(dayStemIdx, stemIdx),
  };
}

/**
 * Computes Chinese BaZi (Four Pillars of Destiny) using real astronomical Sun
 * tropical longitude from astronomy-engine for LiChun (315°) Year & 12 Jie Month boundaries.
 */
export function computeBaZiChart(chart: ChartData): BaZiReport {
  const utcMs = chart.utcMs ?? Date.parse(chart.utcIso);
  const astroTime = new Astronomy.AstroTime(new Date(utcMs));
  const sunLon = mod(Astronomy.SunPosition(astroTime).elon, 360);

  // Gregorian year & LiChun (315° tropical Sun) boundary
  const utcDate = new Date(utcMs);
  const gregYear = utcDate.getUTCFullYear();
  const monthIdxFromJan = utcDate.getUTCMonth(); // 0..11
  // If in Jan/Feb and Sun hasn't reached 315° yet (i.e. Sun is in 270..314.99°), BaZi year is previous year
  const solarYear = monthIdxFromJan <= 2 && sunLon < 315 && sunLon >= 250 ? gregYear - 1 : gregYear;

  const yearStemIdx = mod(solarYear - 4, 10);
  const yearBranchIdx = mod(solarYear - 4, 12);

  // Month Pillar: 12 Jie Solar Terms starting at LiChun = 315° -> Yin (branch 2)
  const solarTermMonthIndex = Math.floor(mod(sunLon - 315, 360) / 30); // 0..11 (0=Yin..11=Chou)
  const monthBranchIdx = mod(2 + solarTermMonthIndex, 12);
  const monthStemStart = mod((yearStemIdx % 5) * 2 + 2, 10); // Five Tigers rule
  const monthStemIdx = mod(monthStemStart + solarTermMonthIndex, 10);

  // True Local Solar Time (longitude correction relative to timezone meridian)
  const offsetMin = chart.offsetMinutesUsed ?? 0;
  const stdMeridianDeg = (offsetMin / 60) * 15;
  const lonDeg = chart.input?.longitude ?? stdMeridianDeg;
  const solarTimeOffsetMin = (lonDeg - stdMeridianDeg) * 4;
  const localSolarMs = utcMs + (offsetMin + solarTimeOffsetMin) * 60_000;
  const localSolarDate = new Date(localSolarMs);
  const solarHour = localSolarDate.getUTCHours() + localSolarDate.getUTCMinutes() / 60;

  // Julian Day Number at local solar midnight (Late Zi 23:00-24:00 advances to next day's stem or keeps standard Zi)
  const isLateZi = solarHour >= 23;
  const jdnSolar = Math.floor(localSolarMs / 86_400_000 + 2440587.5);
  const dayForPillar = isLateZi ? jdnSolar + 1 : jdnSolar;
  const dayStemIdx = mod(dayForPillar + 9, 10);
  const dayBranchIdx = mod(dayForPillar + 1, 12);

  // Hour Pillar (23:00-01:00 = Zi (0))
  const hourBranchIdx = mod(Math.floor((solarHour + 1) / 2), 12);
  const hourStemStart = mod((dayStemIdx % 5) * 2, 10); // Five Rats rule
  const hourStemIdx = mod(hourStemStart + hourBranchIdx, 10);

  const pillars = [
    makePillar('Year', yearStemIdx, yearBranchIdx, dayStemIdx),
    makePillar('Month', monthStemIdx, monthBranchIdx, dayStemIdx),
    makePillar('Day', dayStemIdx, dayBranchIdx, dayStemIdx),
    makePillar('Hour', hourStemIdx, hourBranchIdx, dayStemIdx),
  ];

  // 10-Year Luck Pillars (DaYun)
  const isMale = (chart.input?.gender ?? 'male') !== 'female';
  const isYangYear = yearStemIdx % 2 === 0;
  const forward = (isMale && isYangYear) || (!isMale && !isYangYear);
  const dir = forward ? 1 : -1;
  const degToTerm = forward ? 30 - mod(sunLon - 315, 30) : mod(sunLon - 315, 30);
  const startAge = Math.max(1, Math.round((degToTerm * 365.2422) / 360 / 3)); // 3 days = 1 year rule

  const luckPillars: BaZiLuckPillar[] = Array.from({ length: 8 }, (_, idx) => {
    const sIdx = mod(monthStemIdx + dir * (idx + 1), 10);
    const bIdx = mod(monthBranchIdx + dir * (idx + 1), 12);
    const s = HEAVENLY_STEMS[sIdx];
    const b = EARTHLY_BRANCHES[bIdx];
    return {
      ageStart: startAge + idx * 10,
      stemZh: s.zh,
      branchZh: b.zh,
      stemEn: s.en,
      branchEn: b.en,
      element: s.el,
    };
  });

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
    solarLongitudeDeg: Math.round(sunLon * 100) / 100,
    solarTermMonthIndex,
    elementCounts: counts,
    strongestElement,
    weakestElement,
    luckPillars,
    summaryEn: `Day Master is ${dayPillar.polarity} ${dayPillar.stemElement} (${dayPillar.stemEn}) at Sun ${sunLon.toFixed(2)}°. Strongest count: ${strongestElement}; nourish ${weakestElement}.`,
    summaryHi: `सूर्य ${sunLon.toFixed(2)}° पर आपका डे मास्टर ${dayPillar.polarity} ${dayPillar.stemElement} (${dayPillar.stemEn}) है। प्रबल तत्व ${strongestElement} तथा संतुलन हेतु ${weakestElement} को पोषित करें।`,
  };
}

// ============================================================================
// ZI WEI DOU SHU (LUNAR CALENDAR + NAYIN BUREAU + 14 MAJOR STARS)
// ============================================================================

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

// Classical NaYin Five-Element Bureau (2=Water, 3=Wood, 4=Gold/Metal, 5=Earth, 6=Fire)
const NAYIN_BUREAU_MAP: Record<number, { num: 2 | 3 | 4 | 5 | 6; name: string }> = {
  0: { num: 4, name: 'Gold 4th Bureau (金四局)' },
  1: { num: 6, name: 'Fire 6th Bureau (火六局)' },
  2: { num: 3, name: 'Wood 3rd Bureau (木三局)' },
  3: { num: 5, name: 'Earth 5th Bureau (土五局)' },
  4: { num: 4, name: 'Gold 4th Bureau (金四局)' },
  5: { num: 6, name: 'Fire 6th Bureau (火六局)' },
  6: { num: 2, name: 'Water 2nd Bureau (水二局)' },
  7: { num: 5, name: 'Earth 5th Bureau (土五局)' },
  8: { num: 6, name: 'Fire 6th Bureau (火六局)' },
  9: { num: 3, name: 'Wood 3rd Bureau (木三局)' },
  10: { num: 2, name: 'Water 2nd Bureau (水二局)' },
  11: { num: 5, name: 'Earth 5th Bureau (土五局)' },
  12: { num: 4, name: 'Gold 4th Bureau (金四局)' },
  13: { num: 6, name: 'Fire 6th Bureau (火六局)' },
  14: { num: 3, name: 'Wood 3rd Bureau (木三局)' },
  15: { num: 2, name: 'Water 2nd Bureau (水二局)' },
  16: { num: 5, name: 'Earth 5th Bureau (土五局)' },
  17: { num: 4, name: 'Gold 4th Bureau (金四局)' },
  18: { num: 3, name: 'Wood 3rd Bureau (木三局)' },
  19: { num: 2, name: 'Water 2nd Bureau (水二局)' },
  20: { num: 5, name: 'Earth 5th Bureau (土五局)' },
  21: { num: 6, name: 'Fire 6th Bureau (火六局)' },
  22: { num: 3, name: 'Wood 3rd Bureau (木三局)' },
  23: { num: 4, name: 'Gold 4th Bureau (金四局)' },
  24: { num: 2, name: 'Water 2nd Bureau (水二局)' },
  25: { num: 5, name: 'Earth 5th Bureau (土五局)' },
  26: { num: 6, name: 'Fire 6th Bureau (火六局)' },
  27: { num: 3, name: 'Wood 3rd Bureau (木三局)' },
  28: { num: 4, name: 'Gold 4th Bureau (金四局)' },
  29: { num: 2, name: 'Water 2nd Bureau (水二局)' },
};

function computeChineseLunarDate(utcMs: number, offsetMinutes: number): {
  lunarYear: number;
  lunarMonth: number;
  lunarDay: number;
  isLeapMonth: boolean;
} {
  const localAnchorMs = utcMs + offsetMinutes * 60_000;
  const localDayNum = Math.floor(localAnchorMs / 86_400_000);

  // Find New Moon on or before birth instant
  const searchStart = new Date(utcMs - 32 * 86_400_000);
  let prevNm = Astronomy.SearchMoonPhase(0, searchStart, 40);
  let curNm = prevNm;
  for (let i = 0; i < 3 && curNm; i++) {
    const nextNm = Astronomy.SearchMoonPhase(0, new Date(curNm.date.getTime() + 2 * 86_400_000), 35);
    if (!nextNm || nextNm.date.getTime() > utcMs) break;
    curNm = nextNm;
  }
  const nmMs = (curNm ?? prevNm)?.date.getTime() ?? utcMs;
  const nmDayNum = Math.floor((nmMs + offsetMinutes * 60_000) / 86_400_000);
  const lunarDay = Math.max(1, Math.min(30, localDayNum - nmDayNum + 1));

  // Lunar month from Sun longitude at New Moon: Principal Terms (ZhongQi) are multiples of 30° (0°, 30°, ..., 330°)
  // Standard mapping: Month 11 contains Winter Solstice (270°), Month 1 (ZhengYue) starts after 300°/before 330°.
  const nmSunLon = mod(Astronomy.SunPosition(new Astronomy.AstroTime(new Date(nmMs))).elon, 360);
  const lunarMonth = mod(Math.floor(mod(nmSunLon - 300, 360) / 30) + 1, 12) || 12;
  const gregYear = new Date(localAnchorMs).getUTCFullYear();
  const lunarYear = new Date(localAnchorMs).getUTCMonth() <= 1 && lunarMonth >= 11 ? gregYear - 1 : gregYear;

  return { lunarYear, lunarMonth, lunarDay, isLeapMonth: false };
}

function computeZiWeiStarIndex(lunarDay: number, bureauNum: number): number {
  const rem = lunarDay % bureauNum;
  const add = rem === 0 ? 0 : bureauNum - rem;
  const quot = Math.floor((lunarDay + add) / bureauNum);
  const baseIdx = mod(2 + quot - 1, 12);
  if (add === 0) return baseIdx;
  return add % 2 === 1 ? mod(baseIdx - add, 12) : mod(baseIdx + add, 12);
}

/**
 * Computes Zi Wei Dou Shu (Purple Star Astrology) using astronomical Lunar Date,
 * classical NaYin Bureau, and all 14 Major Stars.
 */
export function computeZiWeiDouShu(chart: ChartData): ZiWeiReport {
  const utcMs = chart.utcMs ?? Date.parse(chart.utcIso);
  const offsetMin = chart.offsetMinutesUsed ?? 330;
  const { lunarYear, lunarMonth, lunarDay, isLeapMonth } = computeChineseLunarDate(utcMs, offsetMin);

  const localDate = new Date(utcMs + offsetMin * 60_000);
  const hourBranch = mod(Math.floor((localDate.getUTCHours() + 1) / 2), 12);

  // Ming Gong (Life Palace): Yin(2) + (lunarMonth - 1) - hourBranch
  const lifeIdx = mod(2 + (lunarMonth - 1) - hourBranch, 12);
  const bodyIdx = mod(2 + (lunarMonth - 1) + hourBranch, 12);

  // Five Tigers on Lunar Year Stem for Life Palace Stem -> NaYin Bureau
  const yearStemIdx = mod(lunarYear - 4, 10);
  const yinStemStart = mod((yearStemIdx % 5) * 2 + 2, 10);
  const lifeStemIdx = mod(yinStemStart + mod(lifeIdx - 2, 12), 10);
  const sexagenaryPairIdx = Math.floor(mod((lifeStemIdx * 6 - lifeIdx * 5) % 60, 60) / 2);
  const bureau = NAYIN_BUREAU_MAP[mod(sexagenaryPairIdx, 30)] ?? NAYIN_BUREAU_MAP[0];

  // Zi Wei & Tian Fu Star Systems (14 Major Stars)
  const ziWeiIdx = computeZiWeiStarIndex(lunarDay, bureau.num);
  const tianFuIdx = mod(4 - ziWeiIdx, 12);

  const starMap: Record<number, string[]> = Array.from({ length: 12 }, () => []).reduce(
    (acc, arr, i) => ({ ...acc, [i]: arr }),
    {} as Record<number, string[]>,
  );

  // Zi Wei 6-star sequence (counter-clockwise)
  starMap[ziWeiIdx].push('Zi Wei (紫微)');
  starMap[mod(ziWeiIdx - 1, 12)].push('Tian Ji (天機)');
  starMap[mod(ziWeiIdx - 3, 12)].push('Tai Yang (太陽)');
  starMap[mod(ziWeiIdx - 4, 12)].push('Wu Qu (武曲)');
  starMap[mod(ziWeiIdx - 5, 12)].push('Tian Tong (天同)');
  starMap[mod(ziWeiIdx - 8, 12)].push('Lian Zhen (廉貞)');

  // Tian Fu 8-star sequence (clockwise)
  starMap[tianFuIdx].push('Tian Fu (天府)');
  starMap[mod(tianFuIdx + 1, 12)].push('Tai Yin (太陰)');
  starMap[mod(tianFuIdx + 2, 12)].push('Tan Lang (貪狼)');
  starMap[mod(tianFuIdx + 3, 12)].push('Ju Men (巨門)');
  starMap[mod(tianFuIdx + 4, 12)].push('Tian Xiang (天相)');
  starMap[mod(tianFuIdx + 5, 12)].push('Tian Liang (天梁)');
  starMap[mod(tianFuIdx + 6, 12)].push('Qi Sha (七殺)');
  starMap[mod(tianFuIdx + 10, 12)].push('Po Jun (破軍)');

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
      hasZiWei: idx === ziWeiIdx,
      majorStars: starMap[idx],
    };
  });

  return {
    lunarYear,
    lunarMonth,
    lunarDay,
    isLeapMonth,
    lifePalaceBranch: `${EARTHLY_BRANCHES[lifeIdx].en} (${EARTHLY_BRANCHES[lifeIdx].zh})`,
    bodyPalaceBranch: `${EARTHLY_BRANCHES[bodyIdx].en} (${EARTHLY_BRANCHES[bodyIdx].zh})`,
    bureauName: bureau.name,
    bureauNumber: bureau.num,
    ziWeiPalaceIndex: ziWeiIdx,
    palaces,
    summaryEn: `Lunar ${lunarYear}-${lunarMonth}-${lunarDay}: Ming (Life) in ${EARTHLY_BRANCHES[lifeIdx].en}, ${bureau.name}, Zi Wei Emperor Star in ${EARTHLY_BRANCHES[ziWeiIdx].en}.`,
    summaryHi: `चंद्र तिथि ${lunarYear}-${lunarMonth}-${lunarDay}: मिंग (जीवन) ${EARTHLY_BRANCHES[lifeIdx].en} में, ${bureau.name}, ज़ि वेई तारा ${EARTHLY_BRANCHES[ziWeiIdx].en} में स्थित है।`,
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

// ============================================================================
// I CHING (FULL 64-HEXAGRAM KING WEN LOOKUP MATRIX)
// ============================================================================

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

// King Wen Hexagram Number matrix [upperTrigramIndex][lowerTrigramIndex]
// Trigram order: 0:Qian(111), 1:Dui(011), 2:Li(101), 3:Zhen(001), 4:Xun(110), 5:Kan(010), 6:Gen(100), 7:Kun(000)
const KING_WEN_MATRIX: number[][] = [
  [1, 43, 14, 34, 9, 5, 26, 11],
  [10, 58, 38, 54, 61, 60, 41, 19],
  [13, 49, 30, 55, 37, 63, 22, 36],
  [25, 17, 21, 51, 42, 3, 27, 24],
  [44, 28, 50, 32, 57, 48, 18, 46],
  [6, 47, 64, 40, 59, 29, 4, 7],
  [33, 31, 56, 62, 53, 39, 52, 15],
  [12, 45, 35, 16, 20, 8, 23, 2],
];

const HEXAGRAM_NAMES: Record<number, { en: string; hi: string }> = {
  1: { en: 'Qian · The Creative', hi: 'चियान · सृजन शक्ति' },
  2: { en: 'Kun · The Receptive', hi: 'कुन · ग्रहणशीलता' },
  3: { en: 'Zhun · Difficulty at the Beginning', hi: 'झुन · प्रारंभिक कठिनाई' },
  4: { en: 'Meng · Youthful Folly', hi: 'मेंग · जिज्ञासा व शिक्षा' },
  5: { en: 'Xu · Waiting (Nourishment)', hi: 'शू · धैर्यपूर्ण प्रतीक्षा' },
  6: { en: 'Song · Conflict', hi: 'सोंग · विवाद व सावधानी' },
  7: { en: 'Shi · The Army', hi: 'शी · अनुशासन व संगठन' },
  8: { en: 'Bi · Holding Together', hi: 'बी · एकता व सहयोग' },
  9: { en: 'Xiao Chu · Taming Power of the Small', hi: 'शियाओ चू · सूक्ष्म संचय' },
  10: { en: 'Lu · Treading (Conduct)', hi: 'लू · मर्यादित आचरण' },
  11: { en: 'Tai · Peace', hi: 'ताई · शांति व सामंजस्य' },
  12: { en: 'Pi · Standstill (Stagnation)', hi: 'पी · अस्थायी ठहराव' },
  13: { en: 'Tong Ren · Fellowship', hi: 'तोंग रेन · मैत्री व संगठन' },
  14: { en: 'Da You · Great Possession', hi: 'दा यू · महान ऐश्वर्य' },
  15: { en: 'Qian · Modesty', hi: 'चियान · विनम्रता' },
  16: { en: 'Yu · Enthusiasm', hi: 'यू · उत्साह व प्रेरणा' },
  17: { en: 'Sui · Following', hi: 'सुई · सहज अनुसरण' },
  18: { en: 'Gu · Work on What Has Been Spoiled', hi: 'गू · सुधार व नवीनीकरण' },
  19: { en: 'Lin · Approach', hi: 'लिन · शुभ आगमन' },
  20: { en: 'Guan · Contemplation', hi: 'गुआन · चिंतन व अवलोकन' },
  21: { en: 'Shi He · Biting Through', hi: 'शी हे · निर्णायक न्याय' },
  22: { en: 'Bi · Grace', hi: 'बी · सौंदर्य व शालीनता' },
  23: { en: 'Bo · Splitting Apart', hi: 'बो · पुराना त्यागें' },
  24: { en: 'Fu · Return (The Turning Point)', hi: 'फू · नव आरंभ' },
  25: { en: 'Wu Wang · Innocence', hi: 'वू वांग · निष्कपटता' },
  26: { en: 'Da Chu · Taming Power of the Great', hi: 'दा चू · महान संचय' },
  27: { en: 'Yi · Nourishment', hi: 'यी · पोषण व वाणी संयम' },
  28: { en: 'Da Guo · Preponderance of the Great', hi: 'दा गुओ · बड़ा भार व साहस' },
  29: { en: 'Kan · The Abysmal (Water)', hi: 'कान · गहन परीक्षा' },
  30: { en: 'Li · The Clinging (Fire)', hi: 'ली · प्रकाश व स्पष्टता' },
  31: { en: 'Xian · Influence (Wooing)', hi: 'शियान · आकर्षण व संवाद' },
  32: { en: 'Heng · Duration', hi: 'हेंग · निरंतरता' },
  33: { en: 'Dun · Retreat', hi: 'दुन · रणनीतिक विराम' },
  34: { en: 'Da Zhuang · Power of the Great', hi: 'दा झुआंग · प्रबल शक्ति' },
  35: { en: 'Jin · Progress', hi: 'जिन · तीव्र प्रगति' },
  36: { en: 'Ming Yi · Darkening of the Light', hi: 'मिंग यी · गुप्त धैर्य' },
  37: { en: 'Jia Ren · The Family', hi: 'जिया रेन · परिवार व व्यवस्था' },
  38: { en: 'Kui · Opposition', hi: 'कुई · मतभेद में संतुलन' },
  39: { en: 'Jian · Obstruction', hi: 'जियान · बाधा व विवेक' },
  40: { en: 'Xie · Deliverance', hi: 'शिए · मुक्ति व समाधान' },
  41: { en: 'Sun · Decrease', hi: 'सुन · सरलता व त्याग' },
  42: { en: 'Yi · Increase', hi: 'यी · वृद्धि व विस्तार' },
  43: { en: 'Guai · Breakthrough', hi: 'गुआई · निर्णायक सफलता' },
  44: { en: 'Gou · Coming to Meet', hi: 'गौ · आकस्मिक भेंट' },
  45: { en: 'Cui · Gathering Together', hi: 'कुई · समृद्ध समागम' },
  46: { en: 'Sheng · Pushing Upward', hi: 'शेंग · क्रमिक उत्थान' },
  47: { en: 'Kun · Oppression (Exhaustion)', hi: 'कुन · धैर्य की कसौटी' },
  48: { en: 'Jing · The Well', hi: 'जिंग · अक्षय स्रोत' },
  49: { en: 'Ge · Revolution (Molting)', hi: 'गे · परिवर्तन' },
  50: { en: 'Ding · The Cauldron', hi: 'दिंग · आध्यात्मिक पोषण' },
  51: { en: 'Zhen · The Arousing (Shock)', hi: 'झेन · जागरण व ऊर्जा' },
  52: { en: 'Gen · Keeping Still (Mountain)', hi: 'गेन · स्थिर ध्यान' },
  53: { en: 'Jian · Development (Gradual Progress)', hi: 'जियान · क्रमिक विकास' },
  54: { en: 'Gui Mei · The Marrying Maiden', hi: 'गुई मेई · विनम्र सामंजस्य' },
  55: { en: 'Feng · Abundance', hi: 'फेंग · प्रचुरता' },
  56: { en: 'Lu · The Wanderer', hi: 'लू · यात्रा व अनुकूलन' },
  57: { en: 'Xun · The Gentle (Wind)', hi: 'शुन · कोमल प्रभाव' },
  58: { en: 'Dui · The Joyous (Lake)', hi: 'दुई · आनंद व संवाद' },
  59: { en: 'Huan · Dispersion (Dissolution)', hi: 'हुआन · तनाव का विघटन' },
  60: { en: 'Jie · Limitation', hi: 'जिए · अनुशासित सीमा' },
  61: { en: 'Zhong Fu · Inner Truth', hi: 'झोंग फू · आंतरिक सत्य' },
  62: { en: 'Xiao Guo · Preponderance of the Small', hi: 'शियाओ गुओ · सूक्ष्म सतर्कता' },
  63: { en: 'Ji Ji · After Completion', hi: 'जी जी · कार्य पूर्णता' },
  64: { en: 'Wei Ji · Before Completion', hi: 'वेई जी · अंतिम चरण की सावधानी' },
};

function lookupHexagram(lines: number[]): { num: number; upper: string; lower: string } {
  const bit = (v: number) => (v === 7 || v === 9 ? '1' : '0');
  const lowerKey = `${bit(lines[0])}${bit(lines[1])}${bit(lines[2])}`;
  const upperKey = `${bit(lines[3])}${bit(lines[4])}${bit(lines[5])}`;
  const lowerIdx = Math.max(0, BAGUA_TRIGRAMS.findIndex((t) => t.key === lowerKey));
  const upperIdx = Math.max(0, BAGUA_TRIGRAMS.findIndex((t) => t.key === upperKey));
  return {
    num: KING_WEN_MATRIX[lowerIdx][upperIdx],
    upper: BAGUA_TRIGRAMS[upperIdx].name,
    lower: BAGUA_TRIGRAMS[lowerIdx].name,
  };
}

/**
 * Generates an I Ching 6-Line Hexagram reading with full 64 King Wen lookup
 * and changing-line transformation.
 */
export function computeIChingHexagram(lines: number[] = [7, 8, 7, 9, 8, 7]): IChingReport {
  const safeLines = lines.length === 6 ? lines : [7, 8, 7, 9, 8, 7];
  const base = lookupHexagram(safeLines);
  const meta = HEXAGRAM_NAMES[base.num];

  const changingLines = safeLines
    .map((v, idx) => (v === 6 || v === 9 ? idx + 1 : -1))
    .filter((v) => v > 0);

  let transformedHexagramNumber: number | null = null;
  let transformedHexagramNameEn: string | null = null;
  if (changingLines.length > 0) {
    const flipped = safeLines.map((v) => (v === 6 ? 7 : v === 9 ? 8 : v));
    const trans = lookupHexagram(flipped);
    transformedHexagramNumber = trans.num;
    transformedHexagramNameEn = HEXAGRAM_NAMES[trans.num].en;
  }

  return {
    lines: safeLines,
    upperTrigram: base.upper,
    lowerTrigram: base.lower,
    hexagramNumber: base.num,
    hexagramNameEn: meta.en,
    hexagramNameHi: meta.hi,
    changingLines,
    transformedHexagramNumber,
    transformedHexagramNameEn,
    judgmentEn: `King Wen #${base.num} (${meta.en}): Upper ${base.upper} over Lower ${base.lower}.${transformedHexagramNumber ? ` Evolves toward #${transformedHexagramNumber} (${transformedHexagramNameEn}).` : ''}`,
    judgmentHi: `किंग वेन #${base.num} (${meta.hi}): ऊपरी ${base.upper}, निचला ${base.lower}।${transformedHexagramNumber ? ` परिवर्तन दिशा: #${transformedHexagramNumber} (${transformedHexagramNameEn})।` : ''}`,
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
