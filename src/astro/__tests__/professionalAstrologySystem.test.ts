import { describe, it, expect } from 'vitest';
import { calculateChart } from '../calculator';
import { computeCanonicalMarriageTiming } from '../predictions/canonicalMarriageTiming';
import {
  PROFESSIONAL_DOMAINS,
  computeAstrologerBriefing,
  computeBirthdayYearForecast,
  computeBirthTimeSensitivity,
  computeIntegratedLifeAnalysis,
  computeProfessionalDomainReport,
  correlatePastEvents,
  createEmptyLifeContext,
  derivedHouseNumber,
  evaluateDomainContext,
  type LifeContextProfile,
} from '../professional';

function makeSampleChart(time = '10:30') {
  return calculateChart({
    id: 'test-native-1',
    name: 'Test Native',
    date: '1990-05-15',
    time,
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
    city: 'New Delhi',
  });
}

describe('Professional Multi-Method Astrology System (16 Domains + Life Context)', () => {
  const chart = makeSampleChart();

  it('exposes all 18 independent life domains (incl. Self & Personality, Travel & Migration, Sanyasa)', () => {
    expect(PROFESSIONAL_DOMAINS).toHaveLength(18);
    const ids = PROFESSIONAL_DOMAINS.map((d) => d.id);
    expect(ids).toContain('self-personality');
    expect(ids).toContain('parents');
    expect(ids).toContain('siblings');
    expect(ids).toContain('children');
    expect(ids).toContain('spouse-marriage');
    expect(ids).toContain('friends-social');
    expect(ids).toContain('sexuality-intimacy');
    expect(ids).toContain('home-property');
    expect(ids).toContain('vehicles-luxury');
    expect(ids).toContain('hobbies-interests');
    expect(ids).toContain('marital-affairs');
    expect(ids).toContain('education-intelligence');
    expect(ids).toContain('profession-career');
    expect(ids).toContain('financial-wealth');
    expect(ids).toContain('health-vitality');
    expect(ids).toContain('travel-migration');
    expect(ids).toContain('life-events-timing');
    expect(ids).toContain('sanyasa-renunciation');
  });

  it('computes all 16 domain reports with bilingual 12-section structure and honest pending source verification', () => {
    for (const meta of PROFESSIONAL_DOMAINS) {
      const r = computeProfessionalDomainReport(chart, meta.id, { targetDateIso: '2026-12-26' });
      expect(r.domain.id).toBe(meta.id);
      expect(r.executiveSummary.en.length).toBeGreaterThan(20);
      expect(r.executiveSummary.hi.length).toBeGreaterThan(10);
      expect(r.vedicAnalysis.housesEvaluated.length).toBeGreaterThan(0);
      expect(r.westernAnalysis.houseSystemLabel).toMatch(/Tropical/i);
      expect(r.planetaryEvidence.length).toBeGreaterThan(0);
      expect(r.divisionalEvidence.length).toBeGreaterThan(0);
      expect(r.timingAnalysis.length).toBeGreaterThan(0);
      expect(r.classicalReferences.length).toBeGreaterThan(0);
      // Source verification must be explicitly tracked (verified chapter refs or pending — never blank)
      const totalTracked =
        r.sourceVerificationCounts.sourceVerified +
        r.sourceVerificationCounts.pendingVerification +
        r.sourceVerificationCounts.derivedHeuristic;
      expect(totalTracked).toBeGreaterThan(0);
      expect(r.finalSynthesis.en.length).toBeGreaterThan(15);
      expect(r.limitations.length).toBeGreaterThan(0);
    }
  });

  it('selects classically appropriate divisional charts per domain', () => {
    const parents = computeProfessionalDomainReport(chart, 'parents');
    expect(parents.divisionalEvidence.some((d) => d.varga === 'D12')).toBe(true);
    const siblings = computeProfessionalDomainReport(chart, 'siblings');
    expect(siblings.divisionalEvidence.some((d) => d.varga === 'D3')).toBe(true);
    const children = computeProfessionalDomainReport(chart, 'children');
    expect(children.divisionalEvidence.some((d) => d.varga === 'D7')).toBe(true);
    const marriage = computeProfessionalDomainReport(chart, 'spouse-marriage');
    expect(marriage.divisionalEvidence.some((d) => d.varga === 'D9')).toBe(true);
    const property = computeProfessionalDomainReport(chart, 'home-property');
    expect(property.divisionalEvidence.some((d) => d.varga === 'D4')).toBe(true);
    const vehicles = computeProfessionalDomainReport(chart, 'vehicles-luxury');
    expect(vehicles.divisionalEvidence.some((d) => d.varga === 'D16')).toBe(true);
    const education = computeProfessionalDomainReport(chart, 'education-intelligence');
    expect(education.divisionalEvidence.some((d) => d.varga === 'D24')).toBe(true);
    const career = computeProfessionalDomainReport(chart, 'profession-career');
    expect(career.divisionalEvidence.some((d) => d.varga === 'D10')).toBe(true);
    const wealth = computeProfessionalDomainReport(chart, 'financial-wealth');
    expect(wealth.divisionalEvidence.some((d) => d.varga === 'D2')).toBe(true);
    const health = computeProfessionalDomainReport(chart, 'health-vitality');
    expect(health.divisionalEvidence.some((d) => d.varga === 'D30')).toBe(true);
    const sanyasa = computeProfessionalDomainReport(chart, 'sanyasa-renunciation');
    expect(sanyasa.divisionalEvidence.some((d) => d.varga === 'D20')).toBe(true);
  });

  it('computes derived houses (Bhavat-Bhavam) accurately', () => {
    expect(derivedHouseNumber(9, 9)).toBe(5); // 9th from 9th = H5
    expect(derivedHouseNumber(9, 4)).toBe(12); // 4th from 9th = H12
    expect(derivedHouseNumber(4, 9)).toBe(12); // 9th from 4th = H12
    expect(derivedHouseNumber(4, 4)).toBe(7); // 4th from 4th = H7
    expect(derivedHouseNumber(9, 3)).toBe(11); // 3rd from 9th = H11
    expect(derivedHouseNumber(4, 3)).toBe(6); // 3rd from 4th = H6
  });

  it('reuses canonical marriage timing without duplicating calculation', () => {
    const canonical = computeCanonicalMarriageTiming(chart);
    const report = computeProfessionalDomainReport(chart, 'spouse-marriage', { targetDateIso: '2026-12-26' });
    const jaiminiStr = report.vedicAnalysis.jaiminiNotesEn.join(' ');
    expect(jaiminiStr).toContain(canonical.upapadaLagnaSign);
    expect(jaiminiStr).toContain(canonical.daraKaraka);
    if (canonical.primaryWindow) {
      expect(report.timingAnalysis.some((t) => t.system === 'Canonical Marriage')).toBe(true);
    }
    const hobbies = computeProfessionalDomainReport(chart, 'hobbies-interests');
    expect(hobbies.executiveSummary.en).not.toMatch(/action-oriented aesthetics/i);
  });

  it('flags missing birth time as Insufficient Evidence across domains', () => {
    const noTimeChart = calculateChart({
      id: 'test-no-time',
      name: 'No Time',
      date: '1990-05-15',
      time: '',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      city: 'New Delhi',
    });
    const r = computeProfessionalDomainReport(noTimeChart, 'parents');
    expect(r.birthTimeMissing).toBe(true);
    expect(r.evidenceStrength).toBe('Insufficient Evidence');
  });

  it('enforces ethical guardrails for intimacy, children, health, marital affairs and finance', () => {
    const intimacy = computeProfessionalDomainReport(chart, 'sexuality-intimacy');
    expect(intimacy.limitations.some((l) => /sexual orientation/i.test(l.en))).toBe(true);

    const children = computeProfessionalDomainReport(chart, 'children');
    expect(children.limitations.some((l) => /infertility/i.test(l.en) && /IVF/i.test(l.en))).toBe(true);

    const health = computeProfessionalDomainReport(chart, 'health-vitality');
    expect(health.limitations.some((l) => /NEVER diagnoses diseases/i.test(l.en))).toBe(true);

    const affairs = computeProfessionalDomainReport(chart, 'marital-affairs');
    expect(affairs.limitations.some((l) => /NEVER accuses/i.test(l.en))).toBe(true);

    const wealth = computeProfessionalDomainReport(chart, 'financial-wealth');
    expect(wealth.limitations.some((l) => /probability percentages/i.test(l.en))).toBe(true);
  });

  it('handles all Universal Life Circumstances scenarios cleanly without altering astronomical positions', () => {
    const baseline = computeProfessionalDomainReport(chart, 'parents', {
      lifeContext: { parentalSituations: ['both_alive'] },
    });
    const fatherDec = computeProfessionalDomainReport(chart, 'parents', {
      lifeContext: { parentalSituations: ['father_deceased'] },
    });
    const bothDec = computeProfessionalDomainReport(chart, 'parents', {
      lifeContext: { parentalSituations: ['both_deceased'] },
    });
    const orphan = computeProfessionalDomainReport(chart, 'parents', {
      lifeContext: { parentalSituations: ['orphaned_childhood'] },
    });
    const adopted = computeProfessionalDomainReport(chart, 'parents', {
      lifeContext: { parentalSituations: ['adopted'] },
    });
    const singleParent = computeProfessionalDomainReport(chart, 'parents', {
      lifeContext: { parentalSituations: ['single_parent'] },
    });

    // Astronomical planetary evidence MUST remain identical regardless of life context
    expect(fatherDec.planetaryEvidence).toEqual(baseline.planetaryEvidence);
    expect(bothDec.planetaryEvidence).toEqual(baseline.planetaryEvidence);
    expect(orphan.planetaryEvidence).toEqual(baseline.planetaryEvidence);

    // Context-aware suppression & reframing MUST apply
    expect(fatherDec.contextReport?.flags.fatherDeceased).toBe(true);
    expect(fatherDec.contextReport?.suppressedRules.length).toBeGreaterThan(0);
    expect(bothDec.executiveSummary.en).toMatch(/Both parents reported deceased/i);
    expect(orphan.executiveSummary.en).toMatch(/Non-parental \/ orphan/i);
    expect(adopted.contextReport?.flags.adoptedOrFoster).toBe(true);
    expect(singleParent.contextReport).toBeDefined();

    // Sanyasi & established monastic
    const monasticCtx: LifeContextProfile = {
      spiritualLifestyle: 'established_monastic',
      careerSituation: 'monastic_renunciate',
      maritalSituation: 'celibate_renunciate',
      childrenSituation: 'no_children',
      propertySituation: 'non_material_lifestyle',
    };
    const marriageMonk = computeProfessionalDomainReport(chart, 'spouse-marriage', { lifeContext: monasticCtx });
    expect(marriageMonk.executiveSummary.en).toMatch(/suppressed/i);
    const childrenMonk = computeProfessionalDomainReport(chart, 'children', { lifeContext: monasticCtx });
    expect(childrenMonk.executiveSummary.en).toMatch(/discipleship|mentorship/i);
    const propertyMonk = computeProfessionalDomainReport(chart, 'home-property', { lifeContext: monasticCtx });
    expect(propertyMonk.contextReport?.flags.nonMaterialPriority).toBe(true);

    // Only child
    const sibOnly = computeProfessionalDomainReport(chart, 'siblings', {
      lifeContext: { siblingSituation: 'only_child' },
    });
    expect(sibOnly.executiveSummary.en).toMatch(/Only-child/i);

    // Unknown/undisclosed never treated as No
    const emptyEval = evaluateDomainContext('parents', createEmptyLifeContext());
    expect(emptyEval.unknownOrUndisclosed.length).toBeGreaterThan(0);
    expect(emptyEval.flags.bothParentsDeceased).toBe(false);
    expect(emptyEval.flags.isSanyasiOrMonastic).toBe(false);

    // Conflict detection & temporal history preserved
    const conflictCtx: LifeContextProfile = {
      parentalSituations: ['both_alive', 'father_deceased'],
      timeline: [
        {
          id: 't1',
          category: 'relationship_marital',
          key: 'first_marriage',
          value: 'divorced',
          status: 'historically_applicable',
          tense: 'past',
          startDateIso: '2015-01-01',
          endDateIso: '2019-06-01',
          source: 'user_reported',
        },
        {
          id: 't2',
          category: 'relationship_marital',
          key: 'current_marriage',
          value: 'remarried',
          status: 'currently_applicable',
          tense: 'current',
          startDateIso: '2022-02-01',
          source: 'user_reported',
        },
      ],
    };
    const conflictEval = evaluateDomainContext('parents', conflictCtx);
    expect(conflictEval.conflictsDetected.length).toBeGreaterThan(0);
    expect(conflictEval.consideredCircumstances.some((c) => /temporal life-history/i.test(c.en))).toBe(true);
  });

  it('computes Integrated Life Analysis with Cross-Domain Intelligence across all 18 domains', () => {
    const integrated = computeIntegratedLifeAnalysis(chart, { targetDateIso: '2026-12-26' });
    expect(integrated.domainSummaries).toHaveLength(18);
    expect(integrated.crossDomainTimingHighlights.length).toBeGreaterThan(0);
    expect(integrated.overallOverview.en).toMatch(/18 independent life domains/i);
    expect(integrated.crossDomain).toBeDefined();
    expect(integrated.crossDomain?.lifePhases.length).toBeGreaterThan(0);
    expect(integrated.crossDomain?.relationshipDynamics.length).toBe(4);
    expect(integrated.crossDomain?.potentialVsActual.length).toBe(4);
    expect(integrated.crossDomain?.birthTimeSensitivity.rows.length).toBe(8);
  });

  it('performs real birth-time sensitivity perturbation at ±1, ±2, ±5, ±10 min', () => {
    const sens = computeBirthTimeSensitivity(chart);
    expect(sens.rows.map((r) => r.offsetMinutes)).toEqual([-10, -5, -2, -1, 1, 2, 5, 10]);
    expect(['High', 'Moderate', 'Sensitive']).toContain(sens.overallStability);
  });

  it('correlates voluntarily supplied past events without altering birth data or claiming out-of-sample validation', () => {
    const res = correlatePastEvents(chart, [
      { id: 'e1', dateIso: '2018-06-15', category: 'career', label: 'First job', expectedPlanets: ['Saturn', 'Sun', 'Moon', 'Mars', 'Jupiter', 'Venus', 'Mercury', 'Rahu', 'Ketu'] },
      { id: 'e2', dateIso: 'not-a-date', category: 'other', label: 'Bad date' },
    ]);
    expect(res).toHaveLength(2);
    expect(res[0].activeVimshottariPath).toBeTruthy();
    expect(res[0].matched).toBe(true);
    expect(res[0].limitationEn).toMatch(/NEVER constitutes independent out-of-sample/i);
    expect(res[1].matched).toBeNull();
  });

  it('handles multi-factor combined life circumstances without contradictions', () => {
    const combined: LifeContextProfile = {
      parentalSituations: ['adopted', 'father_deceased'],
      maritalSituation: 'remarried',
      childrenSituation: 'adoptive_parent',
      siblingSituation: 'step_siblings',
      careerSituation: 'business_self_employed',
      propertySituation: 'rented_housing',
      foreignResidence: 'currently_applicable',
      timeline: [
        { id: 'h1', category: 'relationship_marital', key: 'prior', value: 'divorced', status: 'historically_applicable', tense: 'past', startDateIso: '2014-01-01', endDateIso: '2018-01-01', source: 'user_reported' },
        { id: 'h2', category: 'relationship_marital', key: 'now', value: 'remarried', status: 'currently_applicable', tense: 'current', startDateIso: '2021-01-01', source: 'user_reported' },
      ],
    };
    const p = computeProfessionalDomainReport(chart, 'parents', { lifeContext: combined });
    expect(p.contextReport?.flags.adoptedOrFoster).toBe(true);
    expect(p.contextReport?.flags.fatherDeceased).toBe(true);
    expect(p.contextReport?.suppressedRules.length).toBeGreaterThanOrEqual(2);
    expect(p.mainFindings.some((f) => f.id === 'pred-father-history')).toBe(true);
    const c = computeProfessionalDomainReport(chart, 'children', { lifeContext: combined });
    expect(c.contextReport?.consideredCircumstances.some((x) => /Adoptive parenthood/i.test(x.en))).toBe(true);
  });

  it('delivers dynamic chart-driven bilingual PREDICTIONS (not just raw calculations)', () => {
    const otherChart = calculateChart({
      id: 'test-native-2',
      name: 'Other Native',
      date: '1984-11-22',
      time: '04:15',
      latitude: 19.076,
      longitude: 72.8777,
      timezone: 'Asia/Kolkata',
      city: 'Mumbai',
    });
    for (const meta of PROFESSIONAL_DOMAINS) {
      const r1 = computeProfessionalDomainReport(chart, meta.id);
      expect(r1.mainFindings.some((f) => f.id.startsWith('pred-'))).toBe(true);
    }
    const p1 = computeProfessionalDomainReport(chart, 'parents');
    const p2 = computeProfessionalDomainReport(otherChart, 'parents');
    expect(p1.executiveSummary.en).not.toEqual(p2.executiveSummary.en);
    const c1 = computeProfessionalDomainReport(chart, 'profession-career');
    const c2 = computeProfessionalDomainReport(otherChart, 'profession-career');
    expect(c1.executiveSummary.en).not.toEqual(c2.executiveSummary.en);
  });

  it('computes dynamic Astrologer Opening Briefing & Q&A and Today Birthday Solar-Year Forecast', () => {
    const otherChart = calculateChart({
      id: 'test-native-3',
      name: 'Birthday Native',
      date: '1988-12-26',
      time: '09:00',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      city: 'New Delhi',
    });

    const b1 = computeAstrologerBriefing(chart, '2026-12-26');
    const b2 = computeAstrologerBriefing(otherChart, '2026-12-26');
    expect(b1.openingCards).toHaveLength(6);
    expect(b1.qaItems).toHaveLength(9);
    expect(b1.openingCards[0].detailEn).not.toEqual(b2.openingCards[0].detailEn);
    expect(b1.qaItems[1].answerEn).not.toEqual(b2.qaItems[1].answerEn);

    const fNotBd = computeBirthdayYearForecast(chart, '2026-12-26');
    expect(fNotBd.isBirthdayToday).toBe(false);
    expect(fNotBd.transits).toHaveLength(3);
    expect(fNotBd.domainOutlooks.length).toBeGreaterThanOrEqual(5);

    const fIsBd = computeBirthdayYearForecast(otherChart, '2026-12-26');
    expect(fIsBd.isBirthdayToday).toBe(true);
    expect(fIsBd.daysUntilNextBirthday).toBe(0);
    expect(fIsBd.yearThemeEn).not.toEqual(fNotBd.yearThemeEn);
  });
});
