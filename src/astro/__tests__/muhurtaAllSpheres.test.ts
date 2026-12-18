import { describe, expect, it } from 'vitest';
import {
  ABUJHA_UNIVERSAL_MUHURTAS,
  findAuspiciousMuhurtas,
  findAuspiciousMuhurtaCandidatesBatch,
  MUHURTA_CATEGORY_LABELS,
  PURPOSE_META,
  type MuhurtaPurpose,
} from '../muhurtaFinder';
import {
  computeJainPachchakkhanReport,
  computePanchakaRahitaReport,
  computeShubhaHoraiAndAbhijit,
} from '../drikMuhuratEngine';
import { DEFAULT_SETTINGS } from '../../data/cities';
import { GENERAL_MUHURTA_SOURCE_POLICY, PANCHANGA_ASTRONOMY_SOURCE, PURPOSE_SOURCE_REFERENCES } from '../muhurtaSourceRegistry';

const DELHI_LOC = {
  latitude: 28.6139,
  longitude: 77.209,
  timezone: 'Asia/Kolkata',
};

describe('Muhurta source evidence registry', () => {
  it('distinguishes primary textual references from passages needing edition verification', () => {
    expect(PANCHANGA_ASTRONOMY_SOURCE.status).toBe('astronomical-definition');
    expect(PURPOSE_SOURCE_REFERENCES.vidyarambha?.[0].verse).toBe('5.37');
    expect(PURPOSE_SOURCE_REFERENCES.marriage?.[0].section).toContain('Vivāha');
    expect(PURPOSE_SOURCE_REFERENCES.vadhu_pravesh?.[0].status).toBe('needs-edition-check');
    expect(GENERAL_MUHURTA_SOURCE_POLICY.allowUncitedHardExclusion).toBe(false);
  });
});

describe('Muhurat & Shodasha Sanskara Comprehensive Engine (43 Purposes)', () => {
  it('defines all 16 Shodasha Sanskaras, all 8 categories, and universal Abujha dates', () => {
    const allPurposes = Object.keys(PURPOSE_META) as MuhurtaPurpose[];
    expect(allPurposes).toHaveLength(43);
    expect(MUHURTA_CATEGORY_LABELS.length).toBe(8);
    expect(ABUJHA_UNIVERSAL_MUHURTAS.length).toBeGreaterThanOrEqual(4);

    const sixteenSanskaraKeys: MuhurtaPurpose[] = [
      'garbhadhana', 'pumsavana', 'simantonnayana', 'jatakarma',
      'namkaran', 'nishkramana', 'annaprashana', 'mundan',
      'karnavedha', 'vidyarambha', 'upanayana', 'vedarambha',
      'keshanta', 'samavartana', 'marriage', 'antyeshti',
    ];
    for (const key of sixteenSanskaraKeys) {
      expect(PURPOSE_META[key]).toBeDefined();
    }
  });

  it('computes valid MuhurtaReport with bilingual ruleSummary across all key life spheres', () => {
    const keyPurposes: MuhurtaPurpose[] = [
      'garbhadhana',
      'pumsavana',
      'simantonnayana',
      'jatakarma',
      'namkaran',
      'nishkramana',
      'annaprashana',
      'mundan',
      'karnavedha',
      'vidyarambha',
      'upanayana',
      'vedarambha',
      'keshanta',
      'samavartana',
      'marriage',
      'antyeshti',
      'election_nomination',
      'oath_taking',
      'campaign_yatra',
      'film_mahurat',
      'media_tech_launch',
      'company_registration',
      'bahikhata',
      'karz_mukti',
      'bhoomi_pujan',
      'kupa_khanan',
      'dwar_sthapana',
      'griha_pravesh',
      'dev_pratishtha',
      'agriculture_plowing',
      'agriculture_harvest',
      'surgery',
      'medicine_start',
      'job_joining',
      'travel',
    ];

    for (const purpose of keyPurposes) {
      const report = findAuspiciousMuhurtas({
        purpose,
        startDate: '2026-04-20',
        daysToScan: 10,
        ...DELHI_LOC,
        natalMoonNakshatraIndex: 3, // Rohini
        natalMoonSignIndex: 1, // Taurus
      });
      expect(report.purpose).toBe(purpose);
      expect(report.allResults.length).toBe(10);
      expect(report.bestDates.length).toBeGreaterThan(0);
      expect(report.bestDates.every((day) => day.windows.length > 0)).toBe(true);
      expect(report.ruleSummary.rulingPlanetsEn.length).toBeGreaterThan(5);
      expect(report.ruleSummary.rulingPlanetsHi.length).toBeGreaterThan(5);
      expect(report.ruleSummary.favLagnasEn.length).toBeGreaterThan(5);
      expect(report.ruleSummary.keyExclusionsEn.length).toBeGreaterThan(5);
    }
  }, 90000);;

  it('keeps General Muhurta independent of natal Moon inputs', () => {
    const general = findAuspiciousMuhurtas({
      purpose: 'marriage',
      startDate: '2027-01-05',
      daysToScan: 7,
      ...DELHI_LOC,
    });
    expect(general.allResults.length).toBe(7);
    expect(general.allResults.every((d) =>
      !d.strengthsEn.some((s) => /Tarabala|Chandrabala/i.test(s)) &&
      !d.cautionsEn.some((s) => /Tarabala|Chandrabala/i.test(s))
    )).toBe(true);

    const personal = findAuspiciousMuhurtas({
      purpose: 'marriage',
      startDate: '2027-01-05',
      daysToScan: 7,
      ...DELHI_LOC,
      natalMoonNakshatraIndex: 3,
      natalMoonSignIndex: 1,
    });
    expect(personal.allResults.some((d) =>
      d.strengthsEn.some((s) => /Tarabala|Chandrabala/i.test(s)) ||
      d.cautionsEn.some((s) => /Tarabala|Chandrabala/i.test(s))
    )).toBe(true);
  });

  it('flags Kharmas caution in mid-December (Sun in Sagittarius) for marriage & griha_pravesh', () => {
    const marriageDec = findAuspiciousMuhurtas({
      purpose: 'marriage',
      startDate: '2026-12-20',
      daysToScan: 7,
      ...DELHI_LOC,
    });
    expect(marriageDec.allResults.length).toBe(7);
    const hasKharmasFlag = marriageDec.allResults.every((d) =>
      d.cautionsEn.some((c) => /kharmas|dhanur/i.test(c))
    );
    expect(hasKharmasFlag).toBe(true);

    const grihaDec = findAuspiciousMuhurtas({
      purpose: 'griha_pravesh',
      startDate: '2026-12-20',
      daysToScan: 7,
      ...DELHI_LOC,
    });
    expect(
      grihaDec.allResults.every((d) => d.cautionsEn.some((c) => /kharmas|dhanur/i.test(c)))
    ).toBe(true);
  });

  it('never marks Amavasya as auspicious even when Purnima (15) is favorable', () => {
    const plow = findAuspiciousMuhurtas({
      purpose: 'agriculture_plowing',
      startDate: '2027-01-05',
      daysToScan: 7,
      ...DELHI_LOC,
    });
    const amavasyaDay = plow.allResults.find((d) => /amavasya/i.test(d.tithiName));
    expect(amavasyaDay).toBeDefined();
    expect(amavasyaDay!.cautionsEn.some((c) => /avoided tithi|amavasya/i.test(c))).toBe(true);
    expect(amavasyaDay!.strengthsEn.some((s) => /amavasya/i.test(s))).toBe(false);
    expect(amavasyaDay!.verdict).toBe('Avoid');
    expect(amavasyaDay!.windows).toHaveLength(0);
    expect(plow.bestDates.some((d) => d.date === amavasyaDay!.date)).toBe(false);
    // The finder must not fabricate a fixed 08:30–10:00 Choghadiya interval.
    expect(plow.allResults.every((d) =>
      !d.windows.some((w) => w.startTime === '08:30' && w.endTime === '10:00')
    )).toBe(true);
  });

  it('computes sunrise-anchored Jain Pachchakkhan, Panchaka Rahita, and Shubha Horai reports', () => {
    const jain = computeJainPachchakkhanReport({
      dateIso: '2026-04-20',
      ...DELHI_LOC,
      settings: DEFAULT_SETTINGS,
    });
    expect(jain.timings.length).toBeGreaterThanOrEqual(5);
    expect(jain.sunriseStr).toMatch(/\d{2}:\d{2}/);
    expect(jain.sunsetStr).toMatch(/\d{2}:\d{2}/);

    const panchaka = computePanchakaRahitaReport({
      dateIso: '2026-04-20',
      ...DELHI_LOC,
      settings: DEFAULT_SETTINGS,
    });
    expect(panchaka.slots.length).toBe(12);
    expect(panchaka.shubhCount).toBeGreaterThanOrEqual(0);

    const horai = computeShubhaHoraiAndAbhijit({
      dateIso: '2026-04-20',
      ...DELHI_LOC,
      settings: DEFAULT_SETTINGS,
    });
    expect(horai.dayHoras.length).toBe(12);
    expect(horai.nightHoras.length).toBe(12);
    expect(horai.abhijitStart).toMatch(/\d{2}:\d{2}/);
    expect(horai.brahmaMuhurat.length).toBeGreaterThan(5);
  });

  it('runs multiple purpose evaluators through the shared-timeline batch API', () => {
    const purposes: MuhurtaPurpose[] = ['marriage', 'griha_pravesh', 'job_joining'];
    const batch = findAuspiciousMuhurtaCandidatesBatch({
      ...DELHI_LOC,
      startDate: '2027-01-15',
      daysToScan: 2,
      purposes,
    });
    expect(Object.keys(batch).sort()).toEqual([...purposes].sort());
    for (const purpose of purposes) {
      expect(batch[purpose].purpose).toBe(purpose);
      expect(batch[purpose].scannedDays).toBe(2);
      expect(batch[purpose].days['2027-01-15']).toBeDefined();
      expect(batch[purpose].days['2027-01-16']).toBeDefined();
      expect(batch[purpose].days['2027-01-15'].sampleStepMinutes).toBe(30);
      expect(batch[purpose].days['2027-01-16'].sampleStepMinutes).toBe(30);
    }
  });


  it('covers all 43 purposes in one batch and preserves single-purpose window parity', () => {
    const allPurposes = Object.keys(PURPOSE_META) as MuhurtaPurpose[];
    const query = { ...DELHI_LOC, startDate: '2027-01-15', daysToScan: 1 };
    const batch = findAuspiciousMuhurtaCandidatesBatch({ ...query, purposes: allPurposes });
    expect(Object.keys(batch)).toHaveLength(43);
    for (const purpose of allPurposes) {
      expect(batch[purpose].days['2027-01-15']).toBeDefined();
    }

    const single = findAuspiciousMuhurtas({ ...query, purpose: 'marriage' });
    const batchMarriage = batch.marriage.days['2027-01-15'].windows.map((window) => ({
      startTime: window.startTimeLocal,
      endTime: window.endTimeLocal,
    }));
    const singleMarriage = single.allResults[0].windows.map((window) => ({
      startTime: window.startTime,
      endTime: window.endTime,
    }));
    expect(batchMarriage).toEqual(singleMarriage);
  }, 90000);

});
