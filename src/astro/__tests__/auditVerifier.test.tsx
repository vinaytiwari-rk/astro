import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { runChartCalculationAudit } from '../auditVerifier';
import { calculateChart } from '../calculator';
import { CalculationAuditView } from '../../components/research/CalculationAuditView';
import { KundliComparisonView } from '../../components/research/KundliComparisonView';
import { KundaliBookletModal } from '../../components/KundaliBookletModal';
import { DEFAULT_SETTINGS } from '../../data/cities';
import type { BirthInput } from '../types';
import { LanguageProvider } from '../../i18n/LanguageContext';

const SAMPLE_PROFILE: BirthInput = {
  id: 'audit-sample-1',
  name: 'Audit Sample Native',
  gender: 'male',
  date: '1991-08-18',
  time: '09:15:00',
  city: 'New Delhi',
  country: 'India',
  latitude: 28.6139,
  longitude: 77.209,
  timezone: 'Asia/Kolkata',
};

describe('Calculation Audit Center, Comparison Studio & Report Builder (Part H)', () => {
  const chart = calculateChart(SAMPLE_PROFILE, DEFAULT_SETTINGS);

  it('passes all canonical mathematical and astronomical invariants in runChartCalculationAudit', () => {
    const audit = runChartCalculationAudit(chart, '2026-06-15');
    expect(audit.overallStatus).toBe('PASS');
    expect(audit.invariants.every((i) => i.status === 'PASS')).toBe(true);
    expect(audit.planetRows.every((r) => r.status === 'PASS')).toBe(true);
    expect(audit.bavTotals.every((b) => b.status === 'PASS')).toBe(true);
    expect(audit.transitBodies.length).toBeGreaterThanOrEqual(9);
  });

  it('renders CalculationAuditView and KundliComparisonView cleanly in English and Hindi', () => {
    const noop = () => {};
    const secondInput = { ...SAMPLE_PROFILE, id: 'compare-2', name: 'Sample Two', date: '1993-07-21' };

    const auditHtml = renderToStaticMarkup(
      <LanguageProvider lang="hi" setLang={noop}>
        <CalculationAuditView chart={chart} onNavigate={noop} />
      </LanguageProvider>
    );
    expect(auditHtml).toContain('ज्योतिषीय गणना ऑडिट केंद्र');
    expect(auditHtml).toContain('337');

    const compHtml = renderToStaticMarkup(
      <LanguageProvider lang="en" setLang={noop}>
        <KundliComparisonView
          chart={chart}
          activeInput={SAMPLE_PROFILE}
          profiles={[SAMPLE_PROFILE, secondInput]}
          settings={DEFAULT_SETTINGS}
          onNavigate={noop}
        />
      </LanguageProvider>
    );
    expect(compHtml).toContain('Kundli Comparison Studio');
    expect(compHtml).toContain('Angular');

    const bookletHtml = renderToStaticMarkup(
      <LanguageProvider lang="en" setLang={noop}>
        <KundaliBookletModal
          open
          onClose={noop}
          chart={chart}
          chartStyle="north"
          language="en"
        />
      </LanguageProvider>
    );
    expect(bookletHtml).toContain('Report Presets');
    expect(bookletHtml).toContain('Charts &amp; Dasha Focus');
  });
});
