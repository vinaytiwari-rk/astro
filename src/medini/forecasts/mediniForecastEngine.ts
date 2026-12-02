import { SIGNS } from '../../astro/constants';
import { resolveUtcFromBirth } from '../../astro/time';
import {
  MEDINI_CALC_ENGINE_VERSION,
  computeMediniEclipsesForYear,
  computeMediniSamvatsara,
  computeMediniSnapshot,
  computeYearlySankrantis,
} from '../astronomy/mediniCalculationEngine';
import { evaluateMediniClassicalRules } from '../classical/mediniRuleEngine';
import { getCountryChartCandidates } from '../geography/countryChartsCatalog';
import { MEDINI_COUNTRIES, MEDINI_REGIONS } from '../geography/globalGeographyCatalog';
import type { ClassicalSamhitaRule, MediniSettings } from '../types';
import type {
  MediniExpectedCriterion,
  MediniForecastDraft,
  MediniForecastReportType,
  MediniForecastRuleProvenance,
} from './mediniForecastTypes';

const REPORT_TYPE_LABELS: Record<MediniForecastReportType, string> = {
  annual_samvatsara: 'Annual Samvatsara & Mesha Sankranti Outlook',
  monthly_sankranti: 'Monthly Solar Ingress (Sankranti) Outlook',
  ardra_monsoon: 'Seasonal Monsoon & Rainfall Exploratory Brief (Ardra Pravesha)',
  eclipse_window: 'Grahana / Eclipse Window Comparative Monitor',
  national_cycle: 'National Chart & Slow-Planet Transit Review',
};

function lastDayOfMonthIso(year: number, month1To12: number): string {
  const dt = new Date(Date.UTC(year, month1To12, 0));
  return dt.toISOString().slice(0, 10);
}

/**
 * Generates an honest, falsifiable structured Forecast Draft directly from deterministic
 * VSOP87/ELP2000 calculations and transparent matched + contradictory classical rule audits.
 * Never fabricates accuracy percentages or guaranteed outcomes.
 */
export function generateStructuredForecastDraft(params: {
  reportType: MediniForecastReportType;
  year: number;
  month?: number;
  countryId: string;
  regionId?: string | null;
  settings: MediniSettings;
  customRules?: ClassicalSamhitaRule[];
}): MediniForecastDraft {
  const { reportType, year, month = 4, countryId, regionId, settings, customRules } = params;
  const country = MEDINI_COUNTRIES.find((c) => c.countryId === countryId) ?? MEDINI_COUNTRIES[0];
  const region = regionId ? MEDINI_REGIONS.find((r) => r.regionId === regionId) : undefined;

  const lat = region ? region.latitude : country.latitude;
  const lon = region ? region.longitude : country.longitude;
  const tz = region ? region.timezone : country.primaryTimezone;
  const geoLabel = region ? `${region.nameEn}, ${country.nameEn}` : country.nameEn;

  const paddedMonth = String(Math.min(Math.max(month, 1), 12)).padStart(2, '0');
  const periodStart =
    reportType === 'monthly_sankranti' ? `${year}-${paddedMonth}-01` : `${year}-01-01`;
  const periodEnd =
    reportType === 'monthly_sankranti'
      ? lastDayOfMonthIso(year, Math.min(Math.max(month, 1), 12))
      : `${year}-12-31`;

  const offsetMin = resolveUtcFromBirth(`${year}-${paddedMonth}-14`, '12:00:00', tz).offsetMinutes;
  const sankrantis = computeYearlySankrantis({ year, ayanamsha: settings.ayanamsa, offsetMinutes: offsetMin });
  const targetSankranti =
    reportType === 'monthly_sankranti'
      ? sankrantis.find((s) => Number(s.ingressUtcIso.slice(5, 7)) === Number(paddedMonth)) ?? sankrantis[0]
      : sankrantis.find((s) => s.signIndex === 0) ?? sankrantis[0];

  const snap = computeMediniSnapshot({
    utcMs: targetSankranti.ingressMs,
    latitude: lat,
    longitude: lon,
    timezone: tz,
    utcOffsetMinutes: offsetMin,
    ayanamsha: settings.ayanamsa,
    nodeMode: settings.nodeMode,
  });

  const samvatsara = computeMediniSamvatsara({
    year,
    ayanamsha: settings.ayanamsa,
    offsetMinutes: offsetMin,
  });

  const eclipses = computeMediniEclipsesForYear({
    year,
    ayanamsha: settings.ayanamsa,
    nodeMode: settings.nodeMode,
    latitude: lat,
    longitude: lon,
    offsetMinutes: offsetMin,
  });

  const ruleAudit = evaluateMediniClassicalRules({
    year,
    settings: { ...settings, selectedCountryId: country.countryId, selectedRegionId: regionId ?? null },
    customRules,
  });

  const candidateCharts = getCountryChartCandidates(country.countryId);
  const disputedOrUncertainCharts = candidateCharts.filter(
    (c) => c.timeReliability !== 'exact_recorded',
  );

  const matchedRules = ruleAudit.evaluations.filter((r) => r.matchState === 'matched' || r.matchState === 'partial');
  const contradictoryRules = ruleAudit.evaluations.filter((r) => r.contradictorySignals.length > 0);

  const ruleProvenance: MediniForecastRuleProvenance[] = ruleAudit.evaluations.map((ev) => ({
    ruleId: ev.ruleId,
    chapterRef: ev.chapterRef,
    ruleStatus: ev.ruleStatus,
    ruleVersion: 1,
    evaluationState: ev.matchState,
    indicatedOutcome: ev.indicatedOutcome,
  }));

  const ascSign = SIGNS[snap.ascendantSignIndex].name;
  const moonBody = snap.planets.find((p) => p.id === 'Moon');
  const eclipseSummary =
    eclipses.length > 0
      ? eclipses
          .map(
            (e) =>
              `${e.kind === 'solar_eclipse' ? 'Solar' : 'Lunar'} (${e.localDateDmy}, ${e.signName}, locallyVisible=${String(e.locallyVisibleForCoords)})`,
          )
          .join('; ')
      : 'None in year';

  const snapshotSummary = `${targetSankranti.sankrantiNameEn} (${targetSankranti.ingressUtcIso}) | Lagna: ${ascSign} | Moon: ${moonBody?.signName ?? 'N/A'} (${moonBody?.nakshatraName ?? 'N/A'}) | Samvatsara: ${samvatsara.samvatsaraNameEn} (Raja: ${samvatsara.rajaLord}, Mantri: ${samvatsara.mantriLord})`;

  const lines = [
    `# ${REPORT_TYPE_LABELS[reportType]} — ${geoLabel} (${periodStart} to ${periodEnd})`,
    `Astronomical Reference: ${snapshotSummary}`,
    `Ayanamsha: ${settings.ayanamsa} | Node Mode: ${settings.nodeMode} | Eclipses (${year}): ${eclipseSummary}`,
    '',
    `## Classical Rules Triggered (${matchedRules.length} active / ${contradictoryRules.length} carrying contradictory counter-factors):`,
    ...matchedRules.map(
      (r) =>
        `- [${r.ruleId} | ${r.ruleStatus}] ${r.chapterRef}: ${r.indicatedOutcome} (Matched: ${r.matchedConditions.join('; ')})`,
    ),
    '',
    '## Contradictory & Counterbalancing Factors:',
    ...(contradictoryRules.length > 0
      ? contradictoryRules.map((r) => `- [${r.ruleId}] ${r.contradictorySignals.join('; ')}`)
      : ['- None flagged across active Kendra dignity checks.']),
    '',
    '## Falsifiable Scope:',
    `All expected outcomes are recorded as explicit testable criteria below and evaluated strictly post-window against verified official datasets.`,
  ];

  const expectedCriteria: MediniExpectedCriterion[] = [
    {
      criterionId: `crit-${year}-${reportType}-macro`,
      category: 'inflation',
      geographicScope: geoLabel,
      timeWindowStart: periodStart,
      timeWindowEnd: periodEnd,
      measurableCondition:
        reportType === 'ardra_monsoon'
          ? 'Official IMD/NOAA seasonal precipitation departure exceeds ±10% LPA OR cyclone/flood alert verified in region.'
          : 'Verified macroeconomic CPI shock (>6.5% annual / policy surprise) OR official macro crisis entry recorded in period.',
    },
    {
      criterionId: `crit-${year}-${reportType}-geophysical`,
      category: reportType === 'eclipse_window' ? 'earthquakes' : 'natural_disasters',
      geographicScope: geoLabel,
      timeWindowStart: periodStart,
      timeWindowEnd: periodEnd,
      measurableCondition:
        'Verified USGS seismic event (Mw >= 6.0) or NASA EONET severe hazard verified inside target geography during observation window.',
    },
  ];

  const uncertainties = [
    `National chart uncertainty: ${candidateCharts.length} registered chart candidates (${disputedOrUncertainCharts.length} non-exact / ceremonial / disputed — sensitive to birth-time ambiguity).`,
    matchedRules.some((r) => r.ruleStatus === 'experimental' || r.ruleStatus === 'interpretation')
      ? 'Includes experimental or modern interpretive rules alongside classical Samhita rules.'
      : 'Classical Samhita rules are qualitative and lack deterministic magnitude thresholds.',
  ].join(' ');

  const limitations =
    'Does not substitute for IMD/NOAA meteorological warnings, RBI/central bank policy guidance, or seismic monitoring agencies. No invented confidence percentage is attached; outcomes are scored objectively post-period.';

  return {
    reportType,
    title: `${REPORT_TYPE_LABELS[reportType]} — ${geoLabel} (${reportType === 'monthly_sankranti' ? `${year}-${paddedMonth}` : year})`,
    countryId: country.countryId,
    regionId: regionId ?? null,
    periodStart,
    periodEnd,
    year,
    month: reportType === 'monthly_sankranti' ? month : undefined,
    snapshotSummary,
    originalText: lines.join('\n'),
    expectedCriteria,
    ruleProvenance,
    uncertainties,
    limitations,
    engineVersion: MEDINI_CALC_ENGINE_VERSION,
  };
}
