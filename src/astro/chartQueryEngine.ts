import {
  CELEBRITY_DATABASE,
  loadExtendedCelebrityDatabase,
  type CelebrityCategory,
  type CelebrityProfile,
} from './celebrityTwins';
import type { NineGrahaId } from './types';

export type ChartQueryRuleType =
  | 'ascSign'
  | 'moonSign'
  | 'sunSign'
  | 'planetInHouse'
  | 'yogaIncludes'
  | 'categoryEquals';

export interface ChartQueryRule {
  type: ChartQueryRuleType;
  signIndex?: number;
  planet?: NineGrahaId;
  house?: number;
  text?: string;
  category?: CelebrityCategory;
}

export interface CategoryLiftItem {
  category: CelebrityCategory;
  matchedInCategory: number;
  totalInCategory: number;
  lift: number; // > 1.0 means over-represented vs baseline
}

export interface ChartQueryResult {
  totalSearched: number;
  matchCount: number;
  matchPct: number;
  categoryBreakdown: CategoryLiftItem[];
  matches: CelebrityProfile[];
}

function matchesRule(profile: CelebrityProfile, rule: ChartQueryRule): boolean {
  switch (rule.type) {
    case 'ascSign':
      return profile.ascSignIndex === rule.signIndex;
    case 'moonSign':
      return profile.moonSignIndex === rule.signIndex;
    case 'sunSign':
      return profile.sunSignIndex === rule.signIndex;
    case 'planetInHouse':
      return profile.keyPlacements.some(
        (kp) => kp.planet === rule.planet && kp.house === rule.house,
      );
    case 'yogaIncludes': {
      const q = (rule.text ?? '').trim().toLowerCase();
      if (!q) return true;
      return profile.prominentYogas.some((y) => y.toLowerCase().includes(q));
    }
    case 'categoryEquals':
      return profile.category === rule.category;
    default:
      return false;
  }
}

export async function runCelebrityChartQuery(
  rules: ChartQueryRule[],
  logic: 'AND' | 'OR' = 'AND',
  limit: number = 50,
): Promise<ChartQueryResult> {
  const extended = await loadExtendedCelebrityDatabase();
  // Deduplicate by id while combining curated + 10k+ databank
  const byId = new Map<string, CelebrityProfile>();
  for (const c of CELEBRITY_DATABASE) byId.set(c.id, c);
  for (const c of extended) if (!byId.has(c.id)) byId.set(c.id, c);

  const allCharts = Array.from(byId.values());
  const totalSearched = allCharts.length;

  const activeRules = rules.filter((r) => {
    if (r.type === 'yogaIncludes') return Boolean(r.text?.trim());
    return true;
  });

  const matched = activeRules.length === 0
    ? allCharts
    : allCharts.filter((p) =>
        logic === 'AND'
          ? activeRules.every((r) => matchesRule(p, r))
          : activeRules.some((r) => matchesRule(p, r)),
      );

  const matchCount = matched.length;
  const matchPct = totalSearched > 0 ? Number(((matchCount / totalSearched) * 100).toFixed(2)) : 0;
  const overallRate = totalSearched > 0 ? matchCount / totalSearched : 0;

  const categories: CelebrityCategory[] = [
    'spiritual',
    'science_tech',
    'leadership',
    'business_wealth',
    'art_culture',
    'sports_legend',
  ];

  const categoryBreakdown: CategoryLiftItem[] = categories.map((cat) => {
    const totalInCategory = allCharts.filter((c) => c.category === cat).length;
    const matchedInCategory = matched.filter((c) => c.category === cat).length;
    const catRate = totalInCategory > 0 ? matchedInCategory / totalInCategory : 0;
    const lift = overallRate > 0 ? Number((catRate / overallRate).toFixed(2)) : 0;
    return {
      category: cat,
      matchedInCategory,
      totalInCategory,
      lift,
    };
  });

  return {
    totalSearched,
    matchCount,
    matchPct,
    categoryBreakdown,
    matches: matched.slice(0, limit),
  };
}
