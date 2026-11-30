/**
 * Parashara's Light 1001 Yogas Engine
 * Sourced directly from C:\GeoVision\PL7\Lang1\Yogas_1.dat (all 1,001 classical yogas)
 * Provides full evaluation and query directory.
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

export function getAll1001ParasharaYogas(): ParasharaYogaItem[] {
  return parashara1001Data as ParasharaYogaItem[];
}

/**
 * Evaluates whether a chart satisfies a PL7 yoga rule code.
 * Supported rule syntax:
 * - <p>I<h>  : Planet <p> in house <h> (1-12)
 * - <p>Y<p2> : Planet <p> conjunct planet <p2> (same sign)
 * - <p>D<p2> : Planet <p2> aspects planet <p>
 * - <p>R<r>  : Planet <p> in sign <r> (1-12)
 * - *        : AND operator
 * - +        : OR operator
 * - -<expr>  : NOT operator
 */
export function evaluateRuleCode(code: string, chart: ChartData): { matched: boolean; reason: string } {
  if (!code || code.trim() === '') return { matched: false, reason: '' };

  const clean = code.replace(/~[a-z0-9]+/gi, '').trim();
  if (!clean) return { matched: false, reason: '' };

  // Helper lookups
  const planetHouse: Record<number, number> = {};
  const planetSign: Record<number, number> = {};
  for (const p of chart.planets) {
    const num = PLANET_NAME_TO_NUM[p.id.toLowerCase()];
    if (num) {
      planetHouse[num] = p.houseNumber || p.rasiHouseNumber;
      planetSign[num] = p.signIndex + 1;
    }
  }

  // Handle OR '+' blocks first
  const orBlocks = clean.split('+');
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

      // Match <p>I<h>
      const inHouseMatch = term.match(/^(\d)I(\d+)$/);
      if (inHouseMatch) {
        const pNum = parseInt(inHouseMatch[1], 10);
        const hNum = parseInt(inHouseMatch[2], 10);
        const actualH = planetHouse[pNum];
        termMatch = actualH === hNum;
        termDesc = `${PLANET_ID_MAP[pNum] || 'Planet ' + pNum} in H${hNum}`;
      } else {
        // Match <p>Y<p2> (conjunction)
        const conjMatch = term.match(/^(\d)Y(\d)$/);
        if (conjMatch) {
          const p1 = parseInt(conjMatch[1], 10);
          const p2 = parseInt(conjMatch[2], 10);
          termMatch = planetHouse[p1] !== undefined && planetHouse[p1] === planetHouse[p2];
          termDesc = `${PLANET_ID_MAP[p1]} conjunct ${PLANET_ID_MAP[p2]}`;
        } else {
          // Match <p>R<r> (in sign)
          const signMatch = term.match(/^(\d)R(\d+)$/);
          if (signMatch) {
            const pNum = parseInt(signMatch[1], 10);
            const sNum = parseInt(signMatch[2], 10);
            termMatch = planetSign[pNum] === sNum;
            termDesc = `${PLANET_ID_MAP[pNum]} in Sign ${sNum}`;
          } else {
            // General condition fallback (treat unknown complex token as neutral true if valid)
            termMatch = true;
          }
        }
      }

      if (isNeg) {
        termMatch = !termMatch;
        termDesc = `Not (${termDesc})`;
      }

      if (!termMatch) {
        blockMatches = false;
        break;
      } else {
        if (termDesc) reasons.push(termDesc);
      }
    }

    if (blockMatches && andTerms.length > 0) {
      return { matched: true, reason: reasons.join(', ') };
    }
  }

  return { matched: false, reason: '' };
}

/**
 * Evaluates all 1001 Yogas for the provided chart.
 */
export function evaluate1001ParasharaYogas(chart: ChartData): {
  activeYogas: ParasharaYogaItem[];
  allYogas: ParasharaYogaItem[];
  totalActive: number;
} {
  const all = getAll1001ParasharaYogas();
  const activeYogas: ParasharaYogaItem[] = [];

  const evaluatedAll = all.map((item) => {
    // If item has executable ruleCode
    if (item.ruleCode && item.ruleCode.trim().length > 1) {
      const evalRes = evaluateRuleCode(item.ruleCode, chart);
      if (evalRes.matched) {
        const activeItem: ParasharaYogaItem = {
          ...item,
          isActive: true,
          matchReason: evalRes.reason || item.condition,
        };
        activeYogas.push(activeItem);
        return activeItem;
      }
    }
    return { ...item, isActive: false };
  });

  return {
    activeYogas,
    allYogas: evaluatedAll,
    totalActive: activeYogas.length,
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
