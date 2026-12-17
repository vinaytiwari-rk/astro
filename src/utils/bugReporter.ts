import type { CalcSettings } from '../astro/types';
import { getMissingTranslations } from '../i18n/translations';
import { APP_VERSION } from '../version';

export type BugCategory =
  | 'calculation'
  | 'ui'
  | 'translation'
  | 'print'
  | 'crash'
  | 'other';

export interface BugReportDraft {
  category: BugCategory;
  title: string;
  stepsToReproduce: string;
  includeDiagnostics: boolean;
  includeSettingsMetadata: boolean;
  currentView: string;
  language: string;
  errorMessage?: string;
  componentStack?: string;
  settings?: CalcSettings;
}

export interface BugReportPayload {
  schemaVersion: '1.0';
  appName: 'AV Astro Vibe';
  appVersion: string;
  generatedAtIso: string;
  category: BugCategory;
  title: string;
  stepsToReproduce: string;
  language: string;
  currentView: string;
  deliveryMode: 'local_export_only';
  diagnostics?: {
    platform: string;
    sanitizedError?: string;
    sanitizedStack?: string;
    missingTranslations: string[];
  };
  calculationSettings?: Pick<
    CalcSettings,
    'ayanamsa' | 'houseSystem' | 'nodeMode' | 'dashaYearType' | 'karakaCount' | 'chartStyle'
  >;
}


/**
 * Redacts potential secrets, tokens, emails, and query strings from diagnostic text.
 */
export function sanitizeDiagnosticText(raw: string | undefined): string {
  if (!raw) return '';
  return raw
    .replace(/Bearer\s+[A-Za-z0-9._~+/-]+=*/gi, 'Bearer [REDACTED]')
    .replace(/(api[_-]?key|token|secret|password|auth)\s*[:=]\s*[^\s,;]+/gi, '$1=[REDACTED]')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[REDACTED_EMAIL]')
    .replace(/\?(?:[^#\s]*)/g, '?[REDACTED_QUERY]')
    .slice(0, 1200);
}

export function buildBugReportPayload(draft: BugReportDraft): BugReportPayload {
  const payload: BugReportPayload = {
    schemaVersion: '1.0',
    appName: 'AV Astro Vibe',
    appVersion: APP_VERSION,
    generatedAtIso: new Date().toISOString(),
    category: draft.category,
    title: sanitizeDiagnosticText(draft.title.trim()) || 'Untitled Issue Report',
    stepsToReproduce: sanitizeDiagnosticText(draft.stepsToReproduce.trim()),
    language: draft.language,
    currentView: draft.currentView,
    deliveryMode: 'local_export_only',
  };

  if (draft.includeDiagnostics) {
    const navPlatform =
      typeof navigator !== 'undefined' && navigator.userAgent
        ? sanitizeDiagnosticText(navigator.userAgent).slice(0, 180)
        : 'Unknown Runtime';
    payload.diagnostics = {
      platform: navPlatform,
      sanitizedError: draft.errorMessage ? sanitizeDiagnosticText(draft.errorMessage) : undefined,
      sanitizedStack: draft.componentStack ? sanitizeDiagnosticText(draft.componentStack) : undefined,
      missingTranslations: getMissingTranslations().slice(0, 40),
    };
  }

  if (draft.includeSettingsMetadata && draft.settings) {
    payload.calculationSettings = {
      ayanamsa: draft.settings.ayanamsa,
      houseSystem: draft.settings.houseSystem,
      nodeMode: draft.settings.nodeMode,
      dashaYearType: draft.settings.dashaYearType,
      karakaCount: draft.settings.karakaCount,
      chartStyle: draft.settings.chartStyle,
    };
  }

  return payload;
}

export function formatBugReportMarkdown(payload: BugReportPayload): string {
  const lines: string[] = [
    `# AV Astro Vibe Bug Report`,
    `- **Version:** ${payload.appVersion}`,
    `- **Category:** ${payload.category}`,
    `- **Language:** ${payload.language}`,
    `- **View:** ${payload.currentView}`,
    `- **Generated:** ${payload.generatedAtIso}`,
    '',
    `## Summary`,
    payload.title,
    '',
    `## Steps to Reproduce`,
    payload.stepsToReproduce || '(Not specified)',
  ];

  if (payload.calculationSettings) {
    lines.push(
      '',
      `## Calculation Settings (Non-Identifying)`,
      `- Ayanamsa: ${payload.calculationSettings.ayanamsa}`,
      `- House System: ${payload.calculationSettings.houseSystem}`,
      `- Node Mode: ${payload.calculationSettings.nodeMode}`,
      `- Dasha Year: ${payload.calculationSettings.dashaYearType}`,
      `- Chara Karakas: ${payload.calculationSettings.karakaCount}`,
      `- Chart Style: ${payload.calculationSettings.chartStyle}`
    );
  }

  if (payload.diagnostics) {
    lines.push(
      '',
      `## Diagnostics`,
      `- Platform: ${payload.diagnostics.platform}`,
      `- Missing i18n keys (${payload.diagnostics.missingTranslations.length}): ${
        payload.diagnostics.missingTranslations.join(', ') || 'None'
      }`
    );
    if (payload.diagnostics.sanitizedError) {
      lines.push(`- Error: \`${payload.diagnostics.sanitizedError}\``);
    }
    if (payload.diagnostics.sanitizedStack) {
      lines.push('```', payload.diagnostics.sanitizedStack, '```');
    }
  }

  return lines.join('\n');
}

export function downloadBugReportJson(payload: BugReportPayload): void {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return;
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `av-astro-vibe-diagnostics-${payload.generatedAtIso.slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
