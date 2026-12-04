import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  analyzeCustomMediniEvent,
  detectEventTypeFromDescription,
} from '../forecasts/mediniEventAnalyzerEngine';
import {
  deleteOathPreset,
  loadAllOathPresets,
  upsertOathPreset,
} from '../classical/oathAndInaugurationEngine';
import { CURATED_HISTORICAL_EVENT_SEEDS } from '../events/historicalEventBaseline';

describe('Medini Event Analyzer, Expanded Research Library & Oath CRUD', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
      clear: () => store.clear(),
    });
  });

  it('includes high-impact India & Global historical events in Research Library baseline', () => {
    const ids = CURATED_HISTORICAL_EVENT_SEEDS.map((e) => e.id);
    expect(ids).toContain('hist-in-1947-independence');
    expect(ids).toContain('hist-in-1950-republic');
    expect(ids).toContain('hist-in-2001-bhuj-quake');
    expect(ids).toContain('hist-global-2004-tsunami');
    expect(ids).toContain('hist-global-2008-lehman-crisis');
    expect(ids).toContain('hist-global-2020-covid-pandemic');
    expect(ids).toContain('hist-in-2023-chandrayaan3');
  });

  it('supports Add, Edit, and Delete for Oath Ceremony & Institutional Inauguration presets', () => {
    const initial = loadAllOathPresets();
    expect(initial.length).toBeGreaterThanOrEqual(4);

    const added = upsertOathPreset({
      id: 'custom-oath-test',
      countryId: 'IN',
      roleTitleEn: 'New Parliament Inauguration',
      roleTitleHi: 'नया संसद भवन उद्घाटन',
      eventDateIso: '2023-05-28',
      localTimeHms: '12:07:00',
      utcOffsetMinutes: 330,
      timezone: 'Asia/Kolkata',
      latitude: 28.6172,
      longitude: 77.2082,
      locationName: 'New Delhi',
      sourceReliability: 'official_gazette_recorded',
      notesEn: 'Test record',
    });
    expect(added.some((p) => p.id === 'custom-oath-test')).toBe(true);

    const edited = upsertOathPreset({
      ...added.find((p) => p.id === 'custom-oath-test')!,
      roleTitleEn: 'New Parliament Inauguration (Edited)',
    });
    expect(edited.find((p) => p.id === 'custom-oath-test')?.roleTitleEn).toBe(
      'New Parliament Inauguration (Edited)',
    );

    const afterDelete = deleteOathPreset('custom-oath-test');
    expect(afterDelete.some((p) => p.id === 'custom-oath-test')).toBe(false);
  });

  it('detects event type from description and computes full chart, 12 houses, 12 signs, 9 planets & Medini rules', () => {
    expect(detectEventTypeFromDescription('Major earthquake tremor near Bhuj Gujarat')).toBe('disaster_earthquake');
    expect(detectEventTypeFromDescription('RBI cuts repo rate amid market rally')).toBe('economy_market');
    expect(detectEventTypeFromDescription('Border ceasefire treaty signed')).toBe('war_conflict');

    const report = analyzeCustomMediniEvent({
      eventType: 'auto',
      dateIso: '2026-12-04',
      timeHms: '13:15:00',
      placeName: 'New Delhi, India',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      utcOffsetMinutes: 330,
      description: 'Parliamentary cabinet policy bill approved in New Delhi',
      ayanamsa: 'lahiri',
      nodeMode: 'mean',
    });

    expect(report.detectedType).toBe('politics_governance');
    expect(report.houseAnalyses).toHaveLength(12);
    expect(report.signAnalyses).toHaveLength(12);
    expect(report.planetAnalyses).toHaveLength(9);
    expect(report.techniquesAppliedEn.length).toBeGreaterThanOrEqual(5);
    expect(report.bookRulebook.grahaCharMonthly.length).toBeGreaterThanOrEqual(7);
    expect(['Positive', 'Mixed', 'Caution']).toContain(report.overallTone);
  });
});
