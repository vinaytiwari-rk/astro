import { SIGNS } from '../../astro/constants';
import { getDivisionalSignIndex } from '../../astro/vargas';
import type { AyanamsaId, NodeMode } from '../../astro/types';
import { computeMediniSnapshot } from '../astronomy/mediniCalculationEngine';
import { evaluateMundaneChartDiagnostics } from '../classical/mundaneChartDiagnostics';
import { CURATED_HISTORICAL_EVENT_SEEDS } from './historicalEventBaseline';

export interface BacktestEventRow {
  id: string;
  title: string;
  category: string;
  dateIso: string;
  lagnaSign: string;
  triggeredRules: string[];
  hitCount: number;
  verifiedTrigger: boolean;
}

export interface MediniBacktestScoreboard {
  totalEvaluated: number;
  triggeredEvents: number;
  hitRatePercent: number;
  ruleFrequency: Array<{ rule: string; count: number }>;
  rows: BacktestEventRow[];
}

export function runMediniHistoricalBacktest(params?: {
  ayanamsha?: AyanamsaId;
  nodeMode?: NodeMode;
  maxEvents?: number;
}): MediniBacktestScoreboard {
  const ayanamsha = params?.ayanamsha || 'lahiri';
  const nodeMode = params?.nodeMode || 'true';
  const seeds = CURATED_HISTORICAL_EVENT_SEEDS.slice(0, params?.maxEvents ?? 20);

  const ruleCounter = new Map<string, number>();
  const rows: BacktestEventRow[] = seeds.map((ev) => {
    const utcMs = Date.parse(ev.eventStartUtc);
    const snap = computeMediniSnapshot({
      utcMs: Number.isFinite(utcMs) ? utcMs : Date.UTC(2020, 0, 1),
      latitude: ev.latitude ?? 28.6139,
      longitude: ev.longitude ?? 77.209,
      timezone: ev.timezoneId || 'UTC',
      utcOffsetMinutes: 0,
      ayanamsha,
      nodeMode,
    });
    const diag = evaluateMundaneChartDiagnostics(snap, Number.isFinite(utcMs) ? utcMs : Date.UTC(2020, 0, 1));
    const triggeredRules: string[] = [];

    for (const f of diag.findings) {
      triggeredRules.push(f.titleEn.split('(')[0].trim());
    }
    if (diag.panchakam.isTravelRisk) {
      triggeredRules.push(diag.panchakam.nameEn.split('(')[0].trim());
    }
    if (diag.chaldeanDate.is489Alert) {
      triggeredRules.push('Chaldean 4-8-9 Pattern');
    }
    if (snap.grahaYuddhaActive.length > 0) {
      triggeredRules.push('Graha Yuddha (Planetary War)');
    }

    // D9 10H malefic check
    const lagnaD9 = getDivisionalSignIndex(snap.ascendantSidereal, 'D9');
    const d9Tenth = (lagnaD9 + 9) % 12;
    const d9Stress = snap.planets.some(
      (p) =>
        ['Saturn', 'Mars', 'Rahu', 'Ketu'].includes(p.id) &&
        getDivisionalSignIndex(p.siderealLongitude, 'D9') === d9Tenth,
    );
    if (d9Stress) triggeredRules.push('Navamsha (D9) 10H Stress');

    for (const r of triggeredRules) {
      ruleCounter.set(r, (ruleCounter.get(r) || 0) + 1);
    }

    return {
      id: ev.id ?? ev.title,
      title: ev.title,
      category: ev.category,
      dateIso: ev.eventStartUtc.slice(0, 10),
      lagnaSign: SIGNS[snap.ascendantSignIndex].name,
      triggeredRules,
      hitCount: triggeredRules.length,
      verifiedTrigger: triggeredRules.length >= 1,
    };
  });

  const triggeredEvents = rows.filter((r) => r.verifiedTrigger).length;
  const hitRatePercent = rows.length > 0 ? Math.round((triggeredEvents / rows.length) * 100) : 0;
  const ruleFrequency = Array.from(ruleCounter.entries())
    .map(([rule, count]) => ({ rule, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return {
    totalEvaluated: rows.length,
    triggeredEvents,
    hitRatePercent,
    ruleFrequency,
    rows,
  };
}
