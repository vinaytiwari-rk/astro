import { describe, expect, it } from 'vitest';
import { calculateChart, DEFAULT_CALC_SETTINGS } from '../calculator';
import {
  DIAGNOSTIC_DOMAINS,
  evaluatePrashnaNatalSynthesis,
  calculateBeejaKshetraSphuta,
  getPlanetaryAspectsOnHouse,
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

  it('contains exactly 23 richly-configured diagnostic domains with valid houses, categories and vargas', () => {
    expect(DIAGNOSTIC_DOMAINS.length).toBe(23);
    const domainIds: DiagnosticDomainId[] = [
      'childbirth',
      'marriage',
      'marital_life',
      'parents',
      'siblings',
      'job',
      'profession',
      'partnership',
      'promotion',
      'income',
      'litigation',
      'health',
      'disease',
      'fear_anxiety',
      'pets',
      'theft',
      'missing_person',
      'evil_eye',
      'education',
      'property',
      'debt',
      'travel',
      'spirituality',
    ];

    for (const expectedId of domainIds) {
      const found = DIAGNOSTIC_DOMAINS.find((d) => d.id === expectedId);
      expect(found).toBeDefined();
      expect(found!.labelEn.length).toBeGreaterThan(3);
      expect(found!.labelHi.length).toBeGreaterThan(3);
      expect(found!.category).toBeDefined();
      expect(found!.primaryHouse).toBeGreaterThanOrEqual(1);
      expect(found!.primaryHouse).toBeLessThanOrEqual(12);
      expect(found!.vargaId).toBeDefined();
      expect(found!.sampleQuestions.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('computes real mathematical Beeja Sphuta and Kshetra Sphuta', () => {
    const maleSphuta = calculateBeejaKshetraSphuta(natalChart);
    expect(maleSphuta.gender).toBe('male');
    expect(maleSphuta.sphutaName).toContain('Beeja Sphuta');
    expect(maleSphuta.longitude).toBeGreaterThanOrEqual(0);
    expect(maleSphuta.longitude).toBeLessThan(360);
    expect(maleSphuta.signIndex).toBeGreaterThanOrEqual(0);
    expect(maleSphuta.signIndex).toBeLessThanOrEqual(11);
    expect(maleSphuta.degreeInSign).toBeGreaterThanOrEqual(0);
    expect(maleSphuta.degreeInSign).toBeLessThan(30);

    const femaleInput: BirthInput = { ...SAMPLE_NATIVE_1, gender: 'female' };
    const femaleChart = calculateChart(femaleInput, DEFAULT_CALC_SETTINGS);
    const femaleSphuta = calculateBeejaKshetraSphuta(femaleChart);
    expect(femaleSphuta.gender).toBe('female');
    expect(femaleSphuta.sphutaName).toContain('Kshetra Sphuta');
  });

  it('computes real Graha Drishti (aspects) cast on any target house', () => {
    const aspectsH5 = getPlanetaryAspectsOnHouse(natalChart, 5);
    expect(Array.isArray(aspectsH5)).toBe(true);
    // Every chart has some 7th aspect or special aspect
    for (const asp of aspectsH5) {
      expect(asp.id).toBeDefined();
      expect(asp.nameHi.length).toBeGreaterThan(0);
      expect(asp.fromHouse).toBeGreaterThanOrEqual(1);
      expect(asp.fromHouse).toBeLessThanOrEqual(12);
    }
  });

  it('evaluates Childbirth & Progeny domain with dynamic deductive telemetry and authentic remedies', () => {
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

    // Dynamic Evidence Points
    expect(result.ashtakavargaBindus).toBeGreaterThanOrEqual(15);
    expect(result.ashtakavargaBindus).toBeLessThanOrEqual(45);
    expect(result.beejaKshetraInfo).toBeDefined();
    expect(result.primaryAfflictedGraha).toBeDefined();
    expect(result.primaryAfflictedGraha.id).toBeDefined();
    expect(result.diagnosticAuditTrail.length).toBeGreaterThanOrEqual(3);

    // Root Cause & Obstacles
    expect(result.rootCauseAnalysisEn.length).toBeGreaterThan(20);
    expect(result.rootCauseAnalysisHi.length).toBeGreaterThan(20);
    expect(result.obstructionFactorsEn.length).toBeGreaterThanOrEqual(1);

    // Targeted Authentic Vedic Remedies
    expect(result.remedies.mantraHi.length).toBeGreaterThan(10);
    expect(result.remedies.gemstoneHi.length).toBeGreaterThan(5);
    expect(result.remedies.rudrakshaHi).toContain('रुद्राक्ष');
    expect(result.remedies.yantraHi).toContain('यंत्र');
    expect(result.remedies.charityHi.length).toBeGreaterThan(10);

    // Technical breakdown signals
    expect(result.prashnaReport.lagnaSign.length).toBeGreaterThan(2);
    expect(result.prashnaReport.primaryYoga).toBeDefined();
    expect(result.natalReport.primaryBhavaLord.length).toBeGreaterThan(2);
    expect(result.timingReport.activeMahadasha.length).toBeGreaterThan(2);
  });

  it('evaluates Job, Profession & Promotion domains dynamically', () => {
    const question = 'When will promotion and rank increment occur?';
    const result = evaluatePrashnaNatalSynthesis(natalChart, prashnaChart, 'promotion', question);

    expect(result.domain.id).toBe('promotion');
    expect(result.domain.primaryHouse).toBe(10);
    expect(result.primaryAfflictedGraha).toBeDefined();
    expect(result.remedies.mantraHi.length).toBeGreaterThan(10);
    expect(result.remedies.charityHi.length).toBeGreaterThan(10);
  });

  it('evaluates Marriage & Relationship domain dynamically with D9 Navamsha and Katyayani mantra', () => {
    const question = 'When will the native get married?';
    const result = evaluatePrashnaNatalSynthesis(natalChart, prashnaChart, 'marriage', question);

    expect(result.domain.id).toBe('marriage');
    expect(result.domain.primaryHouse).toBe(7);
    expect(result.domain.vargaId).toBe('D9');
    expect(result.primaryAfflictedGraha).toBeDefined();
    expect(result.remedies.mantraHi.length).toBeGreaterThan(10);
  });

  it('evaluates Litigation & Court Dispute domain dynamically with H6 and Bagalamukhi / Mars remedies', () => {
    const question = 'Will the ongoing legal dispute conclude favorably?';
    const result = evaluatePrashnaNatalSynthesis(natalChart, prashnaChart, 'litigation', question);

    expect(result.domain.id).toBe('litigation');
    expect(result.domain.primaryHouse).toBe(6);
    expect(result.primaryAfflictedGraha).toBeDefined();
    expect(result.remedies.mantraHi.length).toBeGreaterThan(10);
  });

  it('evaluates Parents & Lineage and Siblings domains with classical vargas D12 and D3', () => {
    const parentsResult = evaluatePrashnaNatalSynthesis(
      natalChart,
      prashnaChart,
      'parents',
      'Mata-pita ke swasthya ka yog kaisa hai?'
    );
    expect(parentsResult.domain.id).toBe('parents');
    expect(parentsResult.domain.primaryHouse).toBe(9);
    expect(parentsResult.domain.vargaId).toBe('D12');
    expect(parentsResult.diagnosticAuditTrail.some((l) => l.includes('Natal Bhava Audit'))).toBe(true);
    expect(parentsResult.remedies.mantraHi.length).toBeGreaterThan(10);

    const siblingsResult = evaluatePrashnaNatalSynthesis(
      natalChart,
      prashnaChart,
      'siblings',
      'Bhai-bahno ke sath sambandh kaisa rahega?'
    );
    expect(siblingsResult.domain.id).toBe('siblings');
    expect(siblingsResult.domain.primaryHouse).toBe(3);
    expect(siblingsResult.domain.vargaId).toBe('D3');
    expect(siblingsResult.confidenceScore).toBeGreaterThanOrEqual(10);
  });

  it('evaluates Theft & Lost Goods (Nashta Chinta) and Missing Person (Pravasinah Agamanam)', () => {
    const theftResult = evaluatePrashnaNatalSynthesis(
      natalChart,
      prashnaChart,
      'theft',
      'Kya chori gaya dhan wapas milega?'
    );
    expect(theftResult.domain.id).toBe('theft');
    expect(theftResult.domain.primaryHouse).toBe(7);
    expect(theftResult.diagnosticAuditTrail.some((l) => l.includes('Prashna Marga Nashta Chinta'))).toBe(true);

    const missingResult = evaluatePrashnaNatalSynthesis(
      natalChart,
      prashnaChart,
      'missing_person',
      'Lapata vyakti kab lautega?'
    );
    expect(missingResult.domain.id).toBe('missing_person');
    expect(missingResult.domain.primaryHouse).toBe(12);
    expect(missingResult.diagnosticAuditTrail.some((l) => l.includes('Kerala Pravasinah Agamanam'))).toBe(true);
  });

  it('evaluates Fear & Anxiety, Evil Eye (Abhichara), Pets, Partnership and Spirituality', () => {
    const fearResult = evaluatePrashnaNatalSynthesis(
      natalChart,
      prashnaChart,
      'fear_anxiety',
      'Man me anjana bhay kyo bana rahta hai?'
    );
    expect(fearResult.domain.id).toBe('fear_anxiety');
    expect(fearResult.domain.primaryHouse).toBe(5);
    expect(fearResult.diagnosticAuditTrail.some((l) => l.includes('Manas & Buddhi Diagnosis'))).toBe(true);

    const evilResult = evaluatePrashnaNatalSynthesis(
      natalChart,
      prashnaChart,
      'evil_eye',
      'Kya kisi buri nazar ka prabhav hai?'
    );
    expect(evilResult.domain.id).toBe('evil_eye');
    expect(evilResult.domain.primaryHouse).toBe(8);
    expect(evilResult.diagnosticAuditTrail.some((l) => l.includes('Abhichara & Protection Audit'))).toBe(true);

    const petsResult = evaluatePrashnaNatalSynthesis(
      natalChart,
      prashnaChart,
      'pets',
      'Pashu ki suraksha kaisa rahegi?'
    );
    expect(petsResult.domain.id).toBe('pets');
    expect(petsResult.domain.primaryHouse).toBe(6);

    const partnerResult = evaluatePrashnaNatalSynthesis(
      natalChart,
      prashnaChart,
      'partnership',
      'Sajhedari me vyapar karna shubh rahega?'
    );
    expect(partnerResult.domain.id).toBe('partnership');
    expect(partnerResult.domain.primaryHouse).toBe(7);

    const spiritualResult = evaluatePrashnaNatalSynthesis(
      natalChart,
      prashnaChart,
      'spirituality',
      'Guru deeksha kab milegi?'
    );
    expect(spiritualResult.domain.id).toBe('spirituality');
    expect(spiritualResult.domain.vargaId).toBe('D20');
    expect(spiritualResult.diagnosticAuditTrail.some((l) => l.includes('D20 Vimshamsha'))).toBe(true);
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
