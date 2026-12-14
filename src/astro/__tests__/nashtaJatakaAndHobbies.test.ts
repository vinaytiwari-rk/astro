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

describe('General Prediction Hobbies & Logical Multi-Event BTR', () => {
  it('includes Hobbies, Interests & Personal Likes in General Prediction Dossier', () => {
    const chart = calculateChart(sampleInput, DEFAULT_SETTINGS);
    const dossier = computeLifeSnapshotDossierReport(chart);
    const p1 = dossier.pillars.find((p) => p.id === 'physical_persona')!;
    const hobbiesAttr = p1.attributes.find((a) => a.id === 'attr_hobbies_likes');
    expect(hobbiesAttr).toBeDefined();
    expect(hobbiesAttr!.valueEn.length).toBeGreaterThan(10);
    expect(hobbiesAttr!.valueHi.length).toBeGreaterThan(10);
  });

  it('scans 24 hours & ±15m using separated body traits, multi-moles, education breaks & multiple dated events', () => {
    const questionnaire: NashtaJatakaQuestionnaire = {
      height: 'tall',
      frame: 'thin',
      complexion: 'wheatish',
      moleZones: ['head_face', 'arms_shoulders'],
      hobbyFocus: 'tech_reading',
      sleepRoutine: 'early_bird',
      fatherDomain: 'govt_authority',
      motherSupport: 'strong_nurturing',
      siblingsCount: 'one_or_two',
      extendedFamilySupport: 'paternal_strong',
      educationStatus: 'stopped_early',
      educationStream: 'tech_science',
      professionMode: 'job_service',
      maritalStatus: 'married',
      childrenCount: 'one',
      ownsProperty: 'yes_owned',
      foreignTravel: 'settled_or_frequent',
      pilgrimage: 'frequent',
      events: [
        { id: 'e1', type: 'accident_surgery', year: 2006, month: 4 },
        { id: 'e2', type: 'accident_surgery', year: 2012 },
        { id: 'e3', type: 'career_start', year: 2015, month: 8 },
        { id: 'e4', type: 'marriage', year: 2019, month: 11 },
      ],
    };

    const res24 = run24HourQuestionnaireBtr(sampleInput, DEFAULT_SETTINGS, questionnaire, '24h');
    expect(res24.mode).toBe('24h');
    expect(res24.candidatesScanned).toBeGreaterThanOrEqual(160);
    expect(res24.topCandidates.length).toBeGreaterThanOrEqual(3);
    expect(res24.topCandidates[0].kpSubLord).toBeTruthy();
    expect(res24.topCandidates[0].checks.length).toBeGreaterThanOrEqual(17);
    expect(res24.topCandidates[0].confidencePct).toBeGreaterThanOrEqual(res24.topCandidates[1].confidencePct);

    const res15 = run24HourQuestionnaireBtr(sampleInput, DEFAULT_SETTINGS, questionnaire, '15m');
    expect(res15.mode).toBe('15m');
    expect(res15.topCandidates.length).toBeGreaterThan(0);
  });
});
