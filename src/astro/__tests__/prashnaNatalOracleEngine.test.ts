import { describe, expect, it } from 'vitest';
import { calculateChart, DEFAULT_CALC_SETTINGS } from '../calculator';
import {
  DIAGNOSTIC_DOMAINS,
  evaluatePrashnaNatalSynthesis,
  type DiagnosticDomainId,
} from '../predictions/prashnaNatalOracleEngine';
import type { BirthInput } from '../types';

const SAMPLE_NATIVE_1: BirthInput = {
  id: 'oracle-test-native-1',
  name: 'Vivek Sharma',
  gender: 'male',
  date: '1989-07-22',
  time: '19:50:00',
  timezone: 'Asia/Kolkata',
  utcOffsetMinutes: 330,
  city: 'Bhopal',
  latitude: 23.2599,
  longitude: 77.4126,
};

const SAMPLE_PRASHNA_QUERY_MOMENT: BirthInput = {
  id: 'oracle-test-prashna-1',
  name: 'Prashna Query Moment',
  gender: 'female',
  date: '2026-11-30',
  time: '14:30:00',
  timezone: 'Asia/Kolkata',
  utcOffsetMinutes: 330,
  city: 'New Delhi',
  latitude: 28.6139,
  longitude: 77.209,
};

describe('Unified Prashna + Natal Hybrid Diagnostic Oracle Engine', () => {
  const natalChart = calculateChart(SAMPLE_NATIVE_1, DEFAULT_CALC_SETTINGS);
  const prashnaChart = calculateChart(SAMPLE_PRASHNA_QUERY_MOMENT, DEFAULT_CALC_SETTINGS);

  it('contains exactly 14 richly-configured diagnostic domains with valid houses and vargas', () => {
    expect(DIAGNOSTIC_DOMAINS.length).toBe(14);
    const domainIds: DiagnosticDomainId[] = [
      'childbirth',
      'marriage',
      'marital_life',
      'job',
      'profession',
      'income',
      'promotion',
      'litigation',
      'health',
      'disease',
      'education',
      'property',
      'debt',
      'travel',
    ];

    for (const expectedId of domainIds) {
      const found = DIAGNOSTIC_DOMAINS.find((d) => d.id === expectedId);
      expect(found).toBeDefined();
      expect(found!.labelEn.length).toBeGreaterThan(3);
      expect(found!.labelHi.length).toBeGreaterThan(3);
      expect(found!.primaryHouse).toBeGreaterThanOrEqual(1);
      expect(found!.primaryHouse).toBeLessThanOrEqual(12);
      expect(found!.vargaId).toBeDefined();
      expect(found!.sampleQuestions.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('evaluates Childbirth & Progeny domain with Beeja/Kshetra sphuta, D7, and authentic remedies', () => {
    const question = 'Is jatak ki pehli santan kab hogi?';
    const result = evaluatePrashnaNatalSynthesis(natalChart, prashnaChart, 'childbirth', question);

    expect(result.domain.id).toBe('childbirth');
    expect(result.question).toBe(question);
    expect(['Direct Success', 'Favorable with Effort', 'Delayed Fruition', 'Challenging / Obstacles']).toContain(
      result.verdictOutcome
    );
    expect(result.confidenceScore).toBeGreaterThanOrEqual(10);
    expect(result.confidenceScore).toBeLessThanOrEqual(100);

    // Realistic Timing Window
    expect(result.estimatedTiming.length).toBeGreaterThan(5);
    expect(result.estimatedTimingHi.length).toBeGreaterThan(5);

    // Root Cause & Obstacles
    expect(result.rootCauseAnalysisEn.length).toBeGreaterThan(20);
    expect(result.rootCauseAnalysisHi.length).toBeGreaterThan(20);
    expect(result.obstructionFactorsEn.length).toBeGreaterThanOrEqual(1);

    // Targeted Authentic Vedic Remedies
    expect(result.remedies.mantraHi).toContain('संतान गोपाल');
    expect(result.remedies.gemstoneEn).toContain('Yellow Sapphire');
    expect(result.remedies.rudrakshaHi).toContain('रुद्राक्ष');
    expect(result.remedies.yantraHi).toContain('यंत्र');
    expect(result.remedies.charityHi.length).toBeGreaterThan(10);
    expect(result.remedies.observanceHi).toContain('गुरुवार');

    // Technical breakdown signals
    expect(result.prashnaReport.lagnaSign.length).toBeGreaterThan(2);
    expect(result.prashnaReport.primaryYoga).toBeDefined();
    expect(result.natalReport.primaryBhavaLord.length).toBeGreaterThan(2);
    expect(result.timingReport.activeMahadasha.length).toBeGreaterThan(2);
  });

  it('evaluates Job, Profession & Promotion domains with H10 and solar/saturnian remedial pacifications', () => {
    const question = 'When will promotion and rank increment occur?';
    const result = evaluatePrashnaNatalSynthesis(natalChart, prashnaChart, 'promotion', question);

    expect(result.domain.id).toBe('promotion');
    expect(result.domain.primaryHouse).toBe(10);
    expect(result.remedies.mantraHi).toContain('आदित्य');
    expect(result.remedies.gemstoneHi).toContain('माणिक्य');
    expect(result.remedies.rudrakshaHi).toContain('12 मुखी');
    expect(result.remedies.charityHi).toContain('रविवार');
  });

  it('evaluates Marriage & Relationship domain with H7, Venusian dignity, and Katyayani mantra', () => {
    const question = 'When will the native get married?';
    const result = evaluatePrashnaNatalSynthesis(natalChart, prashnaChart, 'marriage', question);

    expect(result.domain.id).toBe('marriage');
    expect(result.domain.primaryHouse).toBe(7);
    expect(result.domain.vargaId).toBe('D9');
    expect(result.remedies.mantraHi).toContain('कात्यायनी');
    expect(result.remedies.rudrakshaHi).toContain('गौरी-शंकर');
    expect(result.remedies.charityHi).toContain('शुक्रवार');
  });

  it('evaluates Litigation & Court Dispute domain with H6, Mars/Rahu, and Bagalamukhi remedies', () => {
    const question = 'Will the ongoing legal dispute conclude favorably?';
    const result = evaluatePrashnaNatalSynthesis(natalChart, prashnaChart, 'litigation', question);

    expect(result.domain.id).toBe('litigation');
    expect(result.domain.primaryHouse).toBe(6);
    expect(result.remedies.mantraHi).toContain('बगलामुखी');
    expect(result.remedies.gemstoneHi).toContain('मूंगा');
    expect(result.remedies.charityHi).toContain('मंगलवार');
    expect(result.remedies.observanceHi).toContain('हनुमान');
  });

  it('executes instantaneously in sub-second local computation', () => {
    const start = performance.now();
    for (let i = 0; i < 20; i++) {
      evaluatePrashnaNatalSynthesis(natalChart, prashnaChart, 'childbirth', 'Santan kab hogi');
      evaluatePrashnaNatalSynthesis(natalChart, prashnaChart, 'marriage', 'Vivah kab hoga');
      evaluatePrashnaNatalSynthesis(natalChart, prashnaChart, 'job', 'Naukri kab milegi');
    }
    const elapsed = performance.now() - start;
    // 60 evaluations should finish well under 500ms
    expect(elapsed).toBeLessThan(500);
  });
});
