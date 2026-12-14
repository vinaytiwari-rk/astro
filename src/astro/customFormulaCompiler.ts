import { SIGNS } from './constants';
import type { ChartData, NineGrahaId, SevenPlanetId } from './types';

export interface FormulaEvalResult {
  formula: string;
  matched: boolean;
  error?: string;
  tokensEvaluated: Array<{ expr: string; value: string | number | boolean }>;
}

const PLANET_NAMES = new Set<string>([
  'Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu',
]);

function resolveValue(chart: ChartData, token: string, trace: FormulaEvalResult['tokensEvaluated']): number | boolean | string {
  const t = token.trim();
  if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
  if (t === 'true' || t === 'TRUE') return true;
  if (t === 'false' || t === 'FALSE') return false;

  // SAV[1..12]
  const savMatch = /^SAV\[(\d{1,2})\]$/i.exec(t);
  if (savMatch) {
    const h = Math.min(12, Math.max(1, parseInt(savMatch[1], 10)));
    const signIdx = (chart.ascendant.signIndex + h - 1) % 12;
    const val = chart.ashtakavarga.sarva[signIdx] ?? 28;
    trace.push({ expr: t, value: val });
    return val;
  }

  // BAV[Planet][1..12]
  const bavMatch = /^BAV\[([a-zA-Z]+)\]\[(\d{1,2})\]$/i.exec(t);
  if (bavMatch) {
    const pName = (bavMatch[1][0].toUpperCase() + bavMatch[1].slice(1).toLowerCase()) as SevenPlanetId;
    const h = Math.min(12, Math.max(1, parseInt(bavMatch[2], 10)));
    const signIdx = (chart.ascendant.signIndex + h - 1) % 12;
    const val = chart.ashtakavarga.bhinna[pName]?.[signIdx] ?? 4;
    trace.push({ expr: t, value: val });
    return val;
  }

  // Planet.House / Planet.Strong / Combust(Planet) / Retro(Planet) / Exalted(Planet) / Debilitated(Planet)
  const fnMatch = /^(Combust|Retro|Exalted|Debilitated|Strong)\(([a-zA-Z]+)\)$/i.exec(t);
  if (fnMatch) {
    const fn = fnMatch[1].toLowerCase();
    const pName = (fnMatch[2][0].toUpperCase() + fnMatch[2].slice(1).toLowerCase()) as NineGrahaId;
    const body = chart.planets.find((p) => p.id === pName);
    let res = false;
    if (body) {
      if (fn === 'combust') res = body.isCombust;
      else if (fn === 'retro') res = body.isRetrograde;
      else if (fn === 'exalted') res = body.dignity === 'Exalted';
      else if (fn === 'debilitated') res = body.dignity === 'Debilitated';
      else if (fn === 'strong') {
        const sh = chart.shadbala.find((s) => s.planet === pName);
        res = ['Exalted', 'Own Sign', 'Moolatrikona'].includes(body.dignity) || Boolean(sh?.isStrong);
      }
    }
    trace.push({ expr: t, value: res });
    return res;
  }

  // Lord(10).House / Lord(10).Strong
  const lordMatch = /^Lord\((\d{1,2})\)\.(House|Strong|Combust)$/i.exec(t);
  if (lordMatch) {
    const h = Math.min(12, Math.max(1, parseInt(lordMatch[1], 10)));
    const prop = lordMatch[2].toLowerCase();
    const lordId = SIGNS[(chart.ascendant.signIndex + h - 1) % 12].lord;
    const body = chart.planets.find((p) => p.id === lordId);
    if (prop === 'house') {
      const val = body?.rasiHouseNumber ?? 1;
      trace.push({ expr: t, value: val });
      return val;
    }
    if (prop === 'combust') {
      const val = Boolean(body?.isCombust);
      trace.push({ expr: t, value: val });
      return val;
    }
    const sh = chart.shadbala.find((s) => s.planet === lordId);
    const val = Boolean(body && (['Exalted', 'Own Sign', 'Moolatrikona'].includes(body.dignity) || sh?.isStrong));
    trace.push({ expr: t, value: val });
    return val;
  }

  // Planet.House
  const propMatch = /^([a-zA-Z]+)\.House$/i.exec(t);
  if (propMatch) {
    const pName = propMatch[1][0].toUpperCase() + propMatch[1].slice(1).toLowerCase();
    if (PLANET_NAMES.has(pName)) {
      const val = chart.planets.find((p) => p.id === pName)?.rasiHouseNumber ?? 1;
      trace.push({ expr: t, value: val });
      return val;
    }
  }

  throw new Error(`Unknown token: ${t}`);
}

function evalAtom(chart: ChartData, clause: string, trace: FormulaEvalResult['tokensEvaluated']): boolean {
  let c = clause.trim();
  while (c.startsWith('(') && c.endsWith(')')) {
    c = c.slice(1, -1).trim();
  }
  if (/^NOT\s+/i.test(c)) {
    return !evalAtom(chart, c.replace(/^NOT\s+/i, ''), trace);
  }
  const cmpMatch = /^(.+?)\s*(>=|<=|!=|==|>|<)\s*(.+)$/.exec(c);
  if (cmpMatch) {
    const left = resolveValue(chart, cmpMatch[1], trace);
    const op = cmpMatch[2];
    const right = resolveValue(chart, cmpMatch[3], trace);
    if (op === '>=') return Number(left) >= Number(right);
    if (op === '<=') return Number(left) <= Number(right);
    if (op === '>') return Number(left) > Number(right);
    if (op === '<') return Number(left) < Number(right);
    if (op === '==') return String(left) === String(right);
    if (op === '!=') return String(left) !== String(right);
  }
  return Boolean(resolveValue(chart, c, trace));
}

export function evaluateCustomJyotishFormula(chart: ChartData, formula: string): FormulaEvalResult {
  const cleaned = formula.trim();
  if (!cleaned) {
    return { formula, matched: false, error: 'Formula is empty', tokensEvaluated: [] };
  }
  const tokensEvaluated: FormulaEvalResult['tokensEvaluated'] = [];
  try {
    // Split top-level OR, then AND
    const orParts = cleaned.split(/\s+OR\s+/i);
    const matched = orParts.some((orPart) => {
      const andParts = orPart.split(/\s+AND\s+/i);
      return andParts.every((atom) => evalAtom(chart, atom, tokensEvaluated));
    });
    return { formula: cleaned, matched, tokensEvaluated };
  } catch (err) {
    return {
      formula: cleaned,
      matched: false,
      error: err instanceof Error ? err.message : 'Invalid formula syntax',
      tokensEvaluated,
    };
  }
}
