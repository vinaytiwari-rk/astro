import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../../data/cities';
import { calculateChart } from '../calculator';
import { run24HourQuestionnaireBtr, type NashtaJatakaQuestionnaire } from '../nashtaJatakaBtrEngine';
import { computeLifeSnapshotDossierReport } from '../predictions/lifeSnapshotDossierEngine';

const sampleInput = {
  id: 'btr-24h-test',
  name: 'BTR Test Native',
  date: '1992-08-18',
  time: '12:00:00',
  timezone: 'Asia/Kolkata',
  city: 'New Delhi',
  latitude: 28.6139,
  longitude: 77.209,
};

describe('General Prediction Hobbies & 24-Hour Questionnaire BTR', () => {
  it('includes Hobbies, Interests & Personal Likes in General Prediction Dossier', () => {
    const chart = calculateChart(sampleInput, DEFAULT_SETTINGS);
    const dossier = computeLifeSnapshotDossierReport(chart);
    const p1 = dossier.pillars.find((p) => p.id === 'physical_persona')!;
    const hobbiesAttr = p1.attributes.find((a) => a.id === 'attr_hobbies_likes');
    expect(hobbiesAttr).toBeDefined();
    expect(hobbiesAttr!.valueEn.length).toBeGreaterThan(10);
    expect(hobbiesAttr!.valueHi.length).toBeGreaterThan(10);
  });

  it('scans all 24 hours using multi-domain life questionnaire and returns top 3 exact times', () => {
    const questionnaire: NashtaJatakaQuestionnaire = {
      bodyBuild: 'athletic',
      moleOrScarZone: 'head_face',
      hobbyFocus: 'tech_reading',
      sleepRoutine: 'early_bird',
      fatherDomain: 'govt_authority',
      motherSupport: 'strong_nurturing',
      siblingsCount: 'one_or_two',
      extendedFamilySupport: 'paternal_strong',
      educationStream: 'tech_science',
      professionMode: 'job_service',
      careerStartYear: 2015,
      maritalStatus: 'married',
      marriageYear: 2019,
      childrenCount: 'one',
      ownsProperty: 'yes_owned',
      foreignTravel: 'settled_or_frequent',
      pilgrimage: 'frequent',
      majorIncident: 'exam_success',
      incidentYear: 2014,
    };

    const res = run24HourQuestionnaireBtr(sampleInput, DEFAULT_SETTINGS, questionnaire);
    expect(res.candidatesScanned).toBeGreaterThanOrEqual(110);
    expect(res.topCandidates).toHaveLength(3);
    expect(res.topCandidates[0].confidencePct).toBeGreaterThanOrEqual(res.topCandidates[1].confidencePct);
    for (const c of res.topCandidates) {
      expect(c.time).toMatch(/^\d{2}:\d{2}:\d{2}$/);
      expect(c.d1Lagna).toBeTruthy();
      expect(c.d9Lagna).toBeTruthy();
      expect(c.d10Lagna).toBeTruthy();
    }
  });
});
