import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import { findActiveDashaPath } from '../dasha';
import { detectClassicalYogas } from '../predictions/classicalYogasKb';
import { generatePredictionReport } from '../predictions/engine';
import { computeFamilyAndChildhood } from '../predictions/familyDoshas';
import { computeGeneralPrediction } from '../predictions/generalPrediction';
import {
  isRegisteredRuleId,
  PREDICTION_RULE_REGISTRY,
  validateProvenanceIntegrity,
} from '../predictions/predictionRuleRegistry';
import { getPropheticPlanetReading } from '../predictions/propheticPlanetPredictor';
import type { ChartData } from '../types';

const BASE_BIRTH = {
  id: 'val-base',
  name: 'Validation Chart',
  date: '1990-05-15',
  time: '09:30:00',
  city: 'New Delhi',
  latitude: 28.6139,
  longitude: 77.209,
  timezone: 'Asia/Kolkata',
};

describe('PR #13 — Second & Final Independent Validation (Sections 1–8)', () => {
  it('1 & 7. Classical Yoga Dasha Activation computes full MD/AD/PD windows across all phases and distinguishes current, upcoming & historical', () => {
    const chart = calculateChart(BASE_BIRTH);
    const refMs = Date.parse('2026-12-24T06:30:00.000Z');
    const yogas = detectClassicalYogas(chart, refMs);
    expect(yogas.length).toBeGreaterThan(0);

    for (const y of yogas) {
      if (y.bhangaVerificationStatus === 'verified') {
        expect(['Full', 'Partial', 'Bhanga']).toContain(y.bhangaStatus);
        expect((y.bhangaRuleEvidence?.length ?? 0)).toBeGreaterThan(0);
      } else {
        expect(y.bhangaStatus).toBeUndefined();
        expect(['participant_gate_only', 'unverified']).toContain(y.bhangaVerificationStatus);
      }
      expect(y.bhangaClassicalSource).toBeTruthy();
      expect(y.bhangaVerificationNoteEn).toBeTruthy();
      if (y.bhangaVerificationStatus === 'participant_gate_only') {
        expect((y.bhangaRuleEvidence?.length ?? 0)).toBeGreaterThan(0);
      }
      expect(['active_now', 'upcoming', 'historical_only']).toContain(y.dashaActivationStatus);
      expect(y.dashaActivation).not.toContain('Activates during Antardasha/Pratyantardasha of');
      const periods = y.dashaPeriods ?? [];
      expect(periods.length).toBeGreaterThan(0);
      expect(periods.some((p) => p.level === 'AD')).toBe(true);
      expect(periods.some((p) => p.level === 'PD')).toBe(true);
      // PD evaluation must NOT be limited to the currently active AD: expect both past and future PDs
      expect(periods.some((p) => p.level === 'PD' && p.phase === 'future')).toBe(true);
      expect(periods.some((p) => p.level === 'PD' && p.phase === 'past')).toBe(true);
      for (const dp of periods) {
        expect(dp.startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(dp.endDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(['current', 'future', 'past']).toContain(dp.phase);
      }
    }

    // Regression: PD-only participation (neither parent MD nor AD lord participates in the Yoga)
    const pdOnlyYoga = yogas.find((y) =>
      (y.dashaPeriods ?? []).some((p) => {
        if (p.level !== 'PD') return false;
        const [mdLord, adLord, pdLord] = p.lord.split('/');
        return !y.planets.includes(mdLord!) && !y.planets.includes(adLord!) && y.planets.includes(pdLord!);
      })
    );
    expect(pdOnlyYoga).toBeDefined();

    // Far-future reference after all 120y timeline ends -> must report historical_only, never active/verified
    const lastMdEnd = chart.vimshottari[chart.vimshottari.length - 1]!.endMs;
    const postTimelineYogas = detectClassicalYogas(chart, lastMdEnd + 86_400_000 * 365);
    for (const y of postTimelineYogas) {
      expect(y.dashaActivationStatus).toBe('historical_only');
      expect(y.dashaActivation).toContain('Historical Activation Only');
    }

    // Missing Dasha -> explicit unavailable status (never manufactured)
    const noDashaChart: ChartData = { ...chart, vimshottari: [] };
    const noDashaYogas = detectClassicalYogas(noDashaChart, refMs);
    for (const y of noDashaYogas) {
      expect(y.dashaActivationStatus).toBe('unavailable');
      expect(y.dashaActivation).toContain('Unavailable');
    }

    // Missing D9 -> explicit unavailable Bhanga status & D9 unavailability recorded
    const noD9Chart = { ...chart, divisionalCharts: {} } as unknown as ChartData;
    const noD9Yogas = detectClassicalYogas(noD9Chart, refMs);
    expect(noD9Yogas[0]?.bhangaStatus).toBeUndefined();
    expect(noD9Yogas[0]?.bhangaVerificationStatus).toBe('unavailable');
    expect(noD9Yogas[0]?.bhangaClassicalSource).toContain('Unavailable');
    expect(noD9Yogas[0]?.bhangaVerificationNoteEn).toContain('Unavailable');
    expect(noD9Yogas[0]?.contradictoryIndications?.some((c) => c.includes('D9 Navamsha data unavailable'))).toBe(true);
  });

  it('2 & 3. Prediction Rule Registry & executedRules integrity: all provenances pass and deliberate tampering fails', () => {
    const chart = calculateChart(BASE_BIRTH);
    const report = generatePredictionReport(chart, '2026-12-24');

    const allProvenances = [
      ...report.lifeDomains.map((d) => d.provenance!),
      ...report.planetPlacements.map((p) => p.provenance!),
      report.dashaForecast.provenance!,
      report.transitForecast.provenance!,
      ...report.divisionalPredictions.map((v) => v.provenance!),
    ];

    for (const prov of allProvenances) {
      const check = validateProvenanceIntegrity(prov);
      expect(check.valid, `Provenance failed for ${prov.predictionId}: ${check.errors.join('; ')}`).toBe(true);
      for (const rid of prov.ruleIds) {
        expect(isRegisteredRuleId(rid)).toBe(true);
      }
      for (const er of prov.executedRules ?? []) {
        expect(er.kind).toBe(PREDICTION_RULE_REGISTRY[er.ruleId].kind);
      }
    }

    // Negative integrity tests: all 5 strict 1:1 failure modes must fail validation
    const sampleProv = structuredClone(report.planetPlacements[0]!.provenance!);

    // 1. Duplicate ruleIds
    const dupRuleIdsProv = {
      ...sampleProv,
      ruleIds: [...sampleProv.ruleIds, sampleProv.ruleIds[0]!],
    };
    const dupRuleIdsCheck = validateProvenanceIntegrity(dupRuleIdsProv);
    expect(dupRuleIdsCheck.valid).toBe(false);
    expect(dupRuleIdsCheck.errors.some((e) => e.includes('Duplicate ruleId in ruleIds'))).toBe(true);

    // 2. Duplicate executedRules records
    const dupExecProv = {
      ...sampleProv,
      executedRules: [...sampleProv.executedRules!, sampleProv.executedRules![0]!],
    };
    const dupExecCheck = validateProvenanceIntegrity(dupExecProv);
    expect(dupExecCheck.valid).toBe(false);
    expect(dupExecCheck.errors.some((e) => e.includes('Duplicate executedRules record'))).toBe(true);

    // 3. Extra executedRules record not listed in ruleIds
    const extraExecProv = {
      ...sampleProv,
      executedRules: [
        ...sampleProv.executedRules!,
        {
          ruleId: 'DASHA_VIMSHOTTARI_PATH',
          kind: 'executed' as const,
          outcome: 'passed' as const,
          evidence: 'Unlisted extra rule record',
        },
      ],
    };
    const extraExecCheck = validateProvenanceIntegrity(extraExecProv);
    expect(extraExecCheck.valid).toBe(false);
    expect(extraExecCheck.errors.some((e) => e.includes('Extra executedRules record not listed in ruleIds'))).toBe(true);

    // 4. Missing executedRules record
    const removedRecordProv = {
      ...sampleProv,
      executedRules: sampleProv.executedRules!.slice(1),
    };
    const missingCheck = validateProvenanceIntegrity(removedRecordProv);
    expect(missingCheck.valid).toBe(false);
    expect(missingCheck.errors.some((e) => e.includes('Missing executedRules record'))).toBe(true);

    // 5. Incorrect rule kind (interpretive template labelled as executed)
    const mislabelledTemplateProv = {
      ...sampleProv,
      executedRules: sampleProv.executedRules!.map((r) =>
        r.ruleId === 'GRAHA_BHAVA_TEMPLATE' ? { ...r, kind: 'executed' as const } : r
      ),
    };
    const mislabelCheck = validateProvenanceIntegrity(mislabelledTemplateProv);
    expect(mislabelCheck.valid).toBe(false);
    expect(mislabelCheck.errors.some((e) => e.includes('must never be labelled as executed'))).toBe(true);

    // Combined provenance sourceVerified must be false whenever any included rule has sourceVerified: false
    expect(report.dashaForecast.provenance?.ruleIds).toEqual(['DASHA_VIMSHOTTARI_PATH', 'DASHA_MD_AD_MUTUAL_AXIS']);
    expect(report.dashaForecast.provenance?.sourceVerified).toBe(false);
    expect(report.transitForecast.provenance?.sourceVerified).toBe(false);
    expect(report.divisionalPredictions[0]?.provenance?.sourceVerified).toBe(true);
    expect(report.lifeDomains[0]?.provenance?.sourceVerified).toBe(false);

    // 6. Marking sourceVerified: true when an included rule is unverified must fail integrity validation
    const falseVerifiedDashaCheck = validateProvenanceIntegrity({
      ...report.dashaForecast.provenance!,
      sourceVerified: true,
    });
    expect(falseVerifiedDashaCheck.valid).toBe(false);
    expect(falseVerifiedDashaCheck.errors.some((e) => e.includes('sourceVerified cannot be true'))).toBe(true);
  });

  it('4. Dasha & Timezone Boundaries: generates actual reports at -1s, exact, +1s across MD/AD/PD and local midnight', () => {
    const zones = [
      { timezone: 'Asia/Kolkata', city: 'New Delhi', latitude: 28.6139, longitude: 77.209 },
      { timezone: 'UTC', city: 'London', latitude: 51.5072, longitude: -0.1276 },
      { timezone: 'Asia/Tokyo', city: 'Tokyo', latitude: 35.6762, longitude: 139.6503 },
      { timezone: 'America/New_York', city: 'New York', latitude: 40.7128, longitude: -74.006 },
    ];

    for (const z of zones) {
      const chart = calculateChart({
        ...BASE_BIRTH,
        time: '23:55:00', // Near-midnight birth boundary
        ...z,
      });
      const md = chart.vimshottari[1]!;
      const ad = md.children![1]!;
      const pd = ad.children![1]!;

      const transitions: Array<{ level: 'MD' | 'AD' | 'PD'; boundaryMs: number }> = [
        { level: 'MD', boundaryMs: md.startMs },
        { level: 'AD', boundaryMs: ad.startMs },
        { level: 'PD', boundaryMs: pd.startMs },
      ];

      for (const { level, boundaryMs } of transitions) {
        const beforeMs = boundaryMs - 1000;
        const atMs = boundaryMs;
        const afterMs = boundaryMs + 1000;

        const beforeRep = generatePredictionReport(chart, undefined, { activeTab: 'dashaWise', targetAtMs: beforeMs });
        const atRep = generatePredictionReport(chart, undefined, { activeTab: 'dashaWise', targetAtMs: atMs });
        const afterRep = generatePredictionReport(chart, undefined, { activeTab: 'dashaWise', targetAtMs: afterMs });

        for (const [probeMs, rep] of [
          [beforeMs, beforeRep],
          [atMs, atRep],
          [afterMs, afterRep],
        ] as const) {
          const expected = findActiveDashaPath(chart.vimshottari, probeMs);
          expect(expected.length).toBeGreaterThanOrEqual(3);
          expect(rep.dashaForecast.mahadashaLord).toBe(expected[0]!.lord);
          expect(rep.dashaForecast.antardashaLord).toBe(expected[1]!.lord);
          expect(rep.dashaForecast.pratyantardashaLord).toBe(expected[2]!.lord);
        }

        if (level === 'MD') {
          expect(beforeRep.dashaForecast.mahadashaLord).not.toBe(afterRep.dashaForecast.mahadashaLord);
        } else if (level === 'AD') {
          expect(beforeRep.dashaForecast.antardashaLord).not.toBe(afterRep.dashaForecast.antardashaLord);
        } else {
          expect(beforeRep.dashaForecast.pratyantardashaLord).not.toBe(afterRep.dashaForecast.pratyantardashaLord);
        }
      }

      // Local midnight transition check in each timezone
      const midnightLocalUtcMs = Date.parse('2026-12-25T00:00:00.000Z') - (chart.offsetMinutesUsed ?? 0) * 60_000;
      for (const probeMs of [midnightLocalUtcMs - 1000, midnightLocalUtcMs, midnightLocalUtcMs + 1000]) {
        const expected = findActiveDashaPath(chart.vimshottari, probeMs);
        const rep = generatePredictionReport(chart, undefined, { activeTab: 'dashaWise', targetAtMs: probeMs });
        expect(rep.dashaForecast.mahadashaLord).toBe(expected[0]!.lord);
        expect(rep.dashaForecast.antardashaLord).toBe(expected[1]!.lord);
        expect(rep.dashaForecast.pratyantardashaLord).toBe(expected[2]!.lord);
      }
    }
  });

  it('5 & 6. Prediction Differentiation: parameterized checks across dignity, ownership, aspects, Shadbala & BAV', () => {
    const cases = [
      { label: 'Exalted Yogakaraka', dignity: 'Exalted', ownedHouses: [9, 10], functionalRoleEn: 'Yogakaraka', aspectingPlanets: ['Jupiter' as const], shadbalaRatio: 1.4, bavBindus: 6 },
      { label: 'Debilitated Malefic', dignity: 'Debilitated', ownedHouses: [6, 8], functionalRoleEn: 'Functional Malefic', aspectingPlanets: ['Mars' as const], shadbalaRatio: 0.7, bavBindus: 1 },
      { label: 'Own Sign Neutral', dignity: 'Own Sign', ownedHouses: [4, 5], functionalRoleEn: 'Yogakaraka', aspectingPlanets: [] as const, shadbalaRatio: 1.1, bavBindus: 5 },
    ];

    const outputs = cases.map((c) =>
      getPropheticPlanetReading({
        planetId: 'Saturn',
        houseNumber: 7,
        signNameEn: 'Libra',
        signNameHi: 'तुला',
        dignity: c.dignity,
        isRetrograde: false,
        isCombust: false,
        isOuterPlanet: false,
        ownedHouses: c.ownedHouses,
        functionalRoleEn: c.functionalRoleEn,
        aspectingPlanets: [...c.aspectingPlanets],
        shadbalaRatio: c.shadbalaRatio,
        bavBindus: c.bavBindus,
      })
    );

    expect(new Set(outputs.map((o) => o.propheticReadingEn)).size).toBe(3);
    expect(outputs[0].provenance?.supportingIndications.length).toBeGreaterThan(0);
    expect(outputs[1].provenance?.contradictoryIndications.length).toBeGreaterThan(0);
    for (const o of outputs) {
      expect(validateProvenanceIntegrity(o.provenance!).valid).toBe(true);
    }
  });

  it('8. Negative & Missing Data: handles missing Dasha, missing Shadbala, missing Vargas, and invalid date without crashing or fabricating', () => {
    const chart = calculateChart(BASE_BIRTH);
    const degradedChart = {
      ...chart,
      vimshottari: [],
      shadbala: [],
      divisionalCharts: {},
    } as unknown as ChartData;

    const rep = generatePredictionReport(degradedChart, 'invalid-date-string');
    expect(rep.dashaForecast.mahadashaLord).toBe('Unavailable');
    expect(rep.dashaForecast.provenance?.executedRules?.[0]?.outcome).toBe('unavailable');
    expect(rep.divisionalPredictions).toEqual([]);
    expect(rep.lifeDomains.find((d) => d.id === 'career')?.provenance?.executedRules?.[0]?.outcome).toBe('unavailable');
  });

  it('9. PE-03 All activeTab Combinations: skipped tabs always return complete typed defaults with zero undefined crashes', () => {
    const chart = calculateChart(BASE_BIRTH);
    const allTabs = [
      'planetInHouse',
      'dashaWise',
      'gocharWise',
      'divisional',
      'deep_life',
      'planetInSign',
      'planetInNakshatra',
      'houseWise',
      'degreeWise',
      'yutiWise',
      'yogaWise',
      'eventsLedger',
      'bhavatBhavam',
      'drishtiWise',
      'bhriguNadi',
      'pastFuture',
      'advancedTechniques',
      'branchesNumerology',
      'bhavesha144',
    ];

    for (const activeTab of allTabs) {
      const rep = generatePredictionReport(chart, '2026-12-24', { activeTab });
      expect(Array.isArray(rep.yutiReport.groups), activeTab).toBe(true);
      expect(Array.isArray(rep.lifeEventsLedger.timelineEvents), activeTab).toBe(true);
      expect(Array.isArray(rep.lifeEventsLedger.qaLedger), activeTab).toBe(true);
      expect(rep.lifeEventsLedger.payaAndGandmool, activeTab).toBeDefined();
      expect(rep.lifeEventsLedger.longevity, activeTab).toBeDefined();
      expect(rep.lifeEventsLedger.deityAndMainPlanet, activeTab).toBeDefined();
      expect(Array.isArray(rep.bhavatBhavamReport.houses), activeTab).toBe(true);
      expect(Array.isArray(rep.bhavatBhavamReport.keyDerivatives), activeTab).toBe(true);
      expect(Array.isArray(rep.drishtiReport.planetaryDrishtis), activeTab).toBe(true);
      expect(Array.isArray(rep.drishtiReport.houseDrishtis), activeTab).toBe(true);
      expect(Array.isArray(rep.bhriguNandiNadi.directionLines), activeTab).toBe(true);
      expect(Array.isArray(rep.bhriguNandiNadi.specialRules), activeTab).toBe(true);
      expect(Array.isArray(rep.pastFutureLife?.pastLife.chartFactors), activeTab).toBe(true);
      expect(Array.isArray(rep.pastFutureLife?.futureBecoming.chartFactors), activeTab).toBe(true);
      expect(Array.isArray(rep.advancedTechniques?.functionalProfiles), activeTab).toBe(true);
      expect(Array.isArray(rep.advancedTechniques?.triggeredRules), activeTab).toBe(true);
      expect(rep.advancedTechniques?.domainCounts, activeTab).toBeDefined();
      expect(Array.isArray(rep.kpFourStepReport?.planetSignifications), activeTab).toBe(true);
      expect(rep.kpFourStepReport?.activeDashaEvaluation, activeTab).toBeDefined();
      expect(Array.isArray(rep.lalKitabSystemReport?.karmicDebts), activeTab).toBe(true);
      expect(Array.isArray(rep.lalKitabSystemReport?.sleepingHouses), activeTab).toBe(true);
      expect(Array.isArray(rep.bhavarthaRatnakaraReport?.rulesEvaluated), activeTab).toBe(true);
      expect(rep.transitForecast.sadeSatiStatus, activeTab).toBeDefined();
      expect(Array.isArray(rep.deepGochar.doubleTransitHouses), activeTab).toBe(true);
    }
  });

  it('10. P2-G1 & P2-G2 & P2-G3: sub-engines and generalPrediction emit strict 1:1 provenance and familyDoshas handles missing vargas without unsafe casts', () => {
    const chart = calculateChart(BASE_BIRTH);
    const fullRep = generatePredictionReport(chart, '2026-12-24');

    const subProvs = [
      ...fullRep.houseWisePredictions.map((h) => h.provenance!),
      ...fullRep.planetInSigns.map((p) => p.provenance!),
      ...fullRep.planetInNakshatras.map((n) => n.provenance!),
      ...fullRep.degreePredictions.map((d) => d.provenance!),
    ];
    expect(subProvs.length).toBe(12 + 10 + 10 + 10);
    for (const prov of subProvs) {
      const check = validateProvenanceIntegrity(prov);
      expect(check.valid, `${prov.predictionId}: ${check.errors.join('; ')}`).toBe(true);
      expect(prov.sourceVerified).toBe(false);
    }

    const genRep = computeGeneralPrediction(chart);
    expect(genRep.domains.length).toBeGreaterThan(0);
    for (const dom of genRep.domains) {
      const check = validateProvenanceIntegrity(dom.provenance!);
      expect(check.valid, `${dom.id}: ${check.errors.join('; ')}`).toBe(true);
      expect(dom.provenance?.sourceVerified).toBe(false);
      expect(dom.provenance?.chartEvidence.length).toBeGreaterThan(0);
    }

    // Missing divisionalCharts -> generalPrediction discloses unavailable varga & familyDoshas stays safe
    const noVargaChart = { ...chart, divisionalCharts: {} } as unknown as ChartData;
    const partialGen = computeGeneralPrediction(noVargaChart);
    expect(
      partialGen.domains.some((d) => d.evidence.some((e) => e.detailEn.includes('unavailable')))
    ).toBe(true);
    const fam = computeFamilyAndChildhood(noVargaChart);
    expect(fam.childhood).toBeDefined();
  });
});
