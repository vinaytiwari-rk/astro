import { describe, expect, it } from 'vitest';
import { calculateChart } from '../../astro/calculator';
import { computeMultiTraditionAndPsychReport } from '../../astro/multiTraditionAndPsychEngine';
import { computeMediniAshtakavargaAndTajaka, evaluateHeadToHeadElection } from '../classical/mediniAshtakavargaAndElection';
import { computeNavVarshCabinet } from '../classical/navVarshCabinetEngine';
import { computeChaldeanDateReduction } from '../classical/mundaneChartDiagnostics';
import {
  computeNationalVimshottariTimeline,
  computeTransitOverlayReport,
  evaluateOathOrInaugurationChart,
  OATH_INAUGURATION_PRESETS,
} from '../classical/oathAndInaugurationEngine';
import { CURATED_HISTORICAL_EVENT_SEEDS } from '../events/historicalEventBaseline';
import { runMediniHistoricalBacktest } from '../events/mediniBacktestEngine';
import { computeCountrySimpleOutlook, MAIN_PREDICTION_COUNTRIES } from '../forecasts/countryOutlookEngine';
import { analyzeCustomMediniEvent } from '../forecasts/mediniEventAnalyzerEngine';
import { BUILTIN_POLITICAL_PARTIES, BUILTIN_POLITICAL_PERSONS, BUILTIN_STATE_ASSEMBLY_CHARTS } from '../politics/politicalCatalog';
import {
  compute7DayTejiMandiCalendar,
  computeDailyPanchangQuickCard,
  computePersonalTransitAlertBanner,
} from '../../utils/dailyAlertsAndCache';

describe('Mundane Chart Diagnostics, Dasha-Chiddra & Verified Presets', () => {
  it('includes verified BJP foundation time and Modi 3.0 / Yogi / RSS oath presets', () => {
    const bjp = BUILTIN_POLITICAL_PARTIES.find((p) => p.partyId === 'IN_BJP');
    expect(bjp?.foundationDateIso).toBe('1980-04-06T06:15:00Z');
    expect(bjp?.timePrecision).toBe('verified_time');

    const modi2024 = OATH_INAUGURATION_PRESETS.find((p) => p.id === 'in-pm-oath-2024');
    expect(modi2024?.localTimeHms).toBe('19:23:00');

    expect(OATH_INAUGURATION_PRESETS.some((p) => p.id === 'in-up-yogi-2022')).toBe(true);
    expect(OATH_INAUGURATION_PRESETS.some((p) => p.id === 'in-rss-1925')).toBe(true);
  });

  it('evaluates Modi 3.0 oath chart with Jaimini summary and diagnostics', () => {
    const report = evaluateOathOrInaugurationChart({
      eventDateIso: '2024-06-09',
      localTimeHms: '19:23:00',
      utcOffsetMinutes: 330,
      timezone: 'Asia/Kolkata',
      latitude: 28.6139,
      longitude: 77.209,
      ayanamsha: 'lahiri',
      nodeMode: 'true',
      nationalFoundationUtcIso: '1947-08-14T18:30:00Z',
    });

    expect(report.chart.ascendantSignName).toBe('Scorpio');
    expect(report.diagnostics.jaimini.trikonaSigns).toHaveLength(3);
    expect(report.diagnostics.jaimini.activeCharaSign).toBeTruthy();
    expect(Array.isArray(report.diagnostics.findings)).toBe(true);
  });

  it('detects Dasha-Chiddra in closing phase of India Moon Mahadasha (2025)', () => {
    const timeline = computeNationalVimshottariTimeline({
      foundationUtcIso: '1947-08-14T18:30:00Z',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      offsetMinutes: 330,
      ayanamsha: 'lahiri',
      nodeMode: 'true',
      referenceYear: 2025.3,
    });

    expect(timeline.activeMahadasha?.lord).toBe('Moon');
    expect(timeline.activeMahadasha?.isDashaChiddra).toBe(true);
  });

  it('includes classical mundane diagnostics and Jaimini triggers in Event Analyzer', () => {
    const res = analyzeCustomMediniEvent({
      eventType: 'auto',
      dateIso: '2024-06-09',
      timeHms: '19:23:00',
      placeName: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      utcOffsetMinutes: 330,
      description: 'Prime Minister oath ceremony and cabinet formation',
      ayanamsa: 'lahiri',
      nodeMode: 'true',
    });

    expect(res.detectedType).toBe('politics_governance');
    expect(res.diagnostics.jaimini.activeCharaSign).toBeTruthy();
    expect(res.techniquesAppliedEn.some((t) => t.includes('Jaimini Chara Dasha Focus'))).toBe(true);
    expect(res.techniquesAppliedEn.some((t) => t.includes('Panchakam (Muhurta)'))).toBe(true);
  });

  it('computes Chaldean 4-8-9 pattern, Pratyantardasha, Surya Sankranti, and Parliament 2023 preset', () => {
    const chaldean = computeChaldeanDateReduction(Date.UTC(2014, 6, 17, 13, 20));
    expect(chaldean.daySum).toBe(8);
    expect(chaldean.fullDateSum).toBe(4);
    expect(chaldean.is489Alert).toBe(true);

    expect(OATH_INAUGURATION_PRESETS.some((p) => p.id === 'in-parliament-2023')).toBe(true);

    const timeline = computeNationalVimshottariTimeline({
      foundationUtcIso: '1947-08-14T18:30:00Z',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      offsetMinutes: 330,
      ayanamsha: 'lahiri',
      nodeMode: 'true',
      referenceYear: 2026.9,
    });
    expect(timeline.activeAntardasha?.lord).toBeTruthy();
    expect(timeline.activePratyantardasha?.lord).toBeTruthy();

    const oath = evaluateOathOrInaugurationChart({
      eventDateIso: '2023-05-28',
      localTimeHms: '12:00:00',
      utcOffsetMinutes: 330,
      timezone: 'Asia/Kolkata',
      latitude: 28.61722,
      longitude: 77.21,
      ayanamsha: 'lahiri',
      nodeMode: 'true',
      nationalFoundationUtcIso: '1947-08-14T18:30:00Z',
    });
    expect(oath.activeSankrantiSummaryEn).toContain('Sankranti');
  });

  it('evaluates Chaitra Shukla Pratipada 4-condition leadership audit and seeds Delimitation & Aviation events', () => {
    const navVarsh = computeNavVarshCabinet({
      year: 2026,
      tradition: 'drik_siddhanta',
      ayanamsha: 'lahiri',
      nodeMode: 'true',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      offsetMinutes: 330,
    });
    expect(navVarsh.leadershipAudit.conditions).toHaveLength(4);
    expect(['Low', 'Moderate', 'Elevated']).toContain(navVarsh.leadershipAudit.riskLevel);

    const ids = new Set(CURATED_HISTORICAL_EVENT_SEEDS.map((e) => e.id));
    expect(ids.has('hist-in-1953-delimitation-act')).toBe(true);
    expect(ids.has('hist-in-2002-delimitation-act')).toBe(true);
    expect(ids.has('hist-av-2025-ai171-ahmedabad')).toBe(true);
    expect(ids.has('hist-av-1996-charkhi-dadri')).toBe(true);
  });

  it('generates dynamic Daily/Weekly/Monthly/Yearly horizons, States/Cities, and Departments in Event Analyzer', () => {
    const res = analyzeCustomMediniEvent({
      eventType: 'auto',
      dateIso: '2026-11-30',
      timeHms: '11:00:00',
      placeName: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      utcOffsetMinutes: 330,
      description: 'Parliament winter session delimitation bill and farmer policy debate',
      ayanamsa: 'lahiri',
      nodeMode: 'true',
    });

    const words = (s: string) => s.trim().split(/\s+/).length;
    const dCount = words(res.horizons.dailyEn);
    const wCount = words(res.horizons.weeklyEn);
    const mCount = words(res.horizons.monthlyEn);
    const yCount = words(res.horizons.yearlyEn);

    expect(Math.abs(dCount - wCount)).toBeLessThanOrEqual(45);
    expect(mCount).toBeGreaterThan(wCount);
    expect(yCount).toBeGreaterThan(mCount);

    expect(res.geoImpacts.length).toBeGreaterThanOrEqual(3);
    expect(res.geoImpacts[0].statesAndCitiesEn.length).toBeGreaterThan(5);
    expect(res.departments.length).toBeGreaterThanOrEqual(4);
    expect(res.departments[0].divisionEn.length).toBeGreaterThan(5);
    expect(res.houseAnalyses[0].interpretationEn).toContain('Lord ');
    expect(res.planetAnalyses[0].mundaneRoleEn).toMatch(/^\[(Exalted|Own Sign|Debilitated|Neutral)\]/);
  });

  it('generates Daily, Weekly, Monthly, and Annual Detailed Country Predictions with states and departments', () => {
    const india = MAIN_PREDICTION_COUNTRIES.find((c) => c.countryId === 'IN')!;
    const outlook = computeCountrySimpleOutlook({
      country: india,
      utcMs: Date.UTC(2026, 11, 4, 10, 30),
      ayanamsha: 'lahiri',
      nodeMode: 'true',
    });

    expect(outlook.daily.sections.length).toBeGreaterThanOrEqual(5);
    expect(outlook.weekly.sections.length).toBeGreaterThanOrEqual(5);
    expect(outlook.monthly.sections.length).toBeGreaterThanOrEqual(5);
    expect(outlook.annual.sections.length).toBeGreaterThanOrEqual(5);

    const indiaStatesText = outlook.daily.sections[2].detailEn;
    expect(indiaStatesText).toContain('36');
    expect(indiaStatesText).toContain('Maharashtra');
    expect(indiaStatesText).toContain('Ladakh');
    expect(indiaStatesText).toContain('Delhi (NCT)');
    expect(indiaStatesText).toContain('Tamil Nadu');
    expect(outlook.daily.sections[3].detailEn).toContain('Friendly & Strategic Partners');
    expect(outlook.daily.sections[3].detailEn).toContain('Enemy / Adversarial');
    expect(outlook.daily.sections[1].detailEn).toContain('Snowfall');
    expect(outlook.daily.sections[4].detailEn).toContain('Epidemic');
    expect(outlook.daily.sections[5].detailEn).toContain('Farmers');
    expect(outlook.daily.sections[5].detailEn).toContain('Forests');
    expect(outlook.daily.sections[5].detailEn).toContain('Animals');
    expect(outlook.daily.sections[6].detailEn).toContain('Crime');

    const summerOutlook = computeCountrySimpleOutlook({
      country: india,
      utcMs: Date.UTC(2026, 4, 20, 10, 30),
      ayanamsha: 'lahiri',
      nodeMode: 'true',
    });
    expect(summerOutlook.daily.sections[1].detailEn).toContain('Heat Wave');
    expect(summerOutlook.daily.sections[1].detailEn).not.toBe(outlook.daily.sections[1].detailEn);

    const words = (s: string) => s.trim().split(/\s+/).length;
    expect(words(outlook.annual.sections[0].detailEn)).toBeGreaterThan(words(outlook.monthly.sections[0].detailEn));
    expect(words(outlook.monthly.sections[0].detailEn)).toBeGreaterThan(words(outlook.weekly.sections[0].detailEn));

    const us = MAIN_PREDICTION_COUNTRIES.find((c) => c.countryId === 'US')!;
    const usOutlook = computeCountrySimpleOutlook({
      country: us,
      utcMs: Date.UTC(2026, 11, 4, 10, 30),
      ayanamsha: 'lahiri',
      nodeMode: 'true',
    });
    expect(usOutlook.daily.sections[0].detailEn).not.toContain('Maharashtra');
    expect(usOutlook.daily.sections[0].detailEn).not.toContain('Bihar');
  });

  it('computes Transit Scrubber D1/D9/D10 overlay, Research Backtest Scoreboard, State Desk & Daily Panchang Card', () => {
    const base = evaluateOathOrInaugurationChart({
      eventDateIso: '2024-06-09',
      localTimeHms: '19:23:00',
      utcOffsetMinutes: 330,
      timezone: 'Asia/Kolkata',
      latitude: 28.6139,
      longitude: 77.209,
      ayanamsha: 'lahiri',
      nodeMode: 'true',
    });
    const overlay = computeTransitOverlayReport({
      baseChart: base.chart,
      transitDateIso: '2026-12-05',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      utcOffsetMinutes: 330,
      ayanamsha: 'lahiri',
      nodeMode: 'true',
    });
    expect(overlay.rows).toHaveLength(9);
    expect(overlay.rows[0].d9Sign).toBeTruthy();
    expect(overlay.rows[0].d10Sign).toBeTruthy();

    const backtest = runMediniHistoricalBacktest({ maxEvents: 10 });
    expect(backtest.positiveCount).toBe(10);
    expect(backtest.negativeControlCount).toBe(10);
    expect(backtest.totalEvaluated).toBe(20);
    expect(backtest.hitRatePercent).toBeGreaterThan(0);

    expect(BUILTIN_STATE_ASSEMBLY_CHARTS.length).toBeGreaterThanOrEqual(6);

    const card = computeDailyPanchangQuickCard({ utcMs: Date.UTC(2026, 11, 5, 6, 0) });
    expect(card.varaEn).toBe('Saturday');
    expect(card.moonNakshatra).toBeTruthy();
  });

  it('computes Medini Ashtakavarga, Tajaka Muntha, Head-to-Head Election, 7-Day Teji-Mandi & Personal Transit Alerts', () => {
    const base = evaluateOathOrInaugurationChart({
      eventDateIso: '2024-06-09',
      localTimeHms: '19:23:00',
      utcOffsetMinutes: 330,
      timezone: 'Asia/Kolkata',
      latitude: 28.6139,
      longitude: 77.209,
      ayanamsha: 'lahiri',
      nodeMode: 'true',
    });
    const avTaj = computeMediniAshtakavargaAndTajaka(base.chart, 2024, 2026);
    expect(avTaj.ashtakavarga.savBySign).toHaveLength(12);
    expect(avTaj.ashtakavarga.lagnaBindus).toBeGreaterThan(0);
    expect(avTaj.tajaka.munthaSign).toBeTruthy();
    expect(avTaj.tajaka.rajyaSahamSign).toBeTruthy();

    const cmp = evaluateHeadToHeadElection({
      partyA: BUILTIN_POLITICAL_PARTIES[0],
      leaderA: BUILTIN_POLITICAL_PERSONS[0],
      partyB: BUILTIN_POLITICAL_PARTIES[1],
      leaderB: BUILTIN_POLITICAL_PERSONS[1],
      electionDateIso: '2026-12-05',
      ayanamsa: 'lahiri',
      nodeMode: 'true',
    });
    expect(cmp.edgeSummaryEn.length).toBeGreaterThan(10);

    const cal = compute7DayTejiMandiCalendar({
      startUtcMs: Date.UTC(2026, 11, 5, 6, 0),
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      offsetMinutes: 330,
      ayanamsa: 'lahiri',
      nodeMode: 'true',
    });
    expect(cal).toHaveLength(7);

    const personalChart = calculateChart({
      id: 'test-native',
      name: 'Test Native',
      date: '1990-05-15',
      time: '10:30:00',
      city: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      utcOffsetMinutes: 330,
    });
    const pAlert = computePersonalTransitAlertBanner(personalChart, Date.UTC(2026, 11, 5, 6, 0));
    expect(pAlert.panchangLineEn).toContain('Saturday');
    expect(['Supportive', 'Watch', 'Caution']).toContain(pAlert.overallTone);

    const multiPsych = computeMultiTraditionAndPsychReport(personalChart, 2026);
    expect(multiPsych.dignities).toHaveLength(7);
    expect(multiPsych.arabicLots).toHaveLength(7);
    expect(multiPsych.hamburgMidpoints).toHaveLength(4);
    expect(multiPsych.psychological.huberAgePoint.ageYears).toBe(36);
    expect(multiPsych.cultural.chineseZodiac.animal).toBe('Horse');
    expect(multiPsych.cultural.egyptianDecan.ascDecanNumber).toBeGreaterThanOrEqual(1);
  });
});
