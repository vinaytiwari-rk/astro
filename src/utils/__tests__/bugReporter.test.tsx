import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BugReportModal } from '../../components/common/BugReportModal';
import { DEFAULT_SETTINGS } from '../../data/cities';
import { LanguageProvider } from '../../i18n/LanguageContext';
import {
  buildBugReportPayload,
  formatBugReportMarkdown,
  sanitizeDiagnosticText,
} from '../bugReporter';

describe('In-App Bug Reporter & Diagnostics Privacy', () => {
  it('redacts tokens, emails, and query strings from diagnostic strings', () => {
    const raw = 'Authorization: Bearer secretToken12345 user@example.com api_key=abc987?dob=1990-01-01';
    const clean = sanitizeDiagnosticText(raw);
    expect(clean).not.toContain('secretToken12345');
    expect(clean).not.toContain('user@example.com');
    expect(clean).not.toContain('abc987');
    expect(clean).not.toContain('dob=1990-01-01');
  });

  it('respects user consent flags and never attaches PII', () => {
    const withoutDiagnostics = buildBugReportPayload({
      category: 'print',
      title: 'Print issue',
      stepsToReproduce: 'Clicked print in Dasha view',
      includeDiagnostics: false,
      includeSettingsMetadata: false,
      currentView: 'dashas',
      language: 'en',
      errorMessage: 'Error token=xyz',
      settings: DEFAULT_SETTINGS,
    });
    expect(withoutDiagnostics.deliveryMode).toBe('local_export_only');
    expect(withoutDiagnostics.diagnostics).toBeUndefined();
    expect(withoutDiagnostics.calculationSettings).toBeUndefined();

    const withConsent = buildBugReportPayload({
      category: 'crash',
      title: 'Crash test',
      stepsToReproduce: 'Open screen',
      includeDiagnostics: true,
      includeSettingsMetadata: true,
      currentView: 'workstation',
      language: 'hi',
      errorMessage: 'Bearer secret123 crashed',
      settings: DEFAULT_SETTINGS,
    });
    expect(withConsent.diagnostics?.sanitizedError).toBe('Bearer [REDACTED] crashed');
    expect(withConsent.calculationSettings?.ayanamsa).toBe(DEFAULT_SETTINGS.ayanamsa);
    const md = formatBugReportMarkdown(withConsent);
    expect(md).toContain('AV Astro Vibe Bug Report');
    expect(md).toContain('Bearer [REDACTED]');
  });

  it('renders localized BugReportModal in English and Hindi', () => {
    const noop = () => {};
    const enHtml = renderToStaticMarkup(
      <LanguageProvider lang="en" setLang={noop}>
        <BugReportModal
          open
          onClose={noop}
          currentView="predictions"
          settings={DEFAULT_SETTINGS}
        />
      </LanguageProvider>
    );
    expect(enHtml).toContain('In-App Bug Reporter');
    expect(enHtml).toContain('Offline / Local Export Mode');

    const hiHtml = renderToStaticMarkup(
      <LanguageProvider lang="hi" setLang={noop}>
        <BugReportModal
          open
          onClose={noop}
          currentView="predictions"
          settings={DEFAULT_SETTINGS}
        />
      </LanguageProvider>
    );
    expect(hiHtml).toContain('त्रुटि रिपोर्ट एवं डायग्नोस्टिक्स');
    expect(hiHtml).toContain('डायग्नोस्टिक्स डाउनलोड करें');
  });
});
