import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import { computeSamudrikaShastra } from '../samudrikaShastra';
import {
  computeMediniSamvatsara,
  computeMediniSnapshot,
  findLocalSunriseAfterMs,
  findSolarReturnMs,
} from '../../medini/astronomy/mediniCalculationEngine';
import { evaluateMediniBookRulebook } from '../../medini/classical/mediniBookRulebookEngine';
import { evaluateOathOrInaugurationChart } from '../../medini/classical/oathAndInaugurationEngine';
import { computeSarvatobhadraReport } from '../../medini/classical/sarvatobhadraEngine';
import { computeSudarshanaDashaReport } from '../../medini/classical/koormaAndSudarshanaEngine';
import { evaluateSeasonalWeatherAndHazards } from '../../medini/forecasts/mediniSectorForecasts';
import { computeLiveSkyRadar } from '../../medini/classical/liveSkyRadarEngine';
import { auditPropertyVastu } from '../../vastu/astroVastuEngine';

describe('Phase 4 — Medini, Vastu & Palmistry Regression Suite', () => {
  it('Medini: computes true local sunrise after Amavasya and exact Solar Return longitude', () => {
    const amavasyaMs = Date.UTC(2026, 2, 19, 1, 23, 0);
    const riseDelhi = findLocalSunriseAfterMs(amavasyaMs, 28.6139, 77.209);
    const riseLondon = findLocalSunriseAfterMs(amavasyaMs, 51.5074, -0.1278);
    expect(riseDelhi).toBeGreaterThan(amavasyaMs);
    expect(riseLondon).toBeGreaterThan(amavasyaMs);
    expect(riseDelhi).not.toBe(riseLondon);

    const targetLon = 120.5;
    const srMs = findSolarReturnMs(targetLon, 2026, 'lahiri', 7, 15);
    const srSnap = computeMediniSnapshot({
      utcMs: srMs,
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      utcOffsetMinutes: 330,
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
    });
    const sunLon = srSnap.planets.find((p) => p.id === 'Sun')!.siderealLongitude;
    const diff = Math.abs(((sunLon - targetLon + 540) % 360) - 180);
    expect(diff).toBeLessThan(0.05);

    const sudarshana = computeSudarshanaDashaReport({
      foundationUtcIso: '1947-08-14T18:30:00.000Z',
      targetYear: 2026,
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      offsetMinutes: 330,
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
    });
    expect(sudarshana.dashaPraveshaUtcIso).not.toBe('2026-08-14T18:30:00.000Z');
  });

  it('Medini: aligns Book Rulebook Samvatsara group with Shaka 1948 (2026 Parabhava #40 Vishnu) and uses national coordinates for oath overlay', () => {
    const sam = computeMediniSamvatsara({ year: 2026, ayanamsha: 'lahiri', offsetMinutes: 330 });
    expect(sam.samvatsaraIndex).toBe(39); // 0-indexed Parabhava (#40)

    const rulebook = evaluateMediniBookRulebook({
      year: 2026,
      utcMs: Date.UTC(2026, 3, 14, 6, 0, 0),
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      utcOffsetMinutes: 330,
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
    });
    expect(rulebook.samvatsaraGroupLord.group).toContain('21–40');

    const oathDelhiNat = evaluateOathOrInaugurationChart({
      eventDateIso: '2024-06-09',
      localTimeHms: '19:23:00',
      utcOffsetMinutes: 330,
      timezone: 'Asia/Kolkata',
      latitude: 19.076,
      longitude: 72.8777, // Mumbai oath venue
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
      nationalFoundationUtcIso: '1947-08-14T18:30:00.000Z',
      nationalLatitude: 28.6139,
      nationalLongitude: 77.209,
      nationalTimezone: 'Asia/Kolkata',
      nationalUtcOffsetMinutes: 330,
    });
    expect(oathDelhiNat.nationalOverlaySummaryEn).toContain('Oath Lagna');
  });

  it('Medini: Sarvatobhadra includes Moon and Sector Forecasts emit provenanceNote on contextual baselines', () => {
    const utcMs = Date.UTC(2026, 5, 15, 6, 0, 0);
    const sbc = computeSarvatobhadraReport({ utcMs, ayanamsha: 'lahiri', nodeMode: 'mean' });
    expect(sbc.hits.some((h) => h.planetId === 'Moon')).toBe(true);

    const snap = computeMediniSnapshot({
      utcMs,
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      utcOffsetMinutes: 330,
      ayanamsha: 'lahiri',
      nodeMode: 'mean',
    });
    const radar = computeLiveSkyRadar({ utcMs, ayanamsha: 'lahiri', nodeMode: 'mean' });
    const weather = evaluateSeasonalWeatherAndHazards(
      'IN',
      utcMs,
      snap,
      radar,
      'Monthly'
    );
    expect(weather.items.length).toBeGreaterThan(0);
    expect(weather.items[0].provenanceNote).toContain('28-Nakshatra Sapta-Nadi');
  });

  it('Vastu: wires studyOrDeskZone & cashSafeZone and keeps grade consistent with final chart-adjusted score', () => {
    const chart = calculateChart({
      id: 'vastu-p4',
      name: 'Vastu Test',
      date: '1990-05-15',
      time: '09:30:00',
      city: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
    });

    const baseAudit = auditPropertyVastu({
      entranceZone: 'N',
      kitchenZone: 'SE',
      toiletZone: 'NW',
      masterBedroomZone: 'SW',
      poojaZone: 'NE',
      studyOrDeskZone: 'WSW',
      cashSafeZone: 'SW',
      hasExternalVedha: false,
    }, chart);
    expect(baseAudit.findings.some((f) => f.id === 'study-good')).toBe(true);
    expect(baseAudit.findings.some((f) => f.id === 'safe-good')).toBe(true);

    const stressedAudit = auditPropertyVastu({
      entranceZone: 'SW',
      kitchenZone: 'NE',
      toiletZone: 'NE',
      masterBedroomZone: 'NE',
      poojaZone: 'SSW',
      studyOrDeskZone: 'SSW',
      cashSafeZone: 'SSW',
      hasExternalVedha: true,
    }, chart);
    expect(stressedAudit.score).toBeLessThan(baseAudit.score);
    const expectedGrade =
      stressedAudit.score >= 80 ? 'Excellent' : stressedAudit.score >= 55 ? 'Balanced' : 'Needs Remedies';
    expect(stressedAudit.grade).toBe(expectedGrade);
  });

  it('Palmistry: Samudrika Shastra fixes source misattributions and labels chart-derived sacred marks as Indicative', () => {
    const chart = calculateChart({
      id: 'palm-p4',
      name: 'Palm Test',
      date: '1990-05-15',
      time: '09:30:00',
      city: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
    });
    const sam = computeSamudrikaShastra(chart);
    expect(sam.sources.some((s) => s.includes('बी.वी. रमन'))).toBe(false);
    expect(sam.sources.some((s) => s.includes('महर्षि भृगु व वराहमिहिर'))).toBe(false);
    expect(sam.sources.some((s) => s.includes('वराहमिहिर'))).toBe(true);
    for (const mark of sam.sacredMarks) {
      expect(mark.presenceProbability).not.toBe('Strongly Present');
      expect(mark.presenceProbability).toMatch(/Indicative|Uncertain/);
    }
  });
});
