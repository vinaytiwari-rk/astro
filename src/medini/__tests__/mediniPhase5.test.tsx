import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LanguageProvider } from '../../i18n/LanguageContext';
import {
  evaluateMediniClassicalRules,
  mapKurmaSectorFromNakshatra,
} from '../classical/mediniRuleEngine';
import { MediniRuleAuditPanel } from '../components/MediniRuleAuditPanel';
import { MediniRuleAnalysisView } from '../pages/MediniRuleAnalysisView';
import type { ClassicalSamhitaRule, MediniSettings } from '../types';

const IN_SETTINGS: MediniSettings = {
  ayanamsa: 'lahiri',
  nodeMode: 'mean',
  selectedCountryId: 'IN',
  selectedRegionId: null,
  referenceEpochYear: 2026,
};

const US_SETTINGS: MediniSettings = {
  ayanamsa: 'lahiri',
  nodeMode: 'mean',
  selectedCountryId: 'US',
  selectedRegionId: null,
  referenceEpochYear: 2026,
};

describe('AV Medini Phase 5 (Classical Rule Evaluation Engine & Contradiction Audit)', () => {
  it('evaluates all classical rules transparently with matched/unmatched/contradictory audit trails and zero fake percentages', () => {
    const retiredRule: ClassicalSamhitaRule = {
      ruleId: 'RETIRED-TEST-RULE',
      sourceId: 'medini_research_interpretations',
      chapterRef: 'Retired Rule',
      verseRef: 'N/A',
      verifiedTranslation: 'Deprecated rule excluded from active matching',
      explanationEn: 'Retired test rule',
      explanationHi: 'निरस्त',
      conditions: [],
      applicableCategory: 'planetary_movements',
      applicableGeography: 'Global',
      indicatedOutcome: 'None',
      ruleStatus: 'retired',
      reviewer: 'Test',
      sourceReference: 'Test',
    };

    const reportIn = evaluateMediniClassicalRules({
      settings: IN_SETTINGS,
      year: 2026,
      customRules: [retiredRule],
    });
    const reportUs = evaluateMediniClassicalRules({
      settings: US_SETTINGS,
      year: 2026,
    });

    expect(reportIn.evaluations.length).toBeGreaterThanOrEqual(10);
    const retiredEval = reportIn.evaluations.find((e) => e.ruleId === 'RETIRED-TEST-RULE');
    expect(retiredEval?.matchState).toBe('not_matched');

    // Every evaluation must explain matched or unmatched conditions and preserve source metadata
    for (const ev of reportIn.evaluations) {
      expect(ev.sourceBookTitle).toBeTruthy();
      expect(ev.sourceReference).toBeTruthy();
      expect(ev.matchedConditions.length + ev.unmatchedConditions.length + ev.contradictorySignals.length).toBeGreaterThan(0);
    }

    // No fabricated confidence or percentage fields in output
    const serialized = JSON.stringify(reportIn);
    expect(serialized).not.toMatch(/"confidenceScore"|"accuracyPct"/);

    // Different geographic coordinates must compute localized Mesha Ascendant/visibility facts cleanly
    expect(reportIn.countryNameEn).toBe('India');
    expect(reportUs.countryNameEn).toBe('United States');
    expect(reportIn.astronomicalFacts.meshaSankrantiDateDmy).toMatch(/\d{2}-\d{2}-\d{4}/);
  });

  it('maps Kurma-Vibhaga Nakshatra sectors across all 27 Nakshatras cleanly', () => {
    for (let i = 0; i < 27; i++) {
      const sector = mapKurmaSectorFromNakshatra(i);
      expect(sector.en.length).toBeGreaterThan(5);
      expect(sector.hi.length).toBeGreaterThan(5);
    }
  });

  it('renders MediniRuleAuditPanel and MediniRuleAnalysisView cleanly in English and Hindi', () => {
    const report = evaluateMediniClassicalRules({ settings: IN_SETTINGS, year: 2026 });

    const panelEn = renderToStaticMarkup(
      <LanguageProvider lang="en" setLang={() => {}}>
        <MediniRuleAuditPanel report={report} isHi={false} />
      </LanguageProvider>
    );
    expect(panelEn).toContain('Rules Evaluated');
    expect(panelEn).toContain('BS-RAHU-01');

    const geoViewHi = renderToStaticMarkup(
      <LanguageProvider lang="hi" setLang={() => {}}>
        <MediniRuleAnalysisView
          mode="geopolitical"
          settings={IN_SETTINGS}
          experimentalRules={[]}
          onSelectCountry={() => {}}
          isHi={true}
        />
      </LanguageProvider>
    );
    expect(geoViewHi).toContain('भू-राजनीतिक शास्त्रीय नियम मूल्यांकन');
    expect(geoViewHi).toContain('कुल परीक्षित नियम');
  });
});
