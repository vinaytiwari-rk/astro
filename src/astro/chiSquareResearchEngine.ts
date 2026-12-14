import type { CelebrityCategory } from './celebrityTwins';
import { runCelebrityChartQuery, type ChartQueryRule } from './chartQueryEngine';

export interface ChiSquareResult {
  totalN: number;
  ruleMatchedCount: number;
  targetCategoryCount: number;
  contingency: {
    a: number; // ruleMatched AND targetCategory
    b: number; // ruleMatched AND NOT targetCategory
    c: number; // NOT ruleMatched AND targetCategory
    d: number; // NOT ruleMatched AND NOT targetCategory
  };
  targetRateWithRulePct: number;
  targetRateWithoutRulePct: number;
  oddsRatio: number;
  ci95Low: number;
  ci95High: number;
  chiSquareYates: number;
  pValue: number;
  significanceLabel: 'p < 0.001 (Highly Significant ***)' | 'p < 0.01 (Very Significant **)' | 'p < 0.05 (Significant *)' | 'Not Statistically Significant';
}

/** Complementary error function approximation for df=1 chi-square p-value. */
function erfcApprox(x: number): number {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const ans =
    t *
    Math.exp(
      -z * z -
        1.26551223 +
        t *
          (1.00002368 +
            t *
              (0.37409196 +
                t *
                  (0.09678418 +
                    t *
                      (-0.18628806 +
                        t *
                          (0.27886807 +
                            t *
                              (-1.13520398 +
                                t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))),
    );
  return x >= 0 ? ans : 2 - ans;
}

function chiSquareDf1PValue(chi2: number): number {
  if (chi2 <= 0) return 1;
  return Math.max(1e-12, Math.min(1, erfcApprox(Math.sqrt(chi2 / 2))));
}

export async function runChiSquareHypothesisTest(
  rules: ChartQueryRule[],
  logic: 'AND' | 'OR',
  targetCategory: CelebrityCategory,
): Promise<ChiSquareResult> {
  // Fetch all matching charts and all baseline charts
  const [ruleRes, baselineRes] = await Promise.all([
    runCelebrityChartQuery(rules, logic, 12000),
    runCelebrityChartQuery([], 'AND', 12000),
  ]);

  const totalN = baselineRes.totalSearched;
  const catMatched = ruleRes.categoryBreakdown.find((c) => c.category === targetCategory);
  const catTotal = baselineRes.categoryBreakdown.find((c) => c.category === targetCategory);

  const a = catMatched?.matchedInCategory ?? 0;
  const b = Math.max(0, ruleRes.matchCount - a);
  const c = Math.max(0, (catTotal?.totalInCategory ?? 0) - a);
  const d = Math.max(0, totalN - a - b - c);

  // Yates-corrected Chi-Square for 2x2 table
  const denom = (a + b) * (c + d) * (a + c) * (b + d);
  const adMinusBc = Math.abs(a * d - b * c);
  const yatesNum = Math.max(0, adMinusBc - totalN / 2);
  const chiSquareYates = denom > 0 ? (totalN * yatesNum * yatesNum) / denom : 0;
  const pValue = chiSquareDf1PValue(chiSquareYates);

  // Haldane-Anscombe correction (+0.5) if any cell is 0 for Odds Ratio & 95% CI
  const aH = a + 0.5;
  const bH = b + 0.5;
  const cH = c + 0.5;
  const dH = d + 0.5;
  const oddsRatio = (aH * dH) / (bH * cH);
  const seLnOr = Math.sqrt(1 / aH + 1 / bH + 1 / cH + 1 / dH);
  const lnOr = Math.log(oddsRatio);
  const ci95Low = Math.exp(lnOr - 1.96 * seLnOr);
  const ci95High = Math.exp(lnOr + 1.96 * seLnOr);

  const significanceLabel: ChiSquareResult['significanceLabel'] =
    pValue < 0.001
      ? 'p < 0.001 (Highly Significant ***)'
      : pValue < 0.01
        ? 'p < 0.01 (Very Significant **)'
        : pValue < 0.05
          ? 'p < 0.05 (Significant *)'
          : 'Not Statistically Significant';

  return {
    totalN,
    ruleMatchedCount: ruleRes.matchCount,
    targetCategoryCount: catTotal?.totalInCategory ?? 0,
    contingency: { a, b, c, d },
    targetRateWithRulePct: a + b > 0 ? Number(((a / (a + b)) * 100).toFixed(2)) : 0,
    targetRateWithoutRulePct: c + d > 0 ? Number(((c / (c + d)) * 100).toFixed(2)) : 0,
    oddsRatio: Number(oddsRatio.toFixed(3)),
    ci95Low: Number(ci95Low.toFixed(3)),
    ci95High: Number(ci95High.toFixed(3)),
    chiSquareYates: Number(chiSquareYates.toFixed(3)),
    pValue: Math.max(1e-12, pValue),
    significanceLabel,
  };
}
