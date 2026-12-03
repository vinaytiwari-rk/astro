import { describe, expect, it } from 'vitest';
import { MEDINI_TECHNIQUE_REGISTRY } from '../registry/techniqueRegistry';
import {
  computeHellenisticReport,
  computeMedievalEclipseReport,
  computePersianArabicReport,
} from '../traditions/persianHellenisticEngine';
import { computeMultiSystemConsensus } from '../traditions/multiSystemConsensusEngine';

describe('Medini Multi-Tradition Engine & Technique Registry', () => {
  it('MEDINI_TECHNIQUE_REGISTRY has unique IDs and complete source-validation metadata', () => {
    expect(MEDINI_TECHNIQUE_REGISTRY.length).toBeGreaterThanOrEqual(7);
    const ids = MEDINI_TECHNIQUE_REGISTRY.map((e) => e.techniqueId);
    expect(new Set(ids).size).toBe(ids.length);

    for (const entry of MEDINI_TECHNIQUE_REGISTRY) {
      expect(entry.techniqueId.length).toBeGreaterThan(3);
      expect(entry.name.length).toBeGreaterThan(3);
      expect(entry.book.length).toBeGreaterThan(3);
      expect(entry.formula.length).toBeGreaterThan(3);
      expect(entry.limitations.length).toBeGreaterThan(5);
      expect(['implemented', 'partial', 'pending_research']).toContain(entry.implementationStatus);
    }
  });

  it('computeHellenisticReport produces triplicity, Ptolemy regional focus, and stations', () => {
    const report = computeHellenisticReport({
      year: 2026,
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      offsetMinutes: 330,
    });
    expect(report.year).toBe(2026);
    expect(['Fire', 'Earth', 'Air', 'Water']).toContain(report.triplicityDominant);
    expect(report.ptolemyRegionFocusEn.length).toBeGreaterThan(10);
    expect(report.summaryEn.length).toBeGreaterThan(15);
    expect(report.summaryHi.length).toBeGreaterThan(10);
  });

  it('computePersianArabicReport computes Aries Ingress ascendant, Lord of the Year, and Great Conjunction era', () => {
    const report = computePersianArabicReport({
      year: 2026,
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      offsetMinutes: 330,
    });
    expect(report.year).toBe(2026);
    expect(report.ariesAscendantSign.length).toBeGreaterThan(2);
    expect(report.lordOfTheYear.length).toBeGreaterThan(2);
    expect(report.kingSignificator.length).toBeGreaterThan(2);
    expect(report.peopleSignificator.length).toBeGreaterThan(2);
    expect(report.activeTriplicityEra.length).toBeGreaterThan(4);
    expect(Number.isFinite(report.jupiterSaturnDeg)).toBe(true);
  });

  it('computeMedievalEclipseReport evaluates 2026 eclipses with Chaldean decan rulers', () => {
    const report = computeMedievalEclipseReport({
      year: 2026,
      latitude: 28.6139,
      longitude: 77.209,
      offsetMinutes: 330,
    });
    expect(report.year).toBe(2026);
    expect(report.eclipses.length).toBeGreaterThanOrEqual(2);
    for (const ec of report.eclipses) {
      expect(['solar_eclipse', 'lunar_eclipse']).toContain(ec.kind);
      expect([1, 2, 3]).toContain(ec.decanateNumber);
      expect(ec.lillyDurationEffect.length).toBeGreaterThan(5);
      expect(ec.bonattiNoteEn.length).toBeGreaterThan(5);
    }
    expect(report.firdariaNoteExperimental.toLowerCase()).toContain('experimental');
  });

  it('computeMultiSystemConsensus returns 5 independent traditions and transparent convergence/divergence', () => {
    const consensus = computeMultiSystemConsensus({
      year: 2026,
      utcMs: Date.UTC(2026, 3, 15, 6, 0, 0),
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      offsetMinutes: 330,
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
    });

    expect(consensus.traditionOutputs).toHaveLength(5);
    const ids = consensus.traditionOutputs.map((t) => t.traditionId);
    expect(ids).toEqual([
      'indian_samhita',
      'hellenistic_ptolemaic',
      'persian_arabic',
      'medieval_european',
      'modern_western',
    ]);
    for (const t of consensus.traditionOutputs) {
      expect(['caution', 'mixed', 'constructive']).toContain(t.stance);
      expect(t.headlineEn.length).toBeGreaterThan(5);
      expect(t.detailsEn.length).toBeGreaterThan(5);
    }

    expect(consensus.commonThemesEn.length).toBeGreaterThanOrEqual(1);
    expect(consensus.conflictingIndicationsEn.length).toBeGreaterThanOrEqual(1);
    expect(consensus.experimentalNotesEn.length).toBeGreaterThanOrEqual(1);
  });
});
