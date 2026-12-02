import { describe, expect, it } from 'vitest';
import { calculateChart, DEFAULT_CALC_SETTINGS } from '../calculator';
import {
  DIAGNOSTIC_DOMAINS,
  evaluateNatalIntegratedOracle,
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

const SAMPLE_NATIVE_2: BirthInput = {
  id: 'oracle-test-native-2',
  name: 'Aarti Verma',
  gender: 'female',
  date: '1994-11-12',
  time: '08:15:00',
  timezone: 'Asia/Kolkata',
  utcOffsetMinutes: 330,
  city: 'New Delhi',
  latitude: 28.6139,
  longitude: 77.209,
};

describe('Natal Chart Integrated Oracle Engine', () => {
  const natalChart1 = calculateChart(SAMPLE_NATIVE_1, DEFAULT_CALC_SETTINGS);
  const natalChart2 = calculateChart(SAMPLE_NATIVE_2, DEFAULT_CALC_SETTINGS);

  it('provides all 23 domains configured with primary houses and divisional charts without Prashna categories', () => {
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

    for (const id of domainIds) {
      const dom = DIAGNOSTIC_DOMAINS.find((d) => d.id === id);
      expect(dom).toBeDefined();
      expect(dom!.labelEn.length).toBeGreaterThan(3);
      expect(dom!.labelHi.length).toBeGreaterThan(3);
      expect(dom!.primaryHouse).toBeGreaterThanOrEqual(1);
      expect(dom!.primaryHouse).toBeLessThanOrEqual(12);
      expect((dom!.category as string)).not.toBe('horary_mysteries');
    }
  });

  it('computes authentic Beeja/Kshetra Sphuta and house Graha Drishti', () => {
    const maleSphuta = calculateBeejaKshetraSphuta(natalChart1);
    expect(maleSphuta.gender).toBe('male');
    expect(maleSphuta.sphutaName).toContain('Beeja Sphuta');

    const femaleSphuta = calculateBeejaKshetraSphuta(natalChart2);
    expect(femaleSphuta.gender).toBe('female');
    expect(femaleSphuta.sphutaName).toContain('Kshetra Sphuta');

    const aspects = getPlanetaryAspectsOnHouse(natalChart1, 5);
    expect(Array.isArray(aspects)).toBe(true);
  });

  it('evaluates full 14-pillar Natal Integrated Oracle cleanly with DD-MM-YYYY spans and zero horary substitution', () => {
    const res = evaluateNatalIntegratedOracle(
      natalChart1,
      'job',
      'Career growth outlook',
      '2026-12-02'
    );

    expect(res.targetDateIso).toBe('2026-12-02');
    expect(res.targetDateDmy).toBe('02-12-2026');
    expect(res.natalSynthesis.d1FoundationEn).toContain(natalChart1.ascendant.signName);
    expect(res.natalSynthesis.vargaD9En).toContain('D9 Navamsha');
    expect(res.natalSynthesis.domainVargaEn).toContain('D10');
    expect(res.natalSynthesis.strengthSummaryEn).toContain('Shadbala');
    expect(res.natalSynthesis.nakshatraDispositorEn).toContain('Dispositor Chain');
    expect(res.timingReport.mdSpanDmy).toMatch(/\d{2}-\d{2}-\d{4}/);
    expect(res.timingReport.adSpanDmy).toMatch(/\d{2}-\d{2}-\d{4}/);
    expect(res.timingReport.pdSpanDmy).toMatch(/\d{2}-\d{2}-\d{4}/);
    expect(res.supportingFactorsEn.length).toBeGreaterThan(0);
    expect(res.obstructionFactorsEn.length).toBeGreaterThan(0);
    expect(res.diagnosticAuditTrail.length).toBeGreaterThanOrEqual(5);
    expect(JSON.stringify(res)).not.toMatch(/Prashna Kundali|Horary Telemetry/i);
  });

  it('produces distinctly different natal results for different native birth charts and flags D10/D60 birth-time sensitivity', () => {
    const r1 = evaluateNatalIntegratedOracle(natalChart1, 'marriage', 'Marriage outlook', '2026-12-02');
    const r2 = evaluateNatalIntegratedOracle(natalChart2, 'marriage', 'Marriage outlook', '2026-12-02');
    expect(r1.natalReport.primaryBhavaLord).not.toBe(r2.natalReport.primaryBhavaLord);

    const rJob = evaluateNatalIntegratedOracle(natalChart1, 'job', 'D10 career check', '2026-12-02');
    expect(['moderate', 'high']).toContain(rJob.natalSynthesis.birthTimeSensitivity.level);
  });
});
