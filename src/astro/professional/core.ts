/**
 * Professional Multi-Method Astrology System — Shared Calculation Core
 *
 * Reuses existing validated engines without duplicating math:
 * - computeJaimini (Chara Karakas, Arudha Padas, Upapada, Rashi Drishti, Chara Dasha)
 * - computeWesternAstrologyReport (independent tropical natal placements & aspects)
 * - computeWesternHellenisticPro (Annual Profections, Secondary Progressions, Solar Arcs, ZR, Firdaria)
 * - Divisional charts from chart.divisionalCharts
 * - Vimshottari Dasha from chart.vimshottari
 * - Shadbala from chart.shadbala
 * - Ashtakavarga from chart.ashtakavarga
 */

import { SIGNS } from '../constants';
import type {
  BodyPosition,
  ChartData,
  DashaPeriod,
  DivisionalChartId,
  NineGrahaId,
  SevenPlanetId,
} from '../types';
import { computeJaimini, type JaiminiReport } from '../jaimini';
import {
  computeWesternAstrologyReport,
  type WesternAstrologyReport,
} from '../westernAstrology';
import {
  computeWesternHellenisticPro,
  type WesternHellenisticProReport,
} from '../westernHellenisticPro';
import type {
  BilingualText,
  ClassicalSourceRef,
  DerivedHouseNote,
  DivisionalEvidenceRow,
  EvidenceStrengthLabel,
  PlanetaryEvidenceRow,
  TimingWindowEntry,
  VedicDomainAnalysis,
  WesternDomainAnalysis,
} from './types';

export const SIGN_HI: Record<number, string> = {
  0: 'मेष', 1: 'वृषभ', 2: 'मिथुन', 3: 'कर्क',
  4: 'सिंह', 5: 'कन्या', 6: 'तुला', 7: 'वृश्चिक',
  8: 'धनु', 9: 'मकर', 10: 'कुंभ', 11: 'मीन',
};

export const PLANET_HI: Record<string, string> = {
  Sun: 'सूर्य', Moon: 'चंद्र', Mars: 'मंगल', Mercury: 'बुध',
  Jupiter: 'गुरु', Venus: 'शुक्र', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु',
};

const NATURAL_BENEFICS = new Set<string>(['Jupiter', 'Venus', 'Mercury', 'Moon']);
const NATURAL_MALEFICS = new Set<string>(['Saturn', 'Mars', 'Sun', 'Rahu', 'Ketu']);

export const VARGA_LABELS: Record<DivisionalChartId, { en: string; hi: string }> = {
  D1: { en: 'D1 Rashi (Natal Root)', hi: 'D1 राशि (मूल कुंडली)' },
  D2: { en: 'D2 Hora (Wealth)', hi: 'D2 होरा (धन-संपत्ति)' },
  D3: { en: 'D3 Drekkana (Siblings & Courage)', hi: 'D3 द्रेष्काण (भाई-बहन व पराक्रम)' },
  D4: { en: 'D4 Chaturthamsha (Home & Property)', hi: 'D4 चतुर्थांश (गृह व संपत्ति)' },
  D5: { en: 'D5 Panchamsha', hi: 'D5 पंचमांश' },
  D6: { en: 'D6 Shashthamsha', hi: 'D6 षष्ठांश' },
  D7: { en: 'D7 Saptamsha (Children & Progeny)', hi: 'D7 सप्तांश (संतान विचार)' },
  D8: { en: 'D8 Ashtamsha', hi: 'D8 अष्टमांश' },
  D9: { en: 'D9 Navamsha (Marriage & Dharma)', hi: 'D9 नवांश (विवाह व धर्म)' },
  D10: { en: 'D10 Dashamsha (Career & Status)', hi: 'D10 दशमांश (कर्म व प्रतिष्ठा)' },
  D11: { en: 'D11 Rudramsha', hi: 'D11 रुद्रांश' },
  D12: { en: 'D12 Dwadashamsha (Parents & Lineage)', hi: 'D12 द्वादशांश (माता-पिता व कुल)' },
  D16: { en: 'D16 Shodashamsha (Vehicles & Comforts)', hi: 'D16 षोडशांश (वाहन व सुख)' },
  D20: { en: 'D20 Vimshamsha (Spirituality)', hi: 'D20 विंशांश (अध्यात्म)' },
  D24: { en: 'D24 Chaturvimshamsha (Education)', hi: 'D24 चतुर्विंशांश (शिक्षा व ज्ञान)' },
  D27: { en: 'D27 Saptavimshamsha (Vitality)', hi: 'D27 सप्तविंशांश (बल व ऊर्जा)' },
  D30: { en: 'D30 Trimshamsha (Adversities)', hi: 'D30 त्रिंशांश (अरिष्ट व सावधानी)' },
  D40: { en: 'D40 Khavedamsha', hi: 'D40 खवेदांश' },
  D45: { en: 'D45 Akshavedamsha', hi: 'D45 अक्षवेदांश' },
  D60: { en: 'D60 Shashtiamsha (Subtle Past)', hi: 'D60 षष्ट्यंश (सूक्ष्म विश्लेषण)' },
};

const WESTERN_DIGNITY_DOMICILE: Record<string, number[]> = {
  Sun: [4], Moon: [3], Mercury: [2, 5], Venus: [1, 6],
  Mars: [0, 7], Jupiter: [8, 11], Saturn: [9, 10],
};
const WESTERN_DIGNITY_EXALT: Record<string, number> = {
  Sun: 0, Moon: 1, Mercury: 5, Venus: 11, Mars: 9, Jupiter: 3, Saturn: 6,
};
const WESTERN_DIGNITY_DETRIMENT: Record<string, number[]> = {
  Sun: [10], Moon: [9], Mercury: [8, 11], Venus: [0, 7],
  Mars: [1, 6], Jupiter: [2, 5], Saturn: [3, 4],
};
const WESTERN_DIGNITY_FALL: Record<string, number> = {
  Sun: 6, Moon: 7, Mercury: 11, Venus: 5, Mars: 3, Jupiter: 9, Saturn: 0,
};

export interface SharedEngineContext {
  chart: ChartData;
  ascSign: number;
  birthTimeMissing: boolean;
  targetDateIso: string;
  targetMs: number;
  jaimini: JaiminiReport;
  western: WesternAstrologyReport;
  hellenistic: WesternHellenisticProReport;
  planetMap: Map<string, BodyPosition>;
  shadbalaMap: Map<string, number>;
  karakaByPlanet: Map<string, string>;
}

export function isBirthTimeMissing(chart: ChartData): boolean {
  const t = (chart.input?.time || '').trim();
  if (!t) return true;
  if (/unknown|missing|n\/a|\?/i.test(t)) return true;
  return false;
}

export function buildSharedEngineContext(
  chart: ChartData,
  targetDateIso: string = new Date().toISOString().slice(0, 10),
): SharedEngineContext {
  const ascSign = chart.ascendant?.signIndex ?? 0;
  const targetMs = Date.parse(`${targetDateIso}T12:00:00.000Z`) || Date.now();
  const jaimini = computeJaimini(chart);
  const western = computeWesternAstrologyReport(chart);
  const hellenistic = computeWesternHellenisticPro(chart, null, targetDateIso);

  const planetMap = new Map<string, BodyPosition>();
  for (const p of chart.planets) planetMap.set(p.id, p);

  const shadbalaMap = new Map<string, number>();
  for (const row of chart.shadbala || []) {
    if (typeof row.ratio === 'number') shadbalaMap.set(row.planet, row.ratio);
  }

  const karakaByPlanet = new Map<string, string>();
  for (const k of jaimini.karakas || []) {
    karakaByPlanet.set(k.planet, k.role);
  }

  return {
    chart,
    ascSign,
    birthTimeMissing: isBirthTimeMissing(chart),
    targetDateIso,
    targetMs,
    jaimini,
    western,
    hellenistic,
    planetMap,
    shadbalaMap,
    karakaByPlanet,
  };
}

export function wholeSignHouse(ascSign: number, bodySign: number): number {
  return ((bodySign - ascSign + 12) % 12) + 1;
}

export function houseSignIndex(ascSign: number, house: number): number {
  return (ascSign + house - 1) % 12;
}

export function derivedHouseNumber(baseHouse: number, offsetCount: number): number {
  return ((baseHouse - 1) + (offsetCount - 1)) % 12 + 1;
}

function ordinal(n: number): string {
  if (n === 1) return '1st';
  if (n === 2) return '2nd';
  if (n === 3) return '3rd';
  return `${n}th`;
}

export function buildDerivedHouseNote(
  baseHouse: number,
  offsetCount: number,
  labelEn: string,
  labelHi: string,
): DerivedHouseNote {
  const resultingHouse = derivedHouseNumber(baseHouse, offsetCount);
  return {
    labelEn,
    labelHi,
    baseHouse,
    offsetCount,
    resultingHouse,
    formulaStr: `${ordinal(offsetCount)} from H${baseHouse} = ((${baseHouse}-1) + (${offsetCount}-1)) mod 12 + 1 = H${resultingHouse}`,
    caveatEn:
      'Derived-house (Bhavat-Bhavam) reading is an indirect traditional inference from the native’s chart and carries higher uncertainty than direct natal factors.',
    caveatHi:
      'व्युत्पन्न भाव (भावात् भावम्) जातक की कुंडली से अप्रत्यक्ष पारंपरिक अनुमान है; प्रत्यक्ष भावों की तुलना में इसमें अनिश्चितता अधिक रहती है।',
  };
}

export function isCombust(planet: BodyPosition, sun: BodyPosition | undefined): boolean {
  if (!sun || planet.id === 'Sun' || planet.id === 'Rahu' || planet.id === 'Ketu') return false;
  const diff = Math.abs(planet.longitude - sun.longitude);
  const orb = Math.min(diff, 360 - diff);
  const limit = planet.id === 'Moon' ? 12 : planet.id === 'Mars' ? 17 : planet.id === 'Jupiter' ? 11 : planet.id === 'Venus' ? 10 : planet.id === 'Saturn' ? 15 : 14;
  return orb <= limit;
}

export function getAspectsToHouse(ctx: SharedEngineContext, targetHouse: number): {
  benefics: string[];
  malefics: string[];
} {
  const benefics: string[] = [];
  const malefics: string[] = [];
  for (const p of ctx.chart.planets) {
    const pHouse = wholeSignHouse(ctx.ascSign, p.signIndex);
    const diff = ((targetHouse - pHouse + 12) % 12) + 1;
    let hits = diff === 7;
    if (p.id === 'Mars' && (diff === 4 || diff === 8)) hits = true;
    if (p.id === 'Jupiter' && (diff === 5 || diff === 9)) hits = true;
    if (p.id === 'Saturn' && (diff === 3 || diff === 10)) hits = true;
    if ((p.id === 'Rahu' || p.id === 'Ketu') && (diff === 5 || diff === 9)) hits = true;
    if (hits) {
      if (NATURAL_BENEFICS.has(p.id)) benefics.push(p.id);
      else if (NATURAL_MALEFICS.has(p.id)) malefics.push(p.id);
    }
  }
  return { benefics, malefics };
}

export function evaluateHouseState(
  ctx: SharedEngineContext,
  house: number,
  labelEn: string,
  labelHi: string,
): VedicDomainAnalysis['housesEvaluated'][number] {
  const sIdx = houseSignIndex(ctx.ascSign, house);
  const sign = SIGNS[sIdx];
  const lord = sign.lord;
  const lordBody = ctx.planetMap.get(lord);
  const lordHouse = lordBody ? wholeSignHouse(ctx.ascSign, lordBody.signIndex) : 1;
  const lordDignity = lordBody?.dignity || 'Neutral';
  const lordShadbalaRatio = ctx.shadbalaMap.get(lord) ?? null;
  const savBindus = ctx.chart.ashtakavarga?.sarva?.[sIdx] ?? null;
  const occupants = ctx.chart.planets
    .filter((p) => wholeSignHouse(ctx.ascSign, p.signIndex) === house)
    .map((p) => p.id);
  const asp = getAspectsToHouse(ctx, house);

  let score = 0;
  if (/Exalted|Own|Moolatrikona/i.test(lordDignity)) score += 2;
  else if (/Debilitated|Enemy/i.test(lordDignity)) score -= 2;
  if (lordShadbalaRatio !== null) {
    if (lordShadbalaRatio >= 1.15) score += 1;
    else if (lordShadbalaRatio < 0.85) score -= 1;
  }
  if (savBindus !== null) {
    if (savBindus >= 30) score += 1;
    else if (savBindus <= 24) score -= 1;
  }
  if ([6, 8, 12].includes(lordHouse) && ![6, 8, 12].includes(house)) score -= 1;
  if ([1, 4, 5, 7, 9, 10].includes(lordHouse)) score += 1;
  if (asp.benefics.length > asp.malefics.length) score += 1;
  if (asp.malefics.length > asp.benefics.length + 1) score -= 1;

  const strengthTier: 'strong' | 'moderate' | 'mixed' | 'strained' =
    score >= 3 ? 'strong' : score >= 1 ? 'moderate' : score <= -2 ? 'strained' : 'mixed';

  return {
    house,
    labelEn,
    labelHi,
    signEn: sign.name,
    signHi: SIGN_HI[sIdx],
    lord,
    lordHouse,
    lordDignity,
    lordShadbalaRatio: lordShadbalaRatio !== null ? Number(lordShadbalaRatio.toFixed(2)) : null,
    savBindus,
    occupants,
    beneficAspects: asp.benefics,
    maleficAspects: asp.malefics,
    strengthTier,
  };
}

export function buildPlanetaryEvidence(
  ctx: SharedEngineContext,
  bodies: NineGrahaId[],
): PlanetaryEvidenceRow[] {
  const sun = ctx.planetMap.get('Sun');
  const seen = new Set<string>();
  const rows: PlanetaryEvidenceRow[] = [];

  for (const id of bodies) {
    if (seen.has(id)) continue;
    seen.add(id);
    const p = ctx.planetMap.get(id);
    if (!p) continue;
    const h = wholeSignHouse(ctx.ascSign, p.signIndex);
    const sign = SIGNS[p.signIndex];
    rows.push({
      body: id,
      roleEn: ctx.karakaByPlanet.get(id) ? `${id} (${ctx.karakaByPlanet.get(id)})` : id,
      roleHi: ctx.karakaByPlanet.get(id)
        ? `${PLANET_HI[id] || id} (${ctx.karakaByPlanet.get(id)})`
        : PLANET_HI[id] || id,
      system: 'Vedic (Sidereal)',
      sign: sign.name,
      signHi: SIGN_HI[p.signIndex],
      degreeStr: `${p.degreeInSign.toFixed(2)}°`,
      house: h,
      dignity: p.dignity || 'Neutral',
      shadbalaRatio: ctx.shadbalaMap.has(id)
        ? Number((ctx.shadbalaMap.get(id) ?? 0).toFixed(2))
        : null,
      vimshopaka:
        typeof ctx.chart.vimshopakaShodash?.[id] === 'number'
          ? Number(ctx.chart.vimshopakaShodash[id].toFixed(1))
          : null,
      isRetrograde: Boolean(p.isRetrograde),
      isCombust: isCombust(p, sun),
      karakaRole: ctx.karakaByPlanet.get(id) ?? null,
      dispositor: sign.lord,
    });
  }
  return rows;
}

export function buildDivisionalEvidence(
  ctx: SharedEngineContext,
  specs: Array<{ varga: DivisionalChartId; house: number; relevanceEn: string; relevanceHi: string }>,
): DivisionalEvidenceRow[] {
  const out: DivisionalEvidenceRow[] = [];
  for (const spec of specs) {
    const dc = ctx.chart.divisionalCharts?.[spec.varga];
    if (!dc) continue;
    const vAscSign = dc.lagnaSignIndex ?? 0;
    const sIdx = houseSignIndex(vAscSign, spec.house);
    const sign = SIGNS[sIdx];
    const lord = sign.lord;
    const placementsList = dc.placements || [];
    const lordPlacement = placementsList.find((pl) => pl.id === lord);
    const lordHouseInVarga = lordPlacement ? wholeSignHouse(vAscSign, lordPlacement.signIndex) : null;
    const lordDignityInVarga = lordPlacement?.dignity || 'Neutral';
    const occupants = placementsList
      .filter((pl) => pl.id !== 'Asc' && wholeSignHouse(vAscSign, pl.signIndex) === spec.house)
      .map((pl) => pl.id);
    const lbl = VARGA_LABELS[spec.varga];
    out.push({
      varga: spec.varga,
      nameEn: lbl.en,
      nameHi: lbl.hi,
      focusHouse: spec.house,
      houseSignEn: sign.name,
      houseSignHi: SIGN_HI[sIdx],
      houseLord: lord,
      lordHouseInVarga,
      lordDignityInVarga,
      occupants,
      relevanceEn: spec.relevanceEn,
      relevanceHi: spec.relevanceHi,
    });
  }
  return out;
}

function getWesternEssentialDignity(body: string, signIdx: number): string {
  if (WESTERN_DIGNITY_EXALT[body] === signIdx) return 'Exaltation';
  if (WESTERN_DIGNITY_DOMICILE[body]?.includes(signIdx)) return 'Domicile';
  if (WESTERN_DIGNITY_FALL[body] === signIdx) return 'Fall';
  if (WESTERN_DIGNITY_DETRIMENT[body]?.includes(signIdx)) return 'Detriment';
  return 'Peregrine';
}

export function buildWesternDomainAnalysis(
  ctx: SharedEngineContext,
  focusHouses: number[],
  focusBodies: string[],
): WesternDomainAnalysis {
  const sunHouse = ctx.western.sunPlacement?.house ?? 1;
  const isDayChart = sunHouse >= 7 && sunHouse <= 12;
  const bodySet = new Set(focusBodies);

  const focusPlacements = ctx.western.planets
    .filter((p) => bodySet.has(p.id) || focusHouses.includes(p.house))
    .slice(0, 8)
    .map((p) => ({
      body: p.id,
      sign: p.signNameEn,
      signHi: p.signNameHi,
      degreeStr: `${p.degreeInSign.toFixed(1)}°`,
      house: p.house,
      essentialDignity: getWesternEssentialDignity(p.id, p.signIndex),
      isRetrograde: p.isRetrograde,
    }));

  const keyAspects = ctx.western.aspects
    .filter((a) => bodySet.has(a.planet1) || bodySet.has(a.planet2))
    .sort((a, b) => a.orb - b.orb)
    .slice(0, 5)
    .map((a) => ({
      pair: `${a.planet1} ${a.aspect} ${a.planet2}`,
      aspect: a.aspect,
      orbDeg: Number(a.orb.toFixed(2)),
      nature: a.definition.nature,
      interpretationEn: a.interpretationEn,
    }));

  const prof = ctx.hellenistic.profection;
  const profHitsDomain = focusHouses.includes(prof.profectedHouse);
  const activeZrF = ctx.hellenistic.zrFortune.find(
    (z) => ctx.hellenistic.ageYears >= z.startAge && ctx.hellenistic.ageYears < z.endAge,
  );
  const activeZrS = ctx.hellenistic.zrSpirit.find(
    (z) => ctx.hellenistic.ageYears >= z.startAge && ctx.hellenistic.ageYears < z.endAge,
  );

  return {
    houseSystemLabel: 'Tropical Zodiac · Whole Sign Houses (Independent from Vedic Sidereal)',
    sect: isDayChart ? 'Day Chart (Diurnal)' : 'Night Chart (Nocturnal)',
    sectHi: isDayChart ? 'दिन की कुंडली (दिवा)' : 'रात्रि कुंडली (रात्रि)',
    focusPlacements,
    keyAspects,
    profectionSummaryEn: `Age ${prof.age} activates Profected House ${prof.profectedHouse} (${prof.profectedSign}, Lord of Year: ${prof.lordOfYear})${profHitsDomain ? ' — directly activates this domain.' : ' — indirect activation for this domain.'}`,
    profectionSummaryHi: `आयु ${prof.age} में वार्षिक प्रोफेक्शन भाव ${prof.profectedHouse} (${prof.profectedSign}, वर्ष-स्वामी: ${prof.lordOfYear}) सक्रिय है${profHitsDomain ? ' — यह विषय सीधे सक्रिय है।' : '।'}`,
    lotSummaryEn: `Lot of Fortune ZR: ${activeZrF ? `${activeZrF.signName} (${activeZrF.lord}, ages ${activeZrF.startAge}–${activeZrF.endAge})` : 'n/a'} | Lot of Spirit ZR: ${activeZrS ? `${activeZrS.signName} (${activeZrS.lord}, ages ${activeZrS.startAge}–${activeZrS.endAge})` : 'n/a'}.`,
    lotSummaryHi: `भाग्य लॉट ZR: ${activeZrF ? `${activeZrF.signName} (${activeZrF.lord})` : 'उपलब्ध नहीं'} | आत्मा लॉट ZR: ${activeZrS ? `${activeZrS.signName} (${activeZrS.lord})` : 'उपलब्ध नहीं'}।`,
    progressionNoteEn: `Solar Arc shift: ${ctx.hellenistic.solarArcDeg.toFixed(2)}° (tropical). Secondary progressions advance 1 day per year from birth using tropical longitudes without ayanamsa subtraction.`,
    progressionNoteHi: `सोलर आर्क विस्थापन: ${ctx.hellenistic.solarArcDeg.toFixed(2)}° (सायण/ट्रॉपिकल)। सेकेंडरी प्रोग्रेशन वैदिक अयनांश से पूर्णतः स्वतंत्र है।`,
  };
}

function fmtYear(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

export function buildTimingWindows(
  ctx: SharedEngineContext,
  relevantPlanets: NineGrahaId[],
): TimingWindowEntry[] {
  const rel = new Set<string>(relevantPlanets);
  const windows: TimingWindowEntry[] = [];
  const vim = ctx.chart.vimshottari || [];

  let activeMd: DashaPeriod | null = null;
  let activeAd: DashaPeriod | null = null;
  let activePd: DashaPeriod | null = null;

  for (const md of vim) {
    if (ctx.targetMs >= md.startMs && ctx.targetMs < md.endMs) {
      activeMd = md;
      for (const ad of md.children || []) {
        if (ctx.targetMs >= ad.startMs && ctx.targetMs < ad.endMs) {
          activeAd = ad;
          for (const pd of ad.children || []) {
            if (ctx.targetMs >= pd.startMs && ctx.targetMs < pd.endMs) {
              activePd = pd;
              break;
            }
          }
          break;
        }
      }
      break;
    }
  }

  if (activeMd) {
    const mdHit = rel.has(activeMd.lord);
    const adHit = activeAd ? rel.has(activeAd.lord) : false;
    const pdHit = activePd ? rel.has(activePd.lord) : false;
    const pathEn = [activeMd.lord, activeAd?.lord, activePd?.lord].filter(Boolean).join(' → ');
    const pathHi = [
      PLANET_HI[activeMd.lord] || activeMd.lord,
      activeAd ? PLANET_HI[activeAd.lord] || activeAd.lord : '',
      activePd ? PLANET_HI[activePd.lord] || activePd.lord : '',
    ].filter(Boolean).join(' → ');
    windows.push({
      system: 'Vimshottari',
      labelEn: `Active Dasha: ${pathEn}`,
      labelHi: `सक्रिय दशा: ${pathHi}`,
      periodStr: activePd
        ? `${fmtYear(activePd.startMs)} to ${fmtYear(activePd.endMs)}`
        : `${fmtYear(activeMd.startMs)} to ${fmtYear(activeMd.endMs)}`,
      status: 'active_now',
      detailEn:
        mdHit || adHit || pdHit
          ? `Direct activation: ${[mdHit ? `MD ${activeMd.lord}` : '', adHit && activeAd ? `AD ${activeAd.lord}` : '', pdHit && activePd ? `PD ${activePd.lord}` : ''].filter(Boolean).join(', ')} links to this domain.`
          : `Current Vimshottari period does not directly involve this domain's primary lords (${relevantPlanets.slice(0, 4).join(', ')}).`,
      detailHi:
        mdHit || adHit || pdHit
          ? 'सक्रिय दशा के स्वामी सीधे इस जीवन विषय से जुड़े हैं।'
          : 'वर्तमान दशा के स्वामी सीधे इस विषय के मुख्य कारकों से नहीं जुड़े हैं।',
    });
  }

  // Upcoming matching Antardasha windows
  const upcomingMatches: DashaPeriod[] = [];
  for (const md of vim) {
    for (const ad of md.children || []) {
      if (ad.startMs > ctx.targetMs && (rel.has(ad.lord) || rel.has(md.lord))) {
        upcomingMatches.push(ad);
        if (upcomingMatches.length >= 2) break;
      }
    }
    if (upcomingMatches.length >= 2) break;
  }
  for (const ad of upcomingMatches) {
    windows.push({
      system: 'Vimshottari',
      labelEn: `Upcoming Antardasha: ${ad.lord}`,
      labelHi: `आगामी अंतर्दशा: ${PLANET_HI[ad.lord] || ad.lord}`,
      periodStr: `${fmtYear(ad.startMs)} to ${fmtYear(ad.endMs)}`,
      status: 'upcoming',
      detailEn: `Antardasha lord ${ad.lord} relates to this domain's houses or karakas.`,
      detailHi: `अंतर्दशा स्वामी ${PLANET_HI[ad.lord] || ad.lord} इस विषय के भाव/कारक से संबद्ध है।`,
    });
  }

  // Jaimini Chara Dasha active sign
  const activeChara = (ctx.jaimini.charaDasha || []).find(
    (c) => ctx.targetMs >= c.startMs && ctx.targetMs < c.endMs,
  );
  if (activeChara) {
    windows.push({
      system: 'Chara Dasha',
      labelEn: `Jaimini Chara Dasha: ${SIGNS[activeChara.signIndex]?.name || activeChara.signName}`,
      labelHi: `जैमिनी चर दशा: ${SIGN_HI[activeChara.signIndex] || activeChara.signName}`,
      periodStr: `${fmtYear(activeChara.startMs)} to ${fmtYear(activeChara.endMs)}`,
      status: 'active_now',
      detailEn: `Active sign duration: ${activeChara.years} years (Jaimini Rashi Dasha).`,
      detailHi: `सक्रिय राशि दशा अवधि: ${activeChara.years} वर्ष।`,
    });
  }

  // Hellenistic Annual Profection
  const prof = ctx.hellenistic.profection;
  windows.push({
    system: 'Annual Profection',
    labelEn: `Profected H${prof.profectedHouse} (${prof.profectedSign})`,
    labelHi: `वार्षिक प्रोफेक्शन भाव ${prof.profectedHouse} (${prof.profectedSign})`,
    periodStr: `Age ${prof.age}`,
    status: 'active_now',
    detailEn: `Lord of the Year: ${prof.lordOfYear} (Hellenistic annual timing, tropical).`,
    detailHi: `वर्ष-स्वामी: ${prof.lordOfYear} (हेलेनिस्टिक वार्षिक समय प्रणाली)।`,
  });

  // Active Firdaria
  const activeFird = (ctx.hellenistic.firdaria || []).find(
    (f) => ctx.hellenistic.ageYears >= f.startAge && ctx.hellenistic.ageYears < f.endAge,
  );
  if (activeFird) {
    windows.push({
      system: 'Firdaria',
      labelEn: `Firdaria: ${activeFird.lord}`,
      labelHi: `फिरदरिया: ${activeFird.lord}`,
      periodStr: `Ages ${activeFird.startAge}–${activeFird.endAge}`,
      status: 'active_now',
      detailEn: `Persian/Hellenistic planetary time-lord period active for age ${prof.age}.`,
      detailHi: `आयु ${prof.age} के लिए सक्रिय फिरदरिया काल।`,
    });
  }

  return windows;
}

export function classifyEvidenceStrength(
  supportingCount: number,
  contradictoryCount: number,
  birthTimeMissing: boolean,
): { label: EvidenceStrengthLabel; reason: BilingualText } {
  if (birthTimeMissing) {
    return {
      label: 'Insufficient Evidence',
      reason: {
        en: 'Birth time is missing or marked unknown; ascendant, house cusps, divisional charts, and derived houses cannot be reliably established.',
        hi: 'जन्म समय उपलब्ध या स्पष्ट नहीं है; लग्न, भाव, वर्ग कुंडली और व्युत्पन्न भावों की पुष्टि संभव नहीं है।',
      },
    };
  }
  if (supportingCount >= 2 && contradictoryCount >= 2) {
    return {
      label: 'Conflicting Indicators',
      reason: {
        en: `${supportingCount} supportive vs. ${contradictoryCount} challenging traditional indicators show mixed signals rather than a single one-sided verdict.`,
        hi: `${supportingCount} सहायक और ${contradictoryCount} चुनौतीपूर्ण पारंपरिक संकेतों के कारण मिश्रित फल दृष्टिगोचर होते हैं।`,
      },
    };
  }
  if (supportingCount >= 3 && contradictoryCount <= 1) {
    return {
      label: 'Strong Traditional Indicators',
      reason: {
        en: `${supportingCount} converging traditional indicators outweigh ${contradictoryCount} caution factor(s). Note: qualitative traditional strength, not empirical probability.`,
        hi: `${supportingCount} सुसंगत पारंपरिक संकेत ${contradictoryCount} सावधानी कारकों से अधिक प्रबल हैं। यह पारंपरिक संकेतक है, वैज्ञानिक संभावना नहीं।`,
      },
    };
  }
  if (supportingCount >= 2) {
    return {
      label: 'Moderate Traditional Indicators',
      reason: {
        en: `${supportingCount} supporting traditional indicators observed alongside ${contradictoryCount} moderating factor(s).`,
        hi: `${supportingCount} सहायक पारंपरिक संकेतों के साथ ${contradictoryCount} संतुलनकारी कारक उपस्थित हैं।`,
      },
    };
  }
  return {
    label: 'Limited Traditional Indicators',
    reason: {
      en: `Only ${supportingCount} direct supporting indicator(s) met; interpretations remain cautious and conditional on timing and real-world context.`,
      hi: `केवल ${supportingCount} प्रत्यक्ष सहायक संकेत प्राप्त हुए; व्याख्या सावधानीपूर्वक व समय-सापेक्ष रूप से पढ़ें।`,
    },
  };
}

export function countSourceVerification(refs: ClassicalSourceRef[]) {
  return {
    sourceVerified: refs.filter((r) => r.status === 'source_verified').length,
    pendingVerification: refs.filter((r) => r.status === 'source_verification_pending').length,
    derivedHeuristic: refs.filter((r) => r.status === 'derived_heuristic').length,
    unavailable: refs.filter((r) => r.status === 'unavailable').length,
  };
}

export function defaultLimitations(birthTimeMissing: boolean, extra: BilingualText[] = []): BilingualText[] {
  const base: BilingualText[] = [
    {
      en: 'Traditional astrological interpretations are qualitative indicators, not scientifically validated probabilities or guaranteed life outcomes.',
      hi: 'पारंपरिक ज्योतिषीय व्याख्याएँ गुणात्मक संकेतक हैं, वैज्ञानिक रूप से सिद्ध संभावनाएँ या निश्चित गारंटी नहीं।',
    },
  ];
  if (birthTimeMissing) {
    base.unshift({
      en: 'Birth time is missing or uncertain: house-based, divisional-chart (Varga), and derived-house findings are marked low-confidence / insufficient.',
      hi: 'जन्म समय अस्पष्ट या अनुपलब्ध है: भाव, वर्ग कुंडली व व्युत्पन्न भाव आधारित निष्कर्ष अपर्याप्त प्रमाण श्रेणी में हैं।',
    });
  }
  return [...base, ...extra];
}

export function mkVerifiedRef(
  id: string,
  text: string,
  author: string,
  tradition: ClassicalSourceRef['tradition'],
  chapter: string,
  interpretation: string,
  formula: string,
  requiredInputs: string[],
  notes?: string,
): ClassicalSourceRef {
  return {
    id,
    text,
    author,
    tradition,
    chapter,
    interpretation,
    formula,
    requiredInputs,
    status: 'source_verified',
    lifecycle: 'source_verified',
    notes: notes ?? 'Chapter mapping verified against R. Santhanam translation of BPHS (Ranjan Publications); individual software-derived composite weights remain traditional heuristics.',
  };
}

export function mkPendingRef(
  id: string,
  text: string,
  tradition: ClassicalSourceRef['tradition'],
  interpretation: string,
  formula: string,
  requiredInputs: string[],
  notes?: string,
): ClassicalSourceRef {
  return {
    id,
    text,
    tradition,
    interpretation,
    formula,
    requiredInputs,
    status: 'source_verification_pending',
    lifecycle: 'evaluated',
    notes: notes ?? 'Chapter/verse citation intentionally omitted until verified against primary edition.',
  };
}
