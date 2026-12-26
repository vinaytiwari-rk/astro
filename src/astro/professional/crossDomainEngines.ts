/**
 * Cross-Domain Intelligence Engines (Part 3 A–G)
 *
 * Shared analytical engines sitting on top of the common calculation layer.
 * Never duplicate top-level menus or hardcode fake correlations.
 *
 * Includes:
 * A. Life Pattern & Repeating Events Engine
 * B. Potential vs Actual Achievement Engine
 * C. Life Phase Transition Engine
 * D. Delayed Results & Missed Opportunities Engine
 * E. Relationship Dynamics Engine
 * F. Birth-Time Sensitivity & Chart Reliability Engine (±1, ±2, ±5, ±10 min)
 * G. Event Correlation & Retrospective Verification Engine
 */

import { calculateChart } from '../calculator';
import { SIGNS } from '../constants';
import type { ChartData, DashaPeriod, DivisionalChartId } from '../types';
import { wholeSignHouse } from './core';
import type { BilingualText, ProfessionalDomainReport } from './types';

export interface RepeatingPatternItem {
  id: string;
  labelEn: string;
  labelHi: string;
  domainsAffected: string[];
  evidenceBasisEn: string;
  evidenceBasisHi: string;
}

export interface DelayedResultItem {
  domainId: string;
  domainTitleEn: string;
  domainTitleHi: string;
  delayFactorsEn: string[];
  delayFactorsHi: string[];
  noteEn: string;
  noteHi: string;
}

export interface PotentialVsActualItem {
  domainId: string;
  domainTitleEn: string;
  domainTitleHi: string;
  traditionalIndication: string;
  obstructingCount: number;
  actualStatus: 'user_reported' | 'unverified_potential';
  noteEn: string;
}

export interface LifePhaseTransitionItem {
  phaseEn: string;
  phaseHi: string;
  focusEn: string;
  focusHi: string;
  timingSource: string;
}

export interface RelationshipDynamicItem {
  relationEn: string;
  relationHi: string;
  houseBasis: string;
  strengthTier: string;
  disclaimerEn: string;
}

export interface BirthTimeSensitivityRow {
  offsetMinutes: number;
  label: string;
  lagnaChanged: boolean;
  moonNakshatraChanged: boolean;
  d9LagnaChanged: boolean;
  d10LagnaChanged: boolean;
  d12LagnaChanged: boolean;
  d20LagnaChanged: boolean;
  d24LagnaChanged: boolean;
  d60LagnaChanged: boolean;
  stabilityNoteEn: string;
}

export interface BirthTimeSensitivityReport {
  baseLagnaSign: string;
  baseD9Sign: string;
  rows: BirthTimeSensitivityRow[];
  overallStability: 'High' | 'Moderate' | 'Sensitive' | 'Unavailable';
  summaryEn: string;
  summaryHi: string;
}

export interface PastLifeEventInput {
  id: string;
  dateIso: string;
  category: string;
  label: string;
  expectedPlanets?: string[];
}

export interface PastEventCorrelationResult {
  event: PastLifeEventInput;
  activeVimshottariPath: string | null;
  matched: boolean | null;
  method: string;
  limitationEn: string;
}

export interface CrossDomainIntelligenceReport {
  repeatingPatterns: RepeatingPatternItem[];
  delayedResults: DelayedResultItem[];
  potentialVsActual: PotentialVsActualItem[];
  lifePhases: LifePhaseTransitionItem[];
  relationshipDynamics: RelationshipDynamicItem[];
  birthTimeSensitivity: BirthTimeSensitivityReport;
}

/** A. Detects genuine recurring structural patterns across independent domain reports */
export function computeLifePatterns(reports: ProfessionalDomainReport[]): RepeatingPatternItem[] {
  const strainedByDomain = reports.filter((r) =>
    r.vedicAnalysis.housesEvaluated.some((h) => h.strengthTier === 'strained'),
  );
  const saturnLinked = reports.filter((r) =>
    r.vedicAnalysis.housesEvaluated.some((h) => h.lord === 'Saturn' || h.maleficAspects.includes('Saturn') || h.occupants.includes('Saturn')),
  );
  const rahuKetuLinked = reports.filter((r) =>
    r.vedicAnalysis.housesEvaluated.some((h) => h.occupants.includes('Rahu') || h.occupants.includes('Ketu')),
  );

  const items: RepeatingPatternItem[] = [];
  if (strainedByDomain.length >= 2) {
    items.push({
      id: 'pattern-strained-houses',
      labelEn: 'Multi-Domain House Strain Pattern',
      labelHi: 'बहु-क्षेत्रीय भाव दबाव पैटर्न',
      domainsAffected: strainedByDomain.map((d) => d.domain.id),
      evidenceBasisEn: `${strainedByDomain.length} independent domains contain at least one strained primary house.`,
      evidenceBasisHi: `${strainedByDomain.length} स्वतंत्र जीवन क्षेत्रों में कम से कम एक प्रभावित भाव पाया गया।`,
    });
  }
  if (saturnLinked.length >= 2) {
    items.push({
      id: 'pattern-saturn-discipline',
      labelEn: 'Recurring Saturn / Patience & Responsibility Theme',
      labelHi: 'आवर्ती शनि / धैर्य व उत्तरदायित्व पैटर्न',
      domainsAffected: saturnLinked.map((d) => d.domain.id),
      evidenceBasisEn: `Saturn directly links to primary houses in ${saturnLinked.length} domains (slow, structured maturation).`,
      evidenceBasisHi: `शनि ${saturnLinked.length} क्षेत्रों के मुख्य भावों से संबद्ध है (धैर्यपूर्वक क्रमिक विकास)।`,
    });
  }
  if (rahuKetuLinked.length >= 2) {
    items.push({
      id: 'pattern-nodal-shifts',
      labelEn: 'Recurring Nodal (Rahu/Ketu) Disruption / Unconventional Path',
      labelHi: 'राहु/केतु जनित परिवर्तनशील या अपरंपरागत मार्ग',
      domainsAffected: rahuKetuLinked.map((d) => d.domain.id),
      evidenceBasisEn: `Rahu or Ketu occupies primary houses in ${rahuKetuLinked.length} domains.`,
      evidenceBasisHi: `राहु अथवा केतु ${rahuKetuLinked.length} क्षेत्रों के मुख्य भावों में स्थित हैं।`,
    });
  }
  return items;
}

/** B. Separates unverified traditional chart potential from actual user-reported achievement */
export function computePotentialVsActual(reports: ProfessionalDomainReport[]): PotentialVsActualItem[] {
  return reports
    .filter((r) => ['profession-career', 'financial-wealth', 'education-intelligence', 'self-personality'].includes(r.domain.id))
    .map((r) => ({
      domainId: r.domain.id,
      domainTitleEn: r.domain.titleEn,
      domainTitleHi: r.domain.titleHi,
      traditionalIndication: r.evidenceStrength,
      obstructingCount: r.contradictoryFactors.length,
      actualStatus: 'unverified_potential',
      noteEn: 'Chart indication represents traditional potential only; never claim materialized achievement without real-world confirmation.',
    }));
}

/** C. Life Phase Transition framework (non-rigid, non-hardcoded age milestones) */
export function computeLifePhaseTransitions(chart: ChartData): LifePhaseTransitionItem[] {
  const vim = chart.vimshottari || [];
  return vim.slice(0, 6).map((md, idx) => ({
    phaseEn: `Mahadasha Phase ${idx + 1}: ${md.lord}`,
    phaseHi: `महादशा चरण ${idx + 1}: ${md.lord}`,
    focusEn: `${new Date(md.startMs).getUTCFullYear()}–${new Date(md.endMs).getUTCFullYear()} (${(md.durationDays / 365.2425).toFixed(1)} yrs)`,
    focusHi: `${new Date(md.startMs).getUTCFullYear()}–${new Date(md.endMs).getUTCFullYear()} (${(md.durationDays / 365.2425).toFixed(1)} वर्ष)`,
    timingSource: 'Vimshottari Mahadasha (chart-specific, no fixed milestone age boundaries)',
  }));
}

/** D. Identifies traditional delay/obstacle factors without claiming missed opportunities as facts */
export function computeDelayedResultsAnalysis(
  chart: ChartData,
  reports: ProfessionalDomainReport[],
): DelayedResultItem[] {
  const ascSign = chart.ascendant?.signIndex ?? 0;
  const saturn = chart.planets.find((p) => p.id === 'Saturn');
  const satHouse = saturn ? wholeSignHouse(ascSign, saturn.signIndex) : 0;

  const out: DelayedResultItem[] = [];
  for (const r of reports) {
    const delayEn: string[] = [];
    const delayHi: string[] = [];
    for (const h of r.vedicAnalysis.housesEvaluated) {
      if (h.strengthTier === 'strained') {
        delayEn.push(`H${h.house} lord ${h.lord} strained (${h.lordDignity}) in H${h.lordHouse}`);
        delayHi.push(`भाव ${h.house} का स्वामी ${h.lord} प्रभावित (${h.lordDignity})`);
      }
      if (satHouse === h.house) {
        delayEn.push(`Saturn occupies H${h.house} (traditional pacing/delay indicator)`);
        delayHi.push(`शनि भाव ${h.house} में स्थित (पारंपरिक विलंब/धैर्य संकेतक)`);
      }
    }
    if (delayEn.length === 0) continue;
    out.push({
      domainId: r.domain.id,
      domainTitleEn: r.domain.titleEn,
      domainTitleHi: r.domain.titleHi,
      delayFactorsEn: delayEn,
      delayFactorsHi: delayHi,
      noteEn: 'Delay indicators describe traditional pacing — never claim an opportunity was definitely missed unless confirmed by the native.',
      noteHi: 'विलंब संकेत केवल समय की गति दर्शाते हैं; बिना पुष्टि इसे छूटा हुआ अवसर न मानें।',
    });
  }
  return out;
}

/** E. Relationship Dynamics summary across key human bonds */
export function computeRelationshipDynamics(reports: ProfessionalDomainReport[]): RelationshipDynamicItem[] {
  const map: Array<{ id: string; en: string; hi: string; houseBasis: string }> = [
    { id: 'parents', en: 'Parents & Caregivers', hi: 'माता-पिता व अभिभावक', houseBasis: 'H4 / H9 / D12' },
    { id: 'siblings', en: 'Siblings & Peers', hi: 'भाई-बहन व समकक्ष', houseBasis: 'H3 / H11 / D3' },
    { id: 'spouse-marriage', en: 'Spouse / Partner', hi: 'जीवनसाथी / साझेदार', houseBasis: 'H7 / UL / D9' },
    { id: 'friends-social', en: 'Friends & Mentors', hi: 'मित्र व मार्गदर्शक', houseBasis: 'H11 / H3 / H9' },
  ];
  const out: RelationshipDynamicItem[] = [];
  for (const item of map) {
    const r = reports.find((x) => x.domain.id === item.id);
    if (!r) continue;
    out.push({
      relationEn: item.en,
      relationHi: item.hi,
      houseBasis: item.houseBasis,
      strengthTier: r.evidenceStrength,
      disclaimerEn: 'Compatibility/harmony indicators are not a guarantee of relationship outcome.',
    });
  }
  return out;
}

function addMinutesToTimeStr(timeStr: string, deltaMin: number): string | null {
  const m = timeStr.trim().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (!m) return null;
  const hh = parseInt(m[1], 10);
  const mm = parseInt(m[2], 10);
  const ss = m[3] ? parseInt(m[3], 10) : 0;
  let totalSec = hh * 3600 + mm * 60 + ss + deltaMin * 60;
  // Clamp inside same calendar day to keep date consistent in fast sensitivity check
  if (totalSec < 0 || totalSec >= 86400) return null;
  const nh = Math.floor(totalSec / 3600);
  const nm = Math.floor((totalSec % 3600) / 60);
  const ns = totalSec % 60;
  return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}:${String(ns).padStart(2, '0')}`;
}

function vargaSign(chart: ChartData, id: DivisionalChartId): number {
  return chart.divisionalCharts?.[id]?.lagnaSignIndex ?? -1;
}

/** F. Real birth-time recalculation at ±1, ±2, ±5, ±10 minutes */
export function computeBirthTimeSensitivity(chart: ChartData): BirthTimeSensitivityReport {
  const baseTime = (chart.input?.time || '').trim();
  const baseLagnaIdx = chart.ascendant?.signIndex ?? 0;
  const baseLagnaSign = SIGNS[baseLagnaIdx]?.name || 'Unknown';
  const baseD9Idx = vargaSign(chart, 'D9');
  const baseD9Sign = baseD9Idx >= 0 ? SIGNS[baseD9Idx].name : 'Unknown';

  if (!baseTime || /unknown|missing/i.test(baseTime)) {
    return {
      baseLagnaSign,
      baseD9Sign,
      rows: [],
      overallStability: 'Unavailable',
      summaryEn: 'Birth time is missing; sensitivity perturbation cannot be computed reliably.',
      summaryHi: 'जन्म समय उपलब्ध नहीं है; संवेदनशीलता परीक्षण संभव नहीं।',
    };
  }

  const baseMoonNak = chart.planets.find((p) => p.id === 'Moon')?.nakshatraIndex ?? -1;
  const offsets = [-10, -5, -2, -1, 1, 2, 5, 10];
  const rows: BirthTimeSensitivityRow[] = [];

  for (const delta of offsets) {
    const t2 = addMinutesToTimeStr(baseTime, delta);
    if (!t2) continue;
    try {
      const shifted = calculateChart({ ...chart.input, time: t2 });
      const lagnaChanged = shifted.ascendant.signIndex !== baseLagnaIdx;
      const moonNakChanged = (shifted.planets.find((p) => p.id === 'Moon')?.nakshatraIndex ?? -1) !== baseMoonNak;
      const d9Changed = vargaSign(shifted, 'D9') !== baseD9Idx;
      const d10Changed = vargaSign(shifted, 'D10') !== vargaSign(chart, 'D10');
      const d12Changed = vargaSign(shifted, 'D12') !== vargaSign(chart, 'D12');
      const d20Changed = vargaSign(shifted, 'D20') !== vargaSign(chart, 'D20');
      const d24Changed = vargaSign(shifted, 'D24') !== vargaSign(chart, 'D24');
      const d60Changed = vargaSign(shifted, 'D60') !== vargaSign(chart, 'D60');

      const flips = [
        lagnaChanged ? 'D1 Lagna' : '',
        d9Changed ? 'D9' : '',
        d10Changed ? 'D10' : '',
        d12Changed ? 'D12' : '',
        d20Changed ? 'D20' : '',
        d24Changed ? 'D24' : '',
        d60Changed ? 'D60' : '',
      ].filter(Boolean);

      rows.push({
        offsetMinutes: delta,
        label: delta > 0 ? `+${delta} min` : `${delta} min`,
        lagnaChanged,
        moonNakshatraChanged: moonNakChanged,
        d9LagnaChanged: d9Changed,
        d10LagnaChanged: d10Changed,
        d12LagnaChanged: d12Changed,
        d20LagnaChanged: d20Changed,
        d24LagnaChanged: d24Changed,
        d60LagnaChanged: d60Changed,
        stabilityNoteEn: flips.length === 0 ? 'All tested lagna/vargas stable.' : `Changes: ${flips.join(', ')}.`,
      });
    } catch {
      // Skip out-of-range perturbations cleanly
    }
  }

  const tightFlip = rows.some((r) => Math.abs(r.offsetMinutes) <= 2 && (r.lagnaChanged || r.d9LagnaChanged));
  const midFlip = rows.some((r) => Math.abs(r.offsetMinutes) <= 5 && (r.lagnaChanged || r.d9LagnaChanged || r.d10LagnaChanged));
  const overallStability: BirthTimeSensitivityReport['overallStability'] = tightFlip
    ? 'Sensitive'
    : midFlip
      ? 'Moderate'
      : 'High';

  return {
    baseLagnaSign,
    baseD9Sign,
    rows,
    overallStability,
    summaryEn: `Recalculated across ${rows.length} perturbations (±1, ±2, ±5, ±10 min). Core stability: ${overallStability}. Note: D60 changes fastest and should only be used with verified birth times.`,
    summaryHi: `${rows.length} समय-अंतर (±1, ±2, ±5, ±10 मिनट) पर पुनः गणना। स्थिरता: ${overallStability}। D60 सबसे अधिक संवेदनशील है।`,
  };
}

/** G. Retrospective past-event correlation (NEVER modifies birth data or rules) */
export function correlatePastEvents(
  chart: ChartData,
  events: PastLifeEventInput[],
): PastEventCorrelationResult[] {
  const vim: DashaPeriod[] = chart.vimshottari || [];
  return events.map((ev) => {
    const ms = Date.parse(`${ev.dateIso}T12:00:00.000Z`);
    if (Number.isNaN(ms)) {
      return {
        event: ev,
        activeVimshottariPath: null,
        matched: null,
        method: 'Vimshottari MD/AD/PD',
        limitationEn: 'Invalid event date supplied; correlation skipped.',
      };
    }
    let path: string[] = [];
    for (const md of vim) {
      if (ms >= md.startMs && ms < md.endMs) {
        path.push(md.lord);
        for (const ad of md.children || []) {
          if (ms >= ad.startMs && ms < ad.endMs) {
            path.push(ad.lord);
            for (const pd of ad.children || []) {
              if (ms >= pd.startMs && ms < pd.endMs) {
                path.push(pd.lord);
                break;
              }
            }
            break;
          }
        }
        break;
      }
    }
    const matched =
      ev.expectedPlanets && ev.expectedPlanets.length > 0 && path.length > 0
        ? ev.expectedPlanets.some((p) => path.includes(p))
        : null;
    return {
      event: ev,
      activeVimshottariPath: path.length > 0 ? path.join(' → ') : null,
      matched,
      method: 'Vimshottari MD/AD/PD',
      limitationEn: 'Retrospective correlation is descriptive only and NEVER constitutes independent out-of-sample predictive validation.',
    };
  });
}

export function computeCrossDomainIntelligence(
  chart: ChartData,
  reports: ProfessionalDomainReport[],
): CrossDomainIntelligenceReport {
  return {
    repeatingPatterns: computeLifePatterns(reports),
    delayedResults: computeDelayedResultsAnalysis(chart, reports),
    potentialVsActual: computePotentialVsActual(reports),
    lifePhases: computeLifePhaseTransitions(chart),
    relationshipDynamics: computeRelationshipDynamics(reports),
    birthTimeSensitivity: computeBirthTimeSensitivity(chart),
  };
}

export const CROSS_DOMAIN_DISCLAIMER: BilingualText = {
  en: 'Cross-domain intelligence surfaces structural convergence and birth-time sensitivity without inflating traditional indicators into scientific proof.',
  hi: 'अंतर-क्षेत्रीय विश्लेषण केवल संरचनात्मक संयोग व समय-संवेदनशीलता दर्शाता है, इसे वैज्ञानिक प्रमाण न मानें।',
};
