import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { AvMobileAppShell } from '../../components/layout/AvMobileAppShell';
import { calculateChart } from '../calculator';
import { computePalmistryReading, type PalmistryAnswers } from '../palmistryEngine';
import { analyzeAllPalmLinesDeep } from '../palmistryClassicalRules';

describe('Track E — Mobile Restructure, Palmistry CV & Graphology Overhaul Validation', () => {
  it('renders native mobile bottom navigation with Home, Kundali, Predictions, Dasha, More', () => {
    const activeInput = {
      id: 't1',
      name: 'Test Native',
      date: '1990-05-15',
      time: '09:30:00',
      city: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
    };
    const chart = calculateChart(activeInput);

    const noop = () => {};
    const htmlEn = renderToStaticMarkup(
      <LanguageProvider lang="en" setLang={noop}>
        <AvMobileAppShell
          currentView="home"
          chart={chart}
          activeInput={activeInput}
          profiles={[activeInput]}
          rectifySeconds={0}
          onNavigate={noop}
          onSelectProfile={noop}
          onOpenEditor={noop}
          onNewKundli={noop}
          onOpenBooklet={noop}
          onOpenSettings={noop}
          onOpenDrawer={noop}
          onStepBirthSeconds={noop}
          onResetRectify={noop}
          onCommitRectify={noop}
        />
      </LanguageProvider>
    );
    expect(htmlEn).toContain('Home');
    expect(htmlEn).toContain('Kundli');
    expect(htmlEn).toContain('Predictions');
    expect(htmlEn).toContain('Dasha');
    expect(htmlEn).toContain('More');

    const htmlHi = renderToStaticMarkup(
      <LanguageProvider lang="hi" setLang={noop}>
        <AvMobileAppShell
          currentView="predictions"
          chart={chart}
          activeInput={activeInput}
          profiles={[activeInput]}
          rectifySeconds={0}
          onNavigate={noop}
          onSelectProfile={noop}
          onOpenEditor={noop}
          onNewKundli={noop}
          onOpenBooklet={noop}
          onOpenSettings={noop}
          onOpenDrawer={noop}
          onStepBirthSeconds={noop}
          onResetRectify={noop}
          onCommitRectify={noop}
        />
      </LanguageProvider>
    );
    expect(htmlHi).toContain('होम');
    expect(htmlHi).toContain('कुंडली');
    expect(htmlHi).toContain('फलादेश');
    expect(htmlHi).toContain('दशा');
    expect(htmlHi).toContain('और');
  });

  it('Palmistry: removes deterministic lifespan/death claims from Life Line and Manibandha readings', () => {
    const answers: PalmistryAnswers = {
      activeHand: 'right',
      handType: 'earth',
      lifeLine: 'deep_long',
      heartLine: 'between_jupiter_saturn',
      headLine: 'sloping_moon',
      fateLine: 'from_wrist_to_saturn',
      sunLine: 'prominent_deep',
      mountVenusJupiter: 'both_prominent',
      marriageLine: 'single_deep',
    };

    const reading = computePalmistryReading(answers);
    expect(reading.healthAndVitalityIndexEn).not.toContain('full long lifespan');
    expect(reading.healthAndVitalityIndexEn).toContain('not a medical or lifespan prediction');
    expect(reading.healthAndVitalityIndexHi).not.toContain('८० से ९०+ वर्ष');

    const deepLines = analyzeAllPalmLinesDeep(answers, 'joined_life', false, 3);
    const manibandha = deepLines[deepLines.length - 1];
    expect(manibandha.detailHi).not.toContain('28–');
    expect(manibandha.detailHi).toContain('आयु-निर्धारण नहीं है');
  });
});
