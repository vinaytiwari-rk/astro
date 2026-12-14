import * as Astronomy from 'astronomy-engine';
import { computeBtrSnapshot } from './btr';
import { calculateChart } from './calculator';
import { SIGNS } from './constants';
import { findActiveDashaPath } from './dasha';
import { computeAyanamsaDeg } from './ephemeris';
import { normalizeDeg } from './time';
import type { BirthInput, CalcSettings, ChartData, NineGrahaId } from './types';

export type MoleZone =
  | 'head_face'
  | 'neck_throat'
  | 'arms_shoulders'
  | 'chest'
  | 'stomach'
  | 'back_waist'
  | 'legs_knees'
  | 'feet';

export type BtrDatedEventType =
  | 'accident_surgery'
  | 'hospitalization'
  | 'marriage'
  | 'childbirth'
  | 'career_start'
  | 'job_change_or_promotion'
  | 'exam_success'
  | 'exam_failure_or_break'
  | 'property_purchase'
  | 'foreign_travel'
  | 'pilgrimage'
  | 'litigation_court'
  | 'parent_crisis';

export interface BtrDatedEvent {
  id: string;
  type: BtrDatedEventType;
  year: number;
  note?: string;
}

export interface NashtaJatakaQuestionnaire {
  // 1. Physical Body (Separated clearly)
  height: 'short' | 'average' | 'tall';
  frame: 'thin' | 'medium' | 'heavy';
  complexion: 'fair' | 'wheatish' | 'dark';
  moleZones: MoleZone[]; // multi-select

  // 2. Habits, Hobbies & Likes
  hobbyFocus: 'music_art' | 'tech_reading' | 'sports_fitness' | 'spiritual_travel' | 'business_networking';
  sleepRoutine: 'early_bird' | 'night_owl' | 'balanced';

  // 3. Family (Parents, Siblings, Paternal/Maternal)
  fatherDomain: 'govt_authority' | 'business_finance' | 'tech_engineering' | 'teaching_advisory' | 'unknown';
  motherSupport: 'strong_nurturing' | 'health_struggle' | 'working_independent';
  siblingsCount: 'only_child' | 'one_or_two' | 'three_plus';
  extendedFamilySupport: 'paternal_strong' | 'maternal_strong' | 'self_made';

  // 4. Education & Profession
  educationStatus: 'higher_completed' | 'bachelor_completed' | 'stopped_early' | 'failed_or_restarted';
  educationStream: 'tech_science' | 'commerce_finance' | 'medical_bio' | 'arts_law_humanities';
  professionMode: 'job_service' | 'business_self' | 'govt_leadership' | 'creative_healing';

  // 5. Marriage, Children, Home, Foreign
  maritalStatus: 'married' | 'unmarried' | 'delayed_or_separated';
  childrenCount: 'none' | 'one' | 'two_plus';
  ownsProperty: 'yes_owned' | 'rented_or_delayed';
  foreignTravel: 'settled_or_frequent' | 'short_trips' | 'none';
  pilgrimage: 'frequent' | 'rare';

  // 6. Unlimited Dated Life Events
  events: BtrDatedEvent[];
}

export interface BtrCheckItem {
  labelEn: string;
  labelHi: string;
  passed: boolean;
}

export interface NashtaJatakaCandidate {
  time: string; // HH:MM:SS
  d1Lagna: string;
  d9Lagna: string;
  d10Lagna: string;
  confidencePct: number;
  checks: BtrCheckItem[];
  matchedHighlightsEn: string[];
  matchedHighlightsHi: string[];
  pranapadaAligned: boolean;
  kundaAligned: boolean;
}

export interface NashtaJatakaResult {
  mode: '24h' | '15m';
  candidatesScanned: number;
  topCandidates: NashtaJatakaCandidate[];
}

const MOLE_ZONE_SIGNS: Record<MoleZone, number[]> = {
  head_face: [0, 4],
  neck_throat: [1],
  arms_shoulders: [2, 10],
  chest: [3],
  stomach: [4, 5],
  back_waist: [6, 7],
  legs_knees: [8, 9],
  feet: [11],
};

function lordOfHouse(chart: ChartData, house: number): NineGrahaId {
  return SIGNS[(chart.ascendant.signIndex + house - 1) % 12].lord;
}

function transitHouseAtYear(year: number, body: Astronomy.Body, ascSignIdx: number, ayanMode: ChartData['settings']['ayanamsa']): number {
  const t = Astronomy.MakeTime(new Date(Date.UTC(year, 6, 1, 12, 0, 0)));
  const ayan = computeAyanamsaDeg(t, ayanMode);
  const trop = Astronomy.Ecliptic(Astronomy.GeoVector(body, t, true)).elon;
  const signIdx = Math.floor(normalizeDeg(trop - ayan) / 30) % 12;
  return ((signIdx - ascSignIdx + 12) % 12) + 1;
}

const EVENT_HOUSE_MAP: Record<BtrDatedEventType, { houses: number[]; planets: NineGrahaId[]; labelEn: string; labelHi: string }> = {
  accident_surgery: { houses: [6, 8, 12], planets: ['Mars', 'Rahu', 'Ketu', 'Saturn'], labelEn: 'Accident/Surgery', labelHi: 'दुर्घटना/सर्जरी' },
  hospitalization: { houses: [6, 8, 12], planets: ['Saturn', 'Rahu', 'Moon', 'Ketu'], labelEn: 'Hospitalization', labelHi: 'अस्पताल/स्वास्थ्य' },
  marriage: { houses: [7, 2, 11], planets: ['Venus', 'Jupiter', 'Moon'], labelEn: 'Marriage', labelHi: 'विवाह' },
  childbirth: { houses: [5, 9, 11], planets: ['Jupiter', 'Moon', 'Venus'], labelEn: 'Childbirth', labelHi: 'संतान' },
  career_start: { houses: [10, 6, 11, 1], planets: ['Sun', 'Saturn', 'Mercury', 'Jupiter'], labelEn: 'Career Start', labelHi: 'करियर आरंभ' },
  job_change_or_promotion: { houses: [10, 11, 9, 3], planets: ['Jupiter', 'Sun', 'Mercury', 'Rahu'], labelEn: 'Job Change/Promotion', labelHi: 'पदोन्नति/नौकरी बदलाव' },
  exam_success: { houses: [5, 6, 9, 10], planets: ['Mercury', 'Jupiter', 'Sun'], labelEn: 'Exam Success', labelHi: 'परीक्षा सफलता' },
  exam_failure_or_break: { houses: [4, 5, 6, 8, 12], planets: ['Rahu', 'Ketu', 'Saturn'], labelEn: 'Study Break/Failure', labelHi: 'शिक्षा अवरोध/असफलता' },
  property_purchase: { houses: [4, 11, 2], planets: ['Mars', 'Venus', 'Jupiter'], labelEn: 'Property/Home', labelHi: 'संपत्ति/मकान' },
  foreign_travel: { houses: [9, 12, 3, 7], planets: ['Rahu', 'Moon', 'Venus'], labelEn: 'Foreign Travel', labelHi: 'विदेश यात्रा' },
  pilgrimage: { houses: [9, 12, 5], planets: ['Jupiter', 'Ketu', 'Moon'], labelEn: 'Pilgrimage', labelHi: 'तीर्थ यात्रा' },
  litigation_court: { houses: [6, 8, 12], planets: ['Saturn', 'Mars', 'Rahu'], labelEn: 'Litigation/Court', labelHi: 'मुकदमा/विवाद' },
  parent_crisis: { houses: [4, 9, 8, 12], planets: ['Saturn', 'Rahu', 'Sun', 'Moon'], labelEn: 'Parental Event', labelHi: 'माता-पिता घटना' },
};

function scoreChartAgainstQuestionnaire(
  chart: ChartData,
  q: NashtaJatakaQuestionnaire,
): { pct: number; checks: BtrCheckItem[] } {
  let earned = 0;
  let possible = 0;
  const checks: BtrCheckItem[] = [];

  const addCheck = (weight: number, passed: boolean, labelEn: string, labelHi: string) => {
    possible += weight;
    if (passed) earned += weight;
    checks.push({ labelEn, labelHi, passed });
  };

  const ascIdx = chart.ascendant.signIndex;
  const ascEl = SIGNS[ascIdx].element;
  const l1 = lordOfHouse(chart, 1);
  const l3 = lordOfHouse(chart, 3);
  const l4 = lordOfHouse(chart, 4);
  const l5 = lordOfHouse(chart, 5);
  const l7 = lordOfHouse(chart, 7);
  const l9 = lordOfHouse(chart, 9);
  const l10 = lordOfHouse(chart, 10);
  const l12 = lordOfHouse(chart, 12);

  const byId = new Map(chart.planets.map((p) => [p.id, p]));
  const hasInHouse = (h: number, ids: NineGrahaId[]) =>
    chart.planets.some((p) => p.rasiHouseNumber === h && ids.includes(p.id as NineGrahaId));

  // 1. Height (Tall = Dual/Air/Fire/Jupiter-Saturn; Short = Fixed/Earth/Mars)
  const tallMatch = ascEl === 'Air' || ascEl === 'Fire' || hasInHouse(1, ['Jupiter', 'Saturn', 'Sun']) || ['Jupiter', 'Saturn'].includes(l1);
  const shortMatch = ascEl === 'Earth' || hasInHouse(1, ['Mars', 'Mercury']) || [1, 4, 7, 10].includes(ascIdx);
  addCheck(
    6,
    q.height === 'tall' ? tallMatch : q.height === 'short' ? shortMatch : true,
    `Height (${q.height}) vs ${chart.ascendant.signName} Lagna`,
    `कद (${q.height}) बनाम ${chart.ascendant.signName} लग्न`,
  );

  // 2. Weight/Frame (Thin = Air/Saturn/Mercury; Heavy = Water/Earth/Jupiter/Moon/Venus; Medium = Fire/Mars/Sun)
  const thinMatch = ascEl === 'Air' || hasInHouse(1, ['Saturn', 'Mercury', 'Rahu', 'Ketu']) || ['Saturn', 'Mercury'].includes(l1);
  const heavyMatch = ascEl === 'Water' || ascEl === 'Earth' || hasInHouse(1, ['Jupiter', 'Moon', 'Venus']) || ['Jupiter', 'Venus'].includes(l1);
  const medMatch = ascEl === 'Fire' || hasInHouse(1, ['Mars', 'Sun']) || ['Mars', 'Sun'].includes(l1);
  addCheck(
    6,
    q.frame === 'thin' ? thinMatch : q.frame === 'heavy' ? heavyMatch : medMatch || thinMatch,
    `Frame (${q.frame}) vs Lagna/L1 (${l1})`,
    `शारीरिक गठन (${q.frame}) बनाम लग्नेश (${l1})`,
  );

  // 3. Skin Complexion (Fair = Moon/Venus/Jupiter; Wheatish = Sun/Mercury; Dark = Saturn/Rahu/Ketu/Mars)
  const fairMatch = hasInHouse(1, ['Moon', 'Venus', 'Jupiter']) || ['Moon', 'Venus', 'Jupiter'].includes(l1) || ascEl === 'Water';
  const wheatishMatch = hasInHouse(1, ['Sun', 'Mercury']) || ['Sun', 'Mercury'].includes(l1) || ascEl === 'Fire' || ascEl === 'Earth';
  const darkMatch = hasInHouse(1, ['Saturn', 'Rahu', 'Ketu', 'Mars']) || ['Saturn', 'Mars'].includes(l1);
  addCheck(
    5,
    q.complexion === 'fair' ? fairMatch : q.complexion === 'dark' ? darkMatch : wheatishMatch || fairMatch,
    `Complexion (${q.complexion})`,
    `वर्ण/रंग (${q.complexion})`,
  );

  // 4. Multi-Select Moles / Scars
  if (q.moleZones.length > 0) {
    const mars = byId.get('Mars');
    const rahu = byId.get('Rahu');
    const saturn = byId.get('Saturn');
    let matchedZones = 0;
    for (const z of q.moleZones) {
      const targetSigns = MOLE_ZONE_SIGNS[z];
      const hit =
        targetSigns.includes(ascIdx) ||
        (mars && targetSigns.includes(mars.signIndex)) ||
        (rahu && targetSigns.includes(rahu.signIndex)) ||
        (saturn && targetSigns.includes(saturn.signIndex));
      if (hit) matchedZones += 1;
    }
    addCheck(
      8,
      matchedZones >= Math.ceil(q.moleZones.length / 2),
      `Moles/Scars (${matchedZones}/${q.moleZones.length} zones matched)`,
      `तिल/निशान (${matchedZones}/${q.moleZones.length} अंग पुष्ट)`,
    );
  }

  // 5. Hobbies & Routine
  const hobbyOk =
    (q.hobbyFocus === 'music_art' && (hasInHouse(3, ['Venus', 'Moon']) || hasInHouse(5, ['Venus', 'Moon']) || ['Venus', 'Moon'].includes(l5))) ||
    (q.hobbyFocus === 'tech_reading' && (hasInHouse(3, ['Mercury', 'Rahu']) || hasInHouse(5, ['Mercury', 'Jupiter']) || ['Mercury', 'Rahu'].includes(l5))) ||
    (q.hobbyFocus === 'sports_fitness' && (hasInHouse(3, ['Mars', 'Sun']) || ['Mars', 'Sun'].includes(l3))) ||
    (q.hobbyFocus === 'spiritual_travel' && (hasInHouse(9, ['Jupiter', 'Ketu']) || hasInHouse(12, ['Jupiter', 'Ketu']))) ||
    (q.hobbyFocus === 'business_networking' && (hasInHouse(11, ['Mercury', 'Venus', 'Rahu']) || hasInHouse(7, ['Mercury'])));
  addCheck(6, hobbyOk, `Hobbies (${q.hobbyFocus.replace('_', ' ')})`, `रुचि/शौक (${q.hobbyFocus})`);

  // 6. Education Status (Stopped / Failed / Completed)
  const l4Body = byId.get(l4);
  const l5Body = byId.get(l5);
  const hasEduBreak =
    (l4Body && [6, 8, 12].includes(l4Body.rasiHouseNumber)) ||
    (l5Body && [6, 8, 12].includes(l5Body.rasiHouseNumber)) ||
    hasInHouse(4, ['Rahu', 'Ketu', 'Saturn']) ||
    hasInHouse(5, ['Rahu', 'Ketu', 'Saturn']);
  const eduOk =
    q.educationStatus === 'stopped_early' || q.educationStatus === 'failed_or_restarted'
      ? hasEduBreak
      : !hasEduBreak || (l5Body && [1, 4, 5, 9, 10, 11].includes(l5Body.rasiHouseNumber)) || false;
  addCheck(
    9,
    Boolean(eduOk),
    `Education (${q.educationStatus.replace(/_/g, ' ')})`,
    `शिक्षा स्थिति (${q.educationStatus})`,
  );

  // 7. Father, Mother, Siblings
  if (q.fatherDomain !== 'unknown') {
    const fOk =
      (q.fatherDomain === 'govt_authority' && (hasInHouse(9, ['Sun', 'Mars']) || ['Sun', 'Jupiter'].includes(l9))) ||
      (q.fatherDomain === 'business_finance' && (hasInHouse(9, ['Mercury', 'Venus']) || ['Mercury', 'Venus'].includes(l9))) ||
      (q.fatherDomain === 'tech_engineering' && (hasInHouse(9, ['Mars', 'Saturn', 'Rahu']) || ['Mars', 'Saturn'].includes(l9))) ||
      (q.fatherDomain === 'teaching_advisory' && (hasInHouse(9, ['Jupiter', 'Mercury']) || l9 === 'Jupiter'));
    addCheck(5, fOk, `Father Domain (${q.fatherDomain})`, `पिता कार्यक्षेत्र`);
  }

  const mOk =
    q.motherSupport === 'health_struggle'
      ? Boolean(l4Body && [6, 8, 12].includes(l4Body.rasiHouseNumber)) || hasInHouse(4, ['Saturn', 'Mars', 'Rahu'])
      : Boolean(l4Body && [1, 4, 5, 9, 10, 11].includes(l4Body.rasiHouseNumber));
  addCheck(5, mOk, `Mother Support (${q.motherSupport})`, `माता स्थिति`);

  const h3Count = chart.planets.filter((p) => p.rasiHouseNumber === 3 || p.rasiHouseNumber === 11).length;
  const sibOk =
    (q.siblingsCount === 'only_child' && h3Count === 0) ||
    (q.siblingsCount === 'three_plus' && h3Count >= 2) ||
    (q.siblingsCount === 'one_or_two' && h3Count >= 1);
  addCheck(4, sibOk, `Siblings (${q.siblingsCount})`, `भाई-बहन`);

  // 8. Profession, Marriage, Property, Foreign
  const l10Body = byId.get(l10);
  const d10AscSign = chart.divisionalCharts.D10.lagnaSignIndex;
  const profOk =
    (q.professionMode === 'business_self' && (hasInHouse(7, ['Mercury', 'Rahu', 'Venus']) || l10Body?.rasiHouseNumber === 7 || [2, 6, 10].includes(d10AscSign))) ||
    (q.professionMode === 'job_service' && (hasInHouse(6, ['Saturn', 'Mercury']) || l10Body?.rasiHouseNumber === 6 || [1, 5, 9, 10].includes(l10Body?.rasiHouseNumber ?? 1))) ||
    (q.professionMode === 'govt_leadership' && (hasInHouse(10, ['Sun', 'Jupiter', 'Mars']) || l10 === 'Sun')) ||
    (q.professionMode === 'creative_healing' && (hasInHouse(10, ['Venus', 'Moon', 'Ketu']) || hasInHouse(12, ['Venus', 'Ketu'])));
  addCheck(7, profOk, `Profession (${q.professionMode})`, `व्यवसाय/नौकरी`);

  const l7Body = byId.get(l7);
  const marOk =
    q.maritalStatus === 'delayed_or_separated'
      ? hasInHouse(7, ['Saturn', 'Rahu', 'Ketu']) || Boolean(l7Body && [6, 8, 12].includes(l7Body.rasiHouseNumber))
      : Boolean(l7Body && [1, 2, 4, 5, 7, 9, 11].includes(l7Body.rasiHouseNumber));
  addCheck(6, marOk, `Marital Status (${q.maritalStatus})`, `वैवाहिक स्थिति`);

  const propOk =
    q.ownsProperty === 'yes_owned'
      ? Boolean(l4Body && [1, 2, 4, 9, 11].includes(l4Body.rasiHouseNumber))
      : Boolean(l4Body && [6, 8, 12].includes(l4Body.rasiHouseNumber));
  addCheck(4, propOk, `Property (${q.ownsProperty})`, `मकान/संपत्ति`);

  const l12Body = byId.get(l12);
  if (q.foreignTravel !== 'none') {
    const forOk = hasInHouse(12, ['Rahu', 'Moon', 'Venus']) || Boolean(l12Body && [4, 7, 9, 10, 12].includes(l12Body.rasiHouseNumber));
    addCheck(5, forOk, `Foreign Travel`, `विदेश यात्रा`);
  }

  // 9. Unlimited Dated Life Events (Vimshottari MD/AD + Double Transit of Jupiter/Saturn)
  for (const ev of q.events) {
    if (!ev.year || ev.year < 1920) continue;
    const spec = EVENT_HOUSE_MAP[ev.type];
    const tMs = Date.UTC(ev.year, 6, 1, 12, 0, 0);
    const path = findActiveDashaPath(chart.vimshottari, tMs);
    const md = path[0]?.lord as NineGrahaId | undefined;
    const ad = (path[1]?.lord ?? md) as NineGrahaId | undefined;

    const targetHouseLords = spec.houses.map((h) => lordOfHouse(chart, h));
    const dashaHit = Boolean(
      (md && (targetHouseLords.includes(md) || spec.planets.includes(md))) ||
        (ad && (targetHouseLords.includes(ad) || spec.planets.includes(ad))),
    );

    const jupH = transitHouseAtYear(ev.year, Astronomy.Body.Jupiter, ascIdx, chart.settings.ayanamsa);
    const satH = transitHouseAtYear(ev.year, Astronomy.Body.Saturn, ascIdx, chart.settings.ayanamsa);
    const transitHit = spec.houses.includes(jupH) || spec.houses.includes(satH);

    addCheck(
      14,
      dashaHit && transitHit ? true : dashaHit,
      `${spec.labelEn} (${ev.year}): Dasha ${md ?? '—'}→${ad ?? '—'}, Jup H${jupH}, Sat H${satH}`,
      `${spec.labelHi} (${ev.year}): दशा ${md ?? '—'}→${ad ?? '—'}, गुरु H${jupH}, शनि H${satH}`,
    );
  }

  const pct = possible > 0 ? Math.min(97, Math.max(25, Math.round((earned / possible) * 100))) : 50;
  return { pct, checks };
}

export function run24HourQuestionnaireBtr(
  baseInput: BirthInput,
  settings: CalcSettings,
  questionnaire: NashtaJatakaQuestionnaire,
  mode: '24h' | '15m' = '24h',
): NashtaJatakaResult {
  const pad = (n: number) => String(n).padStart(2, '0');

  if (mode === '15m') {
    const [hhStr, mmStr] = baseInput.time.split(':');
    const baseMin = (parseInt(hhStr || '12', 10) || 0) * 60 + (parseInt(mmStr || '0', 10) || 0);
    const list: NashtaJatakaCandidate[] = [];

    for (let off = -15; off <= 15; off += 3) {
      const min = (baseMin + off + 1440) % 1440;
      const timeStr = `${pad(Math.floor(min / 60))}:${pad(min % 60)}:00`;
      const candInput = { ...baseInput, time: timeStr };
      const candChart = calculateChart(candInput, settings);
      const { pct, checks } = scoreChartAgainstQuestionnaire(candChart, questionnaire);
      const btrAlign = computeBtrSnapshot(candInput, settings, 0);
      const bonus = (btrAlign.pranapadaAligned ? 3 : 0) + (btrAlign.kundaAligned ? 3 : 0);

      list.push({
        time: timeStr,
        d1Lagna: candChart.ascendant.signName,
        d9Lagna: SIGNS[candChart.divisionalCharts.D9.lagnaSignIndex].name,
        d10Lagna: SIGNS[candChart.divisionalCharts.D10.lagnaSignIndex].name,
        confidencePct: Math.min(98, pct + bonus),
        checks,
        matchedHighlightsEn: checks.filter((c) => c.passed).slice(0, 4).map((c) => c.labelEn),
        matchedHighlightsHi: checks.filter((c) => c.passed).slice(0, 4).map((c) => c.labelHi),
        pranapadaAligned: btrAlign.pranapadaAligned,
        kundaAligned: btrAlign.kundaAligned,
      });
    }

    list.sort((a, b) => b.confidencePct - a.confidencePct);
    return { mode: '15m', candidatesScanned: list.length, topCandidates: list.slice(0, 5) };
  }

  // Pass 1: Coarse 24-hour scan every 15 minutes (96 candidates)
  const coarse: Array<{ minOfDay: number; pct: number }> = [];
  for (let min = 0; min < 1440; min += 15) {
    const timeStr = `${pad(Math.floor(min / 60))}:${pad(min % 60)}:00`;
    const chart = calculateChart({ ...baseInput, time: timeStr }, settings);
    const { pct } = scoreChartAgainstQuestionnaire(chart, questionnaire);
    coarse.push({ minOfDay: min, pct });
  }

  coarse.sort((a, b) => b.pct - a.pct);
  const topSeeds = coarse.slice(0, 3);

  // Pass 2: Fine-grained 2-minute refinement (±14m) around top 3 seeds
  const refinedMap = new Map<number, NashtaJatakaCandidate>();

  for (const seed of topSeeds) {
    for (let offset = -14; offset <= 14; offset += 2) {
      const min = (seed.minOfDay + offset + 1440) % 1440;
      if (refinedMap.has(min)) continue;

      const timeStr = `${pad(Math.floor(min / 60))}:${pad(min % 60)}:00`;
      const candInput = { ...baseInput, time: timeStr };
      const candChart = calculateChart(candInput, settings);
      const { pct, checks } = scoreChartAgainstQuestionnaire(candChart, questionnaire);
      const btrAlign = computeBtrSnapshot(candInput, settings, 0);
      const bonus = (btrAlign.pranapadaAligned ? 3 : 0) + (btrAlign.kundaAligned ? 3 : 0);

      refinedMap.set(min, {
        time: timeStr,
        d1Lagna: candChart.ascendant.signName,
        d9Lagna: SIGNS[candChart.divisionalCharts.D9.lagnaSignIndex].name,
        d10Lagna: SIGNS[candChart.divisionalCharts.D10.lagnaSignIndex].name,
        confidencePct: Math.min(98, pct + bonus),
        checks,
        matchedHighlightsEn: checks.filter((c) => c.passed).slice(0, 4).map((c) => c.labelEn),
        matchedHighlightsHi: checks.filter((c) => c.passed).slice(0, 4).map((c) => c.labelHi),
        pranapadaAligned: btrAlign.pranapadaAligned,
        kundaAligned: btrAlign.kundaAligned,
      });
    }
  }

  const sorted = Array.from(refinedMap.values()).sort((a, b) => b.confidencePct - a.confidencePct);
  const topCandidates: NashtaJatakaCandidate[] = [];
  for (const cand of sorted) {
    if (!topCandidates.some((x) => x.d1Lagna === cand.d1Lagna && x.d9Lagna === cand.d9Lagna)) {
      topCandidates.push(cand);
    }
    if (topCandidates.length >= 3) break;
  }

  return {
    mode: '24h',
    candidatesScanned: coarse.length + refinedMap.size,
    topCandidates,
  };
}
