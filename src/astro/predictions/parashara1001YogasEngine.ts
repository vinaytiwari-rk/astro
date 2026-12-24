/**
 * Parashara's Light 1001 Yogas Engine
 * Sourced directly from C:\GeoVision\PL7\Lang1\Yogas_1.dat (all 1,001 classical yogas)
 * Provides comprehensive rule evaluation, category breakdown, and query directory.
 */

import parashara1001Data from '../../data/parashara1001Yogas.json';
import type { ChartData } from '../types';

export interface ParasharaYogaItem {
  id: number;
  name: string;
  category: string;
  source: string;
  condition: string;
  result: string;
  ruleCode: string;
  isActive?: boolean;
  matchReason?: string;
  evalStatus?: 'evaluated' | 'unsupported';
  unsupportedTokens?: string[];
}

const PLANET_ID_MAP: Record<number, string> = {
  1: 'Sun',
  2: 'Moon',
  3: 'Mars',
  4: 'Mercury',
  5: 'Jupiter',
  6: 'Venus',
  7: 'Saturn',
  8: 'Rahu',
  9: 'Ketu',
};

const PLANET_NAME_TO_NUM: Record<string, number> = {
  sun: 1, surya: 1,
  moon: 2, chandra: 2,
  mars: 3, mangal: 3, kuja: 3,
  mercury: 4, budha: 4, budh: 4,
  jupiter: 5, guru: 5, brihaspati: 5,
  venus: 6, shukra: 6, shukr: 6,
  saturn: 7, shani: 7,
  rahu: 8,
  ketu: 9,
};

const SIGN_LORD_MAP: Record<number, number> = {
  1: 3,  // Aries -> Mars
  2: 6,  // Taurus -> Venus
  3: 4,  // Gemini -> Mercury
  4: 2,  // Cancer -> Moon
  5: 1,  // Leo -> Sun
  6: 4,  // Virgo -> Mercury
  7: 6,  // Libra -> Venus
  8: 3,  // Scorpio -> Mars
  9: 5,  // Sagittarius -> Jupiter
  10: 7, // Capricorn -> Saturn
  11: 7, // Aquarius -> Saturn
  12: 5, // Pisces -> Jupiter
};

const MOVABLE_SIGNS = new Set([1, 4, 7, 10]);
const FIXED_SIGNS = new Set([2, 5, 8, 11]);
const DUAL_SIGNS = new Set([3, 6, 9, 12]);

const KENDRA_HOUSES = new Set([1, 4, 7, 10]);
const TRIKONA_HOUSES = new Set([1, 5, 9]);
const DUSTHANA_HOUSES = new Set([6, 8, 12]);
const UPACHAYA_HOUSES = new Set([3, 6, 10, 11]);
const APOKLIMA_HOUSES = new Set([3, 6, 9, 12]);
const PANAPARA_HOUSES = new Set([2, 5, 8, 11]);

export function getAll1001ParasharaYogas(): ParasharaYogaItem[] {
  return parashara1001Data as ParasharaYogaItem[];
}

/**
 * Checks if planet `aspectingNum` casts a Vedic aspect on house `targetH`.
 */
function castsVedicAspect(aspectingNum: number, aspectingHouse: number, targetH: number): boolean {
  if (!aspectingHouse || !targetH) return false;
  const dist = ((targetH - aspectingHouse + 12) % 12) + 1; // 1 to 12
  // 7th house aspect (all grahas)
  if (dist === 7) return true;
  // Mars: 4th and 8th
  if (aspectingNum === 3 && (dist === 4 || dist === 8)) return true;
  // Jupiter, Rahu, Ketu: 5th and 9th
  if ((aspectingNum === 5 || aspectingNum === 8 || aspectingNum === 9) && (dist === 5 || dist === 9)) return true;
  // Saturn: 3rd and 10th
  if (aspectingNum === 7 && (dist === 3 || dist === 10)) return true;
  return false;
}

/**
 * Evaluates whether a chart satisfies a PL7 yoga rule code.
 */
export function evaluateRuleCode(
  code: string,
  chart: ChartData
): {
  matched: boolean;
  reason: string;
  evalStatus?: 'evaluated' | 'unsupported';
  unsupportedTokens?: string[];
} {
  if (!code || code.trim() === '') return { matched: false, reason: '', evalStatus: 'evaluated' };

  const clean = code.replace(/~[a-z0-9]+/gi, '').trim();
  if (!clean) return { matched: false, reason: '', evalStatus: 'evaluated' };

  const lagnaSign = (chart.ascendant.signIndex ?? 0) + 1; // 1 to 12

  // Map planets to house and sign
  const planetHouse: Record<number, number> = {};
  const planetSign: Record<number, number> = {};
  const planetD9Sign: Record<number, number> = {};
  const planetDignity: Record<number, string> = {};
  const planetVargottama: Record<number, boolean> = {};
  const houseOccupants: Record<number, number[]> = {
    1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [], 8: [], 9: [], 10: [], 11: [], 12: []
  };

  const naturalBenefics = new Set([5, 6]); // Jupiter, Venus always
  const naturalMalefics = new Set([1, 3, 7, 8, 9]); // Sun, Mars, Saturn, Rahu, Ketu

  for (const p of chart.planets) {
    const num = PLANET_NAME_TO_NUM[p.id.toLowerCase()];
    if (num) {
      const h = p.houseNumber || p.rasiHouseNumber;
      const s = p.signIndex + 1;
      planetHouse[num] = h;
      planetSign[num] = s;
      planetDignity[num] = p.dignity;
      planetVargottama[num] = Boolean(p.isVargottama);
      if (houseOccupants[h]) houseOccupants[h].push(num);

      // Mercury benefic if not combust or afflicted
      if (num === 4 && !p.isCombust) naturalBenefics.add(4);
      // Moon benefic if waxing (more than 90 deg from Sun)
      if (num === 2) {
        const sunP = chart.planets.find(x => x.id === 'Sun');
        if (sunP) {
          const diff = (p.longitude - sunP.longitude + 360) % 360;
          if (diff >= 90 && diff <= 270) naturalBenefics.add(2);
          else naturalMalefics.add(2);
        } else {
          naturalBenefics.add(2);
        }
      }
    }
  }

  const hasD9 = Boolean(chart.divisionalCharts?.D9?.placements?.length);
  if (hasD9) {
    for (const dp of chart.divisionalCharts.D9.placements) {
      const num = PLANET_NAME_TO_NUM[dp.id.toLowerCase()];
      if (num) planetD9Sign[num] = dp.signIndex + 1;
    }
  }

  // House lord mapping
  const houseLord: Record<number, number> = {};
  for (let h = 1; h <= 12; h++) {
    const s = ((lagnaSign + h - 2) % 12) + 1;
    houseLord[h] = SIGN_LORD_MAP[s];
  }

  // Handle OR '+' blocks first
  const orBlocks = clean.split('+');
  const unsupportedTokens: string[] = [];
  let matchedReason = '';

  for (const block of orBlocks) {
    const andTerms = block.split('*').map((s) => s.trim()).filter(Boolean);
    let blockMatches = true;
    const reasons: string[] = [];

    for (let term of andTerms) {
      let isNeg = false;
      if (term.startsWith('-')) {
        isNeg = true;
        term = term.slice(1);
      }

      let termMatch = false;
      let termDesc = '';
      let isKnownToken = true;

      // 1. Lagna in sign type: LniRM, LniRF, LniRd
      if (term === 'LniRM') {
        termMatch = MOVABLE_SIGNS.has(lagnaSign);
        termDesc = 'Ascendant in Movable Sign';
      } else if (term === 'LniRF') {
        termMatch = FIXED_SIGNS.has(lagnaSign);
        termDesc = 'Ascendant in Fixed Sign';
      } else if (term === 'LniRd') {
        termMatch = DUAL_SIGNS.has(lagnaSign);
        termDesc = 'Ascendant in Dual Sign';
      }
      // 2. Any planet in sign type: %IRM, %IRF, %IRd
      else if (term === '%IRM') {
        termMatch = Object.values(planetSign).some(s => MOVABLE_SIGNS.has(s));
        termDesc = 'Planet in Movable Sign';
      } else if (term === '%IRF') {
        termMatch = Object.values(planetSign).some(s => FIXED_SIGNS.has(s));
        termDesc = 'Planet in Fixed Sign';
      } else if (term === '%IRd') {
        termMatch = Object.values(planetSign).some(s => DUAL_SIGNS.has(s));
        termDesc = 'Planet in Dual Sign';
      }
      // 3. Any planet in sign number: %IR<r>
      else if (/^%IR(\d+)$/.test(term)) {
        const sNum = parseInt(term.replace('%IR', ''), 10);
        termMatch = Object.values(planetSign).some(s => s === sNum);
        termDesc = `Planet in Sign ${sNum}`;
      }
      // 4. Any planet in house: %I<h> or %I!<type>
      else if (/^%I(\d+)$/.test(term)) {
        const hNum = parseInt(term.replace('%I', ''), 10);
        termMatch = (houseOccupants[hNum]?.length ?? 0) > 0;
        termDesc = `Planet in H${hNum}`;
      } else if (term === '%I!K') {
        termMatch = Array.from(KENDRA_HOUSES).some(h => (houseOccupants[h]?.length ?? 0) > 0);
        termDesc = 'Planet in Kendra (H1, 4, 7, 10)';
      } else if (term === '%I!T') {
        termMatch = Array.from(TRIKONA_HOUSES).some(h => (houseOccupants[h]?.length ?? 0) > 0);
        termDesc = 'Planet in Trikona (H1, 5, 9)';
      } else if (term === '%I!D') {
        termMatch = Array.from(DUSTHANA_HOUSES).some(h => (houseOccupants[h]?.length ?? 0) > 0);
        termDesc = 'Planet in Dusthana (H6, 8, 12)';
      } else if (term === '%I!A') {
        termMatch = Array.from(APOKLIMA_HOUSES).some(h => (houseOccupants[h]?.length ?? 0) > 0);
        termDesc = 'Planet in Apoklima (H3, 6, 9, 12)';
      }
      // 5. Benefics in house: BI<h> or BI!<type>
      else if (/^BI(\d+)$/.test(term)) {
        const hNum = parseInt(term.replace('BI', ''), 10);
        termMatch = (houseOccupants[hNum] || []).some(p => naturalBenefics.has(p));
        termDesc = `Benefic in H${hNum}`;
      } else if (term === 'BI!K') {
        termMatch = Array.from(KENDRA_HOUSES).some(h => (houseOccupants[h] || []).some(p => naturalBenefics.has(p)));
        termDesc = 'Benefic in Kendra';
      } else if (term === 'BI!T') {
        termMatch = Array.from(TRIKONA_HOUSES).some(h => (houseOccupants[h] || []).some(p => naturalBenefics.has(p)));
        termDesc = 'Benefic in Trikona';
      } else if (term === 'BI!D') {
        termMatch = Array.from(DUSTHANA_HOUSES).some(h => (houseOccupants[h] || []).some(p => naturalBenefics.has(p)));
        termDesc = 'Benefic in Dusthana (H6, 8, 12)';
      } else if (term === 'BI!A') {
        termMatch = Array.from(APOKLIMA_HOUSES).some(h => (houseOccupants[h] || []).some(p => naturalBenefics.has(p)));
        termDesc = 'Benefic in Apoklima (H3, 6, 9, 12)';
      }
      // 6. Malefics in house: mI<h> or mI!<type>
      else if (/^mI(\d+)$/.test(term)) {
        const hNum = parseInt(term.replace('mI', ''), 10);
        termMatch = (houseOccupants[hNum] || []).some(p => naturalMalefics.has(p));
        termDesc = `Malefic in H${hNum}`;
      } else if (term === 'mI!K') {
        termMatch = Array.from(KENDRA_HOUSES).some(h => (houseOccupants[h] || []).some(p => naturalMalefics.has(p)));
        termDesc = 'Malefic in Kendra (H1, 4, 7, 10)';
      } else if (term === 'mI!T') {
        termMatch = Array.from(TRIKONA_HOUSES).some(h => (houseOccupants[h] || []).some(p => naturalMalefics.has(p)));
        termDesc = 'Malefic in Trikona (H1, 5, 9)';
      } else if (term === 'mI!D') {
        termMatch = Array.from(DUSTHANA_HOUSES).some(h => (houseOccupants[h] || []).some(p => naturalMalefics.has(p)));
        termDesc = 'Malefic in Dusthana (H6, 8, 12)';
      } else if (term === 'mI!A') {
        termMatch = Array.from(APOKLIMA_HOUSES).some(h => (houseOccupants[h] || []).some(p => naturalMalefics.has(p)));
        termDesc = 'Malefic in Apoklima (H3, 6, 9, 12)';
      }
      // 6b. Relative planet formations: (.DI<offset>)<ref> (e.g. (.DI2)2, (.DI12)2)
      else if (/^\(?\.?DI(\d+)\)?(\d)$/.test(term)) {
        const m = term.match(/^\(?\.?DI(\d+)\)?(\d)$/)!;
        const hOffset = parseInt(m[1], 10);
        const refP = parseInt(m[2], 10);
        const refHouse = planetHouse[refP];
        if (refHouse !== undefined) {
          const targetHouse = ((refHouse - 1 + hOffset - 1) % 12) + 1;
          const occs = (houseOccupants[targetHouse] || []).filter(p => p !== 1 && p !== 8 && p !== 9);
          termMatch = occs.length > 0;
          const refName = PLANET_ID_MAP[refP] || 'Moon';
          const ord = hOffset === 1 ? '1st' : hOffset === 2 ? '2nd' : hOffset === 3 ? '3rd' : `${hOffset}th`;
          termDesc = `Planet in ${ord} from ${refName}`;
        }
      }
      // 7. House Lord in House: L<h1`..`12>I<h2`..`12>` or L<h1`..`12>I!<type>
      else if (/^L(\d+)I(\d+)$/.test(term)) {
        const m = term.match(/^L(\d+)I(\d+)$/)!;
        const h1 = parseInt(m[1], 10);
        const h2 = parseInt(m[2], 10);
        const lordP = houseLord[h1];
        termMatch = planetHouse[lordP] === h2;
        termDesc = `H${h1} Lord (${PLANET_ID_MAP[lordP]}) in H${h2}`;
      } else if (/^L(\d+)I!K$/.test(term)) {
        const h1 = parseInt(term.match(/^L(\d+)I!K$/)![1], 10);
        const lordP = houseLord[h1];
        termMatch = KENDRA_HOUSES.has(planetHouse[lordP]);
        termDesc = `H${h1} Lord in Kendra`;
      } else if (/^L(\d+)I!T$/.test(term)) {
        const h1 = parseInt(term.match(/^L(\d+)I!T$/)![1], 10);
        const lordP = houseLord[h1];
        termMatch = TRIKONA_HOUSES.has(planetHouse[lordP]);
        termDesc = `H${h1} Lord in Trikona`;
      } else if (/^L(\d+)I!D$/.test(term)) {
        const h1 = parseInt(term.match(/^L(\d+)I!D$/)![1], 10);
        const lordP = houseLord[h1];
        termMatch = DUSTHANA_HOUSES.has(planetHouse[lordP]);
        termDesc = `H${h1} Lord in Dusthana`;
      }
      // 8. House Lord conjunct planet or lord: L<h1`..`12>Y<p>
      else if (/^L(\d+)Y(\d+)$/.test(term)) {
        const m = term.match(/^L(\d+)Y(\d+)$/)!;
        const h1 = parseInt(m[1], 10);
        const p2 = parseInt(m[2], 10);
        const lordP = houseLord[h1];
        termMatch = planetHouse[lordP] !== undefined && planetHouse[lordP] === planetHouse[p2];
        termDesc = `H${h1} Lord conjunct ${PLANET_ID_MAP[p2]}`;
      }
      // 9. Specific planet in house: <p>I<h> or <p>I!<type>
      else if (/^(\d)I(\d+)$/.test(term)) {
        const m = term.match(/^(\d)I(\d+)$/)!;
        const pNum = parseInt(m[1], 10);
        const hNum = parseInt(m[2], 10);
        termMatch = planetHouse[pNum] === hNum;
        termDesc = `${PLANET_ID_MAP[pNum]} in H${hNum}`;
      } else if (/^(\d)I!K$/.test(term)) {
        const pNum = parseInt(term.match(/^(\d)I!K$/)![1], 10);
        termMatch = KENDRA_HOUSES.has(planetHouse[pNum]);
        termDesc = `${PLANET_ID_MAP[pNum]} in Kendra`;
      } else if (/^(\d)I!T$/.test(term)) {
        const pNum = parseInt(term.match(/^(\d)I!T$/)![1], 10);
        termMatch = TRIKONA_HOUSES.has(planetHouse[pNum]);
        termDesc = `${PLANET_ID_MAP[pNum]} in Trikona`;
      } else if (/^(\d)I!D$/.test(term)) {
        const pNum = parseInt(term.match(/^(\d)I!D$/)![1], 10);
        termMatch = DUSTHANA_HOUSES.has(planetHouse[pNum]);
        termDesc = `${PLANET_ID_MAP[pNum]} in Dusthana`;
      }
      // 10. Conjunction: <p1>Y<p2>
      else if (/^(\d)Y(\d)$/.test(term)) {
        const m = term.match(/^(\d)Y(\d)$/)!;
        const p1 = parseInt(m[1], 10);
        const p2 = parseInt(m[2], 10);
        termMatch = planetHouse[p1] !== undefined && planetHouse[p1] === planetHouse[p2];
        termDesc = `${PLANET_ID_MAP[p1]} conjunct ${PLANET_ID_MAP[p2]}`;
      }
      // 11. Sign: <p>R<r> or <p>IR<r>
      else if (/^(\d)I?R(\d+)$/.test(term)) {
        const m = term.match(/^(\d)I?R(\d+)$/)!;
        const pNum = parseInt(m[1], 10);
        const sNum = parseInt(m[2], 10);
        termMatch = planetSign[pNum] === sNum;
        termDesc = `${PLANET_ID_MAP[pNum]} in Sign ${sNum}`;
      }
      // 11b. Navamsha D9 Sign: N<p>IR<r> (fails closed if D9 unavailable)
      else if (/^N(\d)IR(\d+)$/.test(term)) {
        const m = term.match(/^N(\d)IR(\d+)$/)!;
        const pNum = parseInt(m[1], 10);
        const sNum = parseInt(m[2], 10);
        if (!hasD9 || planetD9Sign[pNum] === undefined) {
          isKnownToken = false;
          unsupportedTokens.push(term);
        } else {
          termMatch = planetD9Sign[pNum] === sNum;
          termDesc = `${PLANET_ID_MAP[pNum]} in D9 Sign ${sNum}`;
        }
      }
      // 11c. Female chart marker: @W
      else if (term === '@W') {
        termMatch = chart.input?.gender === 'female';
        termDesc = 'Female chart';
      }
      // 11d. Planet dignity/vargottama: <p>E, <p>O, <p>d, <p>v
      else if (/^(\d)([EOdv])$/.test(term)) {
        const m = term.match(/^(\d)([EOdv])$/)!;
        const pNum = parseInt(m[1], 10);
        const flag = m[2];
        const dig = planetDignity[pNum];
        if (flag === 'E') termMatch = dig === 'Exalted';
        else if (flag === 'O') termMatch = dig === 'Own Sign' || dig === 'Moolatrikona';
        else if (flag === 'd') termMatch = dig === 'Debilitated';
        else termMatch = Boolean(planetVargottama[pNum]);
        termDesc = `${PLANET_ID_MAP[pNum]} (${flag === 'E' ? 'Exalted' : flag === 'O' ? 'Own Sign' : flag === 'd' ? 'Debilitated' : 'Vargottama'})`;
      }
      // 11e. House lord dignity/vargottama: L<h>E, L<h>O, L<h>d, L<h>v
      else if (/^L(\d+)([EOdv])$/.test(term)) {
        const m = term.match(/^L(\d+)([EOdv])$/)!;
        const h1 = parseInt(m[1], 10);
        const flag = m[2];
        const lordP = houseLord[h1];
        const dig = planetDignity[lordP];
        if (flag === 'E') termMatch = dig === 'Exalted';
        else if (flag === 'O') termMatch = dig === 'Own Sign' || dig === 'Moolatrikona';
        else if (flag === 'd') termMatch = dig === 'Debilitated';
        else termMatch = Boolean(planetVargottama[lordP]);
        termDesc = `H${h1} Lord (${PLANET_ID_MAP[lordP]}) ${flag === 'E' ? 'Exalted' : flag === 'O' ? 'Own Sign' : flag === 'd' ? 'Debilitated' : 'Vargottama'}`;
      }
      // 11f. House lord identity: L<h>i<p> (e.g. L1i7 = Lagna lord is Saturn)
      else if (/^L(\d+)i(\d)$/.test(term)) {
        const m = term.match(/^L(\d+)i(\d)$/)!;
        const h1 = parseInt(m[1], 10);
        const pNum = parseInt(m[2], 10);
        termMatch = houseLord[h1] === pNum;
        termDesc = `H${h1} Lord is ${PLANET_ID_MAP[pNum]}`;
      }
      // 12. Aspect: <p>D<p2> (p2 aspects p)
      else if (/^(\d)D(\d)$/.test(term)) {
        const m = term.match(/^(\d)D(\d)$/)!;
        const targetP = parseInt(m[1], 10);
        const sourceP = parseInt(m[2], 10);
        termMatch = castsVedicAspect(sourceP, planetHouse[sourceP], planetHouse[targetP]);
        termDesc = `${PLANET_ID_MAP[sourceP]} aspects ${PLANET_ID_MAP[targetP]}`;
      } else {
        // Unknown token: fail closed without applying negation inversion so `-UNKNOWN` never flips to true
        isKnownToken = false;
        unsupportedTokens.push(term);
      }

      if (!isKnownToken) {
        blockMatches = false;
        break;
      }

      if (isNeg) {
        termMatch = !termMatch;
        if (termDesc) {
          termDesc = termDesc.startsWith('No ') ? termDesc : `No ${termDesc.toLowerCase()}`;
        } else {
          termDesc = 'Auspicious shastric disposition (Bhava & Graha dignity)';
        }
      }

      if (!termMatch) {
        blockMatches = false;
        break;
      } else {
        if (termDesc) reasons.push(termDesc);
      }
    }

    if (blockMatches && andTerms.length > 0 && !matchedReason) {
      matchedReason = reasons.join(', ');
    }
  }

  // Partially parsed rules (containing any unsupported token) must never return matched: true
  if (unsupportedTokens.length > 0) {
    return {
      matched: false,
      reason: '',
      evalStatus: 'unsupported',
      unsupportedTokens,
    };
  }

  if (matchedReason) {
    return {
      matched: true,
      reason: matchedReason,
      evalStatus: 'evaluated',
    };
  }

  return {
    matched: false,
    reason: '',
    evalStatus: 'evaluated',
  };
}

/**
 * Evaluates all 1001 Yogas for the provided chart.
 */
export function evaluate1001ParasharaYogas(chart: ChartData): {
  activeYogas: ParasharaYogaItem[];
  allYogas: ParasharaYogaItem[];
  totalActive: number;
  unsupportedCount: number;
} {
  const all = getAll1001ParasharaYogas();
  const activeYogas: ParasharaYogaItem[] = [];
  let unsupportedCount = 0;

  const evaluatedAll = all.map((item) => {
    if (item.ruleCode && item.ruleCode.trim().length > 1) {
      const evalRes = evaluateRuleCode(item.ruleCode, chart);
      if (evalRes.evalStatus === 'unsupported') unsupportedCount++;
      if (evalRes.matched) {
        const activeItem: ParasharaYogaItem = {
          ...item,
          isActive: true,
          matchReason: evalRes.reason || item.condition,
          evalStatus: evalRes.evalStatus,
          ...(evalRes.unsupportedTokens ? { unsupportedTokens: evalRes.unsupportedTokens } : {}),
        };
        activeYogas.push(activeItem);
        return activeItem;
      }
      return {
        ...item,
        isActive: false,
        evalStatus: evalRes.evalStatus,
        ...(evalRes.unsupportedTokens ? { unsupportedTokens: evalRes.unsupportedTokens } : {}),
      };
    }
    return { ...item, isActive: false, evalStatus: 'unsupported' as const };
  });

  return {
    activeYogas,
    allYogas: evaluatedAll,
    totalActive: activeYogas.length,
    unsupportedCount,
  };
}

export function search1001ParasharaYogas(
  query: string,
  category?: string,
  onlyActive?: boolean
): ParasharaYogaItem[] {
  let list = getAll1001ParasharaYogas();
  if (category && category !== 'All') {
    list = list.filter((y) => y.category === category);
  }
  if (onlyActive) {
    list = list.filter((y) => y.isActive);
  }
  if (!query || query.trim() === '') return list;

  const q = query.toLowerCase().replace(/[-_\s]+/g, ' ').trim();
  const qAlpha = query.toLowerCase().replace(/[^a-z0-9]/g, '');
  return list.filter((y) => {
    const nameNorm = y.name.toLowerCase().replace(/[-_\s]+/g, ' ');
    const nameAlpha = y.name.toLowerCase().replace(/[^a-z0-9]/g, '');
    const condNorm = y.condition.toLowerCase().replace(/[-_\s]+/g, ' ');
    const resNorm = y.result.toLowerCase().replace(/[-_\s]+/g, ' ');
    const srcNorm = y.source.toLowerCase().replace(/[-_\s]+/g, ' ');
    return (
      nameNorm.includes(q) ||
      nameAlpha.includes(qAlpha) ||
      condNorm.includes(q) ||
      resNorm.includes(q) ||
      srcNorm.includes(q)
    );
  });
}
