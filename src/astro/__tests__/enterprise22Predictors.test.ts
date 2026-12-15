import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../../data/cities';
import { calculateChart } from '../calculator';
import {
  computeBadhakaMarakaActivation,
  computeKhara64th22ndForecaster,
  computeKotaChakraEarlyWarning,
  computeSarvatobhadraVedhaPredictor,
  computeSodhyaPindaAgeTriggers,
} from '../predictions/classicalChakraDoshaPredictors';
import {
  computeEclipseImpactForecaster,
  computeNadiTransitOverNatalTimeline,
  computeShadbalaWeightedDashaYield,
  computeSookshmaPranaMicroTiming,
  computeTripleLockDashaPredictor,
} from '../predictions/enterpriseTimingPredictors';
import {
  computeArudhaVsLagnaGapPredictor,
  computeD60KarmicForecaster,
  computeUpapadaPostMarriagePredictor,
} from '../predictions/jaiminiArudhaKarmicPredictors';
import {
  computeB2BCoFounderSynastry,
  computeCombinedSolarLunarDossier,
  computeCompetitiveExamVisaScorer,
  computeGeoRelocationDelta,
  computeLitigationLoanDebtPredictor,
  computePanchapakshiHourlyPredictor,
  computeParentChildSiblingDynamics,
  computePropertyVehicleSpecifics,
  computePsychologicalBurnoutPredictor,
} from '../predictions/lifeDomainProPredictors';

const chartA = calculateChart(
  {
    id: 'e22-a',
    name: 'Native A',
    date: '1990-05-15',
    time: '09:30:00',
    timezone: 'Asia/Kolkata',
    city: 'New Delhi',
    latitude: 28.6139,
    longitude: 77.209,
  },
  DEFAULT_SETTINGS,
);

const chartB = calculateChart(
  {
    id: 'e22-b',
    name: 'Partner B',
    date: '1992-11-22',
    time: '16:45:00',
    timezone: 'Asia/Kolkata',
    city: 'Mumbai',
    latitude: 19.076,
    longitude: 72.8777,
  },
  DEFAULT_SETTINGS,
);

describe('Enterprise 22-Module Predictive Suite', () => {
  it('runs Timing & Precision predictors (#1-#5)', () => {
    const triple = computeTripleLockDashaPredictor(chartA, '2026-12-15');
    expect(triple).toHaveLength(4);
    const micro = computeSookshmaPranaMicroTiming(chartA, '2026-12-15', 14);
    expect(micro.length).toBeGreaterThan(0);
    const nadi = computeNadiTransitOverNatalTimeline(chartA, '2026-12-15', 3);
    expect(Array.isArray(nadi)).toBe(true);
    const eclipses = computeEclipseImpactForecaster(chartA, '2026-12-15', 5);
    expect(Array.isArray(eclipses)).toBe(true);
    const yieldRows = computeShadbalaWeightedDashaYield(chartA);
    expect(yieldRows).toHaveLength(9);
  });

  it('runs Chakra & Dosha predictors (#6-#10)', () => {
    const sbc = computeSarvatobhadraVedhaPredictor(chartA, '2026-12-15');
    expect(Array.isArray(sbc)).toBe(true);
    const kota = computeKotaChakraEarlyWarning(chartA, '2026-12-15');
    expect(kota.status).toBeTruthy();
    const pinda = computeSodhyaPindaAgeTriggers(chartA);
    expect(pinda).toHaveLength(7);
    const khara = computeKhara64th22ndForecaster(chartA);
    expect(khara.navamsha64FromMoonLord).toBeTruthy();
    const badhaka = computeBadhakaMarakaActivation(chartA, '2026-12-15');
    expect(badhaka.badhakaLord).toBeTruthy();
  });

  it('runs Jaimini Arudha & D-60 Karmic predictors (#11-#13)', () => {
    const alGap = computeArudhaVsLagnaGapPredictor(chartA);
    expect(alGap.publicImageScore).toBeGreaterThanOrEqual(35);
    const ul = computeUpapadaPostMarriagePredictor(chartA);
    expect(ul.harmonyScore).toBeGreaterThanOrEqual(35);
    const d60 = computeD60KarmicForecaster(chartA);
    expect(d60).toHaveLength(9);
  });

  it('runs Life, Business, Relocation & Burnout predictors (#14-#22)', () => {
    const pakshi = computePanchapakshiHourlyPredictor(chartA, '2026-12-15');
    expect(pakshi.length).toBeGreaterThanOrEqual(6);
    const b2b = computeB2BCoFounderSynastry(chartA, chartB);
    expect(b2b.overallScore).toBeGreaterThanOrEqual(45);
    const fam = computeParentChildSiblingDynamics(chartA, chartB);
    expect(fam.compatibilityScore).toBeGreaterThanOrEqual(50);
    const prop = computePropertyVehicleSpecifics(chartA);
    expect(prop.bestDirectionEn).toBeTruthy();
    const lit = computeLitigationLoanDebtPredictor(chartA);
    expect(lit.courtVictoryScore).toBeGreaterThanOrEqual(50);
    const exams = computeCompetitiveExamVisaScorer(chartA, '2026-12-15', 90);
    expect(exams.length).toBeGreaterThan(0);
    const sl = computeCombinedSolarLunarDossier(chartA, 2026);
    expect(sl.solarVarshesh).toBeTruthy();
    expect(sl.lunarHoraLord).toBeTruthy();
    const reloc = computeGeoRelocationDelta(chartA, 51.5074, -0.1278, 'London, UK');
    expect(reloc.relocatedLagna).toBeTruthy();
    const burn = computePsychologicalBurnoutPredictor(chartA);
    expect(burn.riskLevel).toBeTruthy();
  });
});
