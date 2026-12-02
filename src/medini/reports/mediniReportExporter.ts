import { triggerAppPrint, type PrintTriggerResult } from '../../utils/printHelper';
import type { MediniRuleAuditReport } from '../classical/mediniRuleEngine';
import type { MediniBacktestRun } from '../forecasts/mediniBacktestEngine';
import { summarizeVerificationLedger } from '../forecasts/mediniForecastStore';
import type { MediniPublishedForecast, MediniVerificationRecord } from '../forecasts/mediniForecastTypes';
import type { MediniSettings } from '../types';

export interface MediniReportContext {
  title: string;
  countryId: string;
  year: number;
  settings: MediniSettings;
  ruleAudit?: MediniRuleAuditReport;
  forecasts: ReadonlyArray<MediniPublishedForecast>;
  verifications: ReadonlyArray<MediniVerificationRecord>;
  backtests: ReadonlyArray<MediniBacktestRun>;
  generatedAtUtc?: string;
}

function escapeCsvCell(val: unknown): string {
  const s = val === null || val === undefined ? '' : String(val);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function pctLabel(val: number | null): string {
  return val === null ? 'N/A' : `${(val * 100).toFixed(1)}%`;
}

/**
 * Generates a reproducible, publication-ready Markdown Research Report combining
 * Astronomical Provenance, Classical Rule Audits, Immutable Forecast Snapshots, Verification Outcomes & Backtests.
 */
export function buildMediniMarkdownReport(ctx: MediniReportContext): string {
  const generatedAt = ctx.generatedAtUtc ?? new Date().toISOString();
  const verStats = summarizeVerificationLedger(ctx.verifications);

  const lines: string[] = [
    `# ${ctx.title}`,
    `**Platform:** AV Astro Vibe — AV Medini (World & Mundane Astrology Research)`,
    `**Scope:** ${ctx.countryId} · Year ${ctx.year} | **Ayanamsha:** ${ctx.settings.ayanamsa} | **Node Mode:** ${ctx.settings.nodeMode}`,
    `**Generated UTC:** ${generatedAt}`,
    '',
    '---',
    '## 1. Methodological & Scientific Boundary Notice',
    '- Astronomical positions are deterministically computed (VSOP87/ELP2000).',
    '- Classical rules carry exact Samhita provenance and matched/unmatched/contradictory disclosures.',
    '- No invented confidence percentages are emitted; empirical correlations are never presented as causal guarantees.',
    '- Official meteorological (IMD/NOAA), central bank, and seismic agencies remain sole operational authorities.',
    '',
  ];

  if (ctx.ruleAudit) {
    lines.push(
      `## 2. Classical Samhita Rule Audit (${ctx.ruleAudit.countryNameEn} · ${ctx.ruleAudit.evaluatedYear})`,
      `Samvatsara: **${ctx.ruleAudit.samvatsara.samvatsaraNameEn}** (Raja: ${ctx.ruleAudit.samvatsara.rajaLord}, Mantri: ${ctx.ruleAudit.samvatsara.mantriLord})`,
      '',
      '| Rule ID | Status | Match State | Chapter / Reference | Summary |',
      '| --- | --- | --- | --- | --- |',
      ...ctx.ruleAudit.evaluations.map(
        (ev) =>
          `| ${ev.ruleId} | ${ev.ruleStatus} | ${ev.matchState} | ${ev.chapterRef} | ${ev.indicatedOutcome.replace(/\|/g, '/')} |`,
      ),
      '',
    );
  }

  lines.push(
    `## 3. Immutable Forecast Snapshots (${ctx.forecasts.length}) & Verification Ledger (${ctx.verifications.length})`,
    verStats.smallSampleDisclosure,
    '',
  );

  if (ctx.forecasts.length > 0) {
    lines.push(
      '| Forecast ID | Ver | Title | Period | Integrity Hash | Published UTC |',
      '| --- | --- | --- | --- | --- | --- |',
      ...ctx.forecasts.map(
        (f) =>
          `| ${f.forecastId} | v${f.forecastVersion} | ${f.title.replace(/\|/g, '/')} | ${f.periodStart}..${f.periodEnd} | ${f.contentIntegrityHash} | ${f.publishedAtUtc} |`,
      ),
      '',
    );
  }

  if (ctx.verifications.length > 0) {
    lines.push(
      '### Verification Outcomes',
      '| Verification ID | Forecast ID | Outcome | Reviewer | Matched Event | Verified UTC |',
      '| --- | --- | --- | --- | --- | --- |',
      ...ctx.verifications.map(
        (v) =>
          `| ${v.verificationId} | ${v.forecastId} | ${v.outcome} | ${v.reviewer} | ${v.matchedEventTitle ?? '-'} | ${v.verifiedAtUtc} |`,
      ),
      '',
    );
  }

  if (ctx.backtests.length > 0) {
    lines.push(
      `## 4. Leak-Free Chronological Backtest Results (${ctx.backtests.length})`,
      '| Backtest | Country | Train Window | Test Window | Base Rate (Test) | Precision (Test) | Recall (Test) | FPR (Test) |',
      '| --- | --- | --- | --- | --- | --- | --- | --- |',
      ...ctx.backtests.map(
        (bt) =>
          `| ${bt.name.replace(/\|/g, '/')} | ${bt.countryId} | ${bt.trainStartYear}-${bt.trainEndYear} | ${bt.testStartYear}-${bt.testEndYear} | ${pctLabel(bt.testMetrics.baselineFrequency)} | ${pctLabel(bt.testMetrics.precision)} | ${pctLabel(bt.testMetrics.recall)} | ${pctLabel(bt.testMetrics.falsePositiveRate)} |`,
      ),
      '',
    );
  }

  return lines.join('\n');
}

export function buildMediniForecastsAndVerificationsCsv(
  forecasts: ReadonlyArray<MediniPublishedForecast>,
  verifications: ReadonlyArray<MediniVerificationRecord>,
): string {
  const verByForecast = new Map<string, MediniVerificationRecord[]>();
  for (const v of verifications) {
    const arr = verByForecast.get(v.forecastId) ?? [];
    arr.push(v);
    verByForecast.set(v.forecastId, arr);
  }

  const header = [
    'forecastId',
    'parentForecastId',
    'forecastVersion',
    'reportType',
    'countryId',
    'periodStart',
    'periodEnd',
    'publishedAtUtc',
    'contentIntegrityHash',
    'latestOutcome',
    'latestReviewer',
    'latestReviewNotes',
  ];

  const rows = forecasts.map((f) => {
    const latest = verByForecast.get(f.forecastId)?.[0];
    return [
      f.forecastId,
      f.parentForecastId ?? '',
      f.forecastVersion,
      f.reportType,
      f.countryId,
      f.periodStart,
      f.periodEnd,
      f.publishedAtUtc,
      f.contentIntegrityHash,
      latest?.outcome ?? 'unverified',
      latest?.reviewer ?? '',
      latest?.reviewNotes ?? '',
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return [header.join(','), ...rows].join('\n');
}

export function buildMediniBacktestsCsv(backtests: ReadonlyArray<MediniBacktestRun>): string {
  const header = [
    'backtestId',
    'name',
    'countryId',
    'triggerKey',
    'trainStartYear',
    'trainEndYear',
    'testStartYear',
    'testEndYear',
    'testSampleYears',
    'testBaselineFrequency',
    'testPrecision',
    'testRecall',
    'testFalsePositiveRate',
    'executedAtUtc',
  ];

  const rows = backtests.map((bt) =>
    [
      bt.backtestId,
      bt.name,
      bt.countryId,
      bt.triggerKey,
      bt.trainStartYear,
      bt.trainEndYear,
      bt.testStartYear,
      bt.testEndYear,
      bt.testMetrics.sampleYears,
      bt.testMetrics.baselineFrequency ?? '',
      bt.testMetrics.precision ?? '',
      bt.testMetrics.recall ?? '',
      bt.testMetrics.falsePositiveRate ?? '',
      bt.executedAtUtc,
    ]
      .map(escapeCsvCell)
      .join(','),
  );

  return [header.join(','), ...rows].join('\n');
}

export function buildMediniJsonBundle(ctx: MediniReportContext): string {
  return JSON.stringify(
    {
      schema: 'av-medini-research-export-v1',
      generatedAtUtc: ctx.generatedAtUtc ?? new Date().toISOString(),
      countryId: ctx.countryId,
      year: ctx.year,
      settings: ctx.settings,
      verificationSummary: summarizeVerificationLedger(ctx.verifications),
      ruleAudit: ctx.ruleAudit ?? null,
      forecasts: ctx.forecasts,
      verifications: ctx.verifications,
      backtests: ctx.backtests,
    },
    null,
    2,
  );
}

export function triggerTextDownload(filename: string, content: string, mimeType = 'text/plain;charset=utf-8'): boolean {
  if (typeof document === 'undefined' || typeof URL === 'undefined' || typeof Blob === 'undefined') {
    return false;
  }
  const blob = new Blob([content], { type: mimeType });
  const href = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(href), 1500);
  return true;
}

export function printMediniPublicationReport(title = 'AV Medini - Mundane Astrology Research Report'): Promise<PrintTriggerResult> {
  return triggerAppPrint({ title, orientation: 'portrait' });
}
