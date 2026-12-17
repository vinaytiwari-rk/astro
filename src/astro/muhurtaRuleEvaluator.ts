import type { MuhurtaSourceStatus } from './muhurtaSourceRegistry';
import type { ChartData } from './types';

export type MuhurtaRuleEffect = 'score' | 'caution' | 'exclude';
export type MuhurtaRuleConfidence = 'verified' | 'variant' | 'unverified';

export interface MuhurtaRuleEvidence {
  title: string;
  edition?: string;
  chapter?: string;
  verse?: string;
  page?: string;
  url?: string;
  status: MuhurtaSourceStatus;
  tradition?: string;
}

export interface MuhurtaRuleContext {
  purpose: string;
  candidateTimeUtcMs: number;
  values: Readonly<Record<string, string | number | boolean | null>>;
}

export interface MuhurtaRule {
  id: string;
  purpose: string | readonly string[] | '*';
  effect: MuhurtaRuleEffect;
  weight?: number;
  confidence: MuhurtaRuleConfidence;
  evidence: MuhurtaRuleEvidence;
  reasonEn: string;
  reasonHi: string;
  evaluate: (context: MuhurtaRuleContext) => boolean;
}

export interface MuhurtaRuleEvaluation {
  eligible: boolean;
  scoreDelta: number;
  appliedRuleIds: string[];
  excludedBy: string[];
  reasonsEn: string[];
  reasonsHi: string[];
  cautionsEn: string[];
  cautionsHi: string[];
  provenance: Array<{ ruleId: string; confidence: MuhurtaRuleConfidence; evidence: MuhurtaRuleEvidence }>;
}


/** Stable primitive snapshot of the chart calculated at the candidate instant.
 * D9 and Shadbala are exposed to rules without recalculating astronomy. */
export function buildMuhurtaRuleContext(
  chart: ChartData,
  purpose: string,
  candidateTimeUtcMs: number,
): MuhurtaRuleContext {
  const d9 = chart.divisionalCharts.D9;
  const values: Record<string, string | number | boolean | null> = {
    lagnaSignIndex: chart.ascendant.signIndex,
    lagnaDegreeInSign: chart.ascendant.degreeInSign,
    lagnaNakshatraIndex: chart.ascendant.nakshatraIndex,
    d9LagnaSignIndex: d9?.lagnaSignIndex ?? null,
    candidateUtcMs: candidateTimeUtcMs,
    panchangaTithi: chart.panchang.tithi.number,
    panchangaNakshatra: chart.panchang.nakshatra.index,
  };
  for (const placement of d9?.placements ?? []) {
    values[`d9.${placement.id}.signIndex`] = placement.signIndex;
    values[`d9.${placement.id}.house`] = placement.houseFromVargaLagna;
    values[`d9.${placement.id}.dignity`] = placement.dignity;
  }
  for (const row of chart.shadbala ?? []) {
    values[`shadbala.${row.planet}.ratio`] = row.ratio;
    values[`shadbala.${row.planet}.isStrong`] = row.isStrong;
    values[`shadbala.${row.planet}.totalRupas`] = row.totalRupas;
  }
  return { purpose, candidateTimeUtcMs, values };
}

/**
 * Shared evidence-aware rule evaluator. An unverified or variant passage may
 * inform a caution/score, but can never become a hard exclusion. Hard
 * exclusions require verified evidence with an edition and verse reference.
 */
export function evaluateMuhurtaRules(
  rules: readonly MuhurtaRule[],
  context: MuhurtaRuleContext,
): MuhurtaRuleEvaluation {
  let scoreDelta = 0;
  let eligible = true;
  const appliedRuleIds: string[] = [];
  const excludedBy: string[] = [];
  const reasonsEn: string[] = [];
  const reasonsHi: string[] = [];
  const cautionsEn: string[] = [];
  const cautionsHi: string[] = [];
  const provenance: MuhurtaRuleEvaluation['provenance'] = [];

  for (const rule of rules) {
    const matchesPurpose = rule.purpose === '*' ||
      (Array.isArray(rule.purpose) ? rule.purpose.includes(context.purpose) : rule.purpose === context.purpose);
    if (!matchesPurpose || !rule.evaluate(context)) continue;

    const hardExclusionIsVerified = rule.confidence === 'verified' &&
      rule.evidence.status === 'primary-text-reference' &&
      Boolean(rule.evidence.edition && rule.evidence.verse);
    const effectiveEffect = rule.effect === 'exclude' && !hardExclusionIsVerified
      ? 'caution'
      : rule.effect;

    appliedRuleIds.push(rule.id);
    provenance.push({ ruleId: rule.id, confidence: rule.confidence, evidence: rule.evidence });

    if (effectiveEffect === 'exclude') {
      eligible = false;
      excludedBy.push(rule.id);
      reasonsEn.push(rule.reasonEn);
      reasonsHi.push(rule.reasonHi);
    } else if (effectiveEffect === 'score') {
      scoreDelta += rule.weight ?? 0;
      reasonsEn.push(rule.reasonEn);
      reasonsHi.push(rule.reasonHi);
    } else {
      cautionsEn.push(rule.reasonEn);
      cautionsHi.push(rule.reasonHi);
    }
  }

  return { eligible, scoreDelta, appliedRuleIds, excludedBy, reasonsEn, reasonsHi, cautionsEn, cautionsHi, provenance };
}
