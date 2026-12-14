import React, { useEffect, useState } from 'react';
import {
  run24HourQuestionnaireBtr,
  type BtrDatedEvent,
  type BtrDatedEventType,
  type MoleZone,
  type NashtaJatakaQuestionnaire,
  type NashtaJatakaResult,
} from '../../astro/nashtaJatakaBtrEngine';
import type { CalcSettings, ChartData } from '../../astro/types';
import { DEFAULT_SETTINGS } from '../../data/cities';
import { useLanguage } from '../../i18n/LanguageContext';

interface NashtaJatakaBtrPanelProps {
  chart: ChartData;
  settings?: CalcSettings;
  onApplyBirthTime?: (newTime: string) => void;
}

const MOLE_OPTIONS: Array<{ id: MoleZone; labelEn: string; labelHi: string }> = [
  { id: 'head_face', labelEn: 'Head / Face', labelHi: 'सिर / चेहरा' },
  { id: 'neck_throat', labelEn: 'Neck / Throat', labelHi: 'गर्दन / गला' },
  { id: 'arms_shoulders', labelEn: 'Arms / Shoulders', labelHi: 'भुजा / कंधे' },
  { id: 'chest', labelEn: 'Chest', labelHi: 'छाती' },
  { id: 'stomach', labelEn: 'Stomach', labelHi: 'पेट' },
  { id: 'back_waist', labelEn: 'Back / Waist', labelHi: 'पीठ / कमर' },
  { id: 'legs_knees', labelEn: 'Thighs / Knees', labelHi: 'जांघ / घुटने' },
  { id: 'feet', labelEn: 'Feet / Ankles', labelHi: 'पैर / टखने' },
];

const DEFAULT_Q: NashtaJatakaQuestionnaire = {
  height: 'average',
  frame: 'medium',
  complexion: 'wheatish',
  moleZones: [],
  hobbyFocus: 'tech_reading',
  sleepRoutine: 'balanced',
  fatherDomain: 'unknown',
  motherSupport: 'strong_nurturing',
  siblingsCount: 'one_or_two',
  extendedFamilySupport: 'self_made',
  educationStatus: 'bachelor_completed',
  educationStream: 'tech_science',
  professionMode: 'job_service',
  maritalStatus: 'married',
  childrenCount: 'one',
  ownsProperty: 'yes_owned',
  foreignTravel: 'short_trips',
  pilgrimage: 'rare',
  events: [],
};

function loadDiaryEventsForProfile(profileId: string): BtrDatedEvent[] {
  try {
    const raw = localStorage.getItem('av_actual_life_events_v1');
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<{ id?: string; profileId?: string; date?: string; category?: string; title?: string }>;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((e) => (!e.profileId || e.profileId === profileId) && typeof e.date === 'string' && /^\d{4}/.test(e.date))
      .slice(0, 10)
      .map((e, i) => {
        const year = parseInt(e.date!.slice(0, 4), 10);
        const month = parseInt(e.date!.slice(5, 7), 10) || undefined;
        const cat = (e.category ?? '').toLowerCase();
        const type: BtrDatedEventType = cat.includes('marri')
          ? 'marriage'
          : cat.includes('health') || cat.includes('accid')
            ? 'accident_surgery'
            : cat.includes('travel') || cat.includes('foreign')
              ? 'foreign_travel'
              : cat.includes('prop') || cat.includes('home')
                ? 'property_purchase'
                : 'job_change_or_promotion';
        return { id: e.id || `diary-${i}`, type, year, month, note: e.title };
      });
  } catch {
    return [];
  }
}

export const NashtaJatakaBtrPanel: React.FC<NashtaJatakaBtrPanelProps> = ({
  chart,
  settings,
  onApplyBirthTime,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [scanMode, setScanMode] = useState<'24h' | '15m'>('24h');
  const [q, setQ] = useState<NashtaJatakaQuestionnaire>(DEFAULT_Q);
  const [newEvType, setNewEvType] = useState<BtrDatedEventType>('career_start');
  const [newEvYear, setNewEvYear] = useState<string>('2016');
  const [newEvMonth, setNewEvMonth] = useState<string>('');
  const [result, setResult] = useState<NashtaJatakaResult | null>(null);
  const [appliedTime, setAppliedTime] = useState<string | null>(null);
  const [expandedIdx, setExpandedIdx] = useState<number | null>(0);

  // Reset stale results when user switches chart profile, and auto-import diary events if present
  useEffect(() => {
    setResult(null);
    setAppliedTime(null);
    const diary = loadDiaryEventsForProfile(chart.input.id);
    if (diary.length > 0) {
      setQ((prev) => ({ ...prev, events: diary }));
    }
  }, [chart.input.id]);

  const toggleMole = (zone: MoleZone) => {
    setQ((prev) => ({
      ...prev,
      moleZones: prev.moleZones.includes(zone)
        ? prev.moleZones.filter((z) => z !== zone)
        : [...prev.moleZones, zone],
    }));
  };

  const addDatedEvent = () => {
    const yr = parseInt(newEvYear, 10);
    if (!yr || yr < 1920 || yr > 2100) return;
    const mo = newEvMonth ? Math.min(12, Math.max(1, parseInt(newEvMonth, 10) || 1)) : undefined;
    const ev: BtrDatedEvent = { id: `ev-${Date.now()}-${Math.random()}`, type: newEvType, year: yr, month: mo };
    setQ((prev) => ({ ...prev, events: [...prev.events, ev] }));
  };

  const removeDatedEvent = (id: string) => {
    setQ((prev) => ({ ...prev, events: prev.events.filter((e) => e.id !== id) }));
  };

  const handleRun = () => {
    setAppliedTime(null);
    const res = run24HourQuestionnaireBtr(chart.input, settings || DEFAULT_SETTINGS, q, scanMode);
    setResult(res);
    setExpandedIdx(0);
  };

  return (
    <div style={{ background: 'var(--bg-elevated)', borderRadius: '10px', border: '1.5px solid var(--accent)', padding: '20px', display: 'grid', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h4 style={{ margin: 0, fontSize: '17px', color: 'var(--text)' }}>
            {isHi ? 'तार्किक जन्म-समय शोधन (BTR — अज्ञात या अनुमानित समय)' : 'Unified Logical Birth-Time Rectification (Unknown or Approximate Time)'}
          </h4>
          <p className="muted" style={{ margin: '4px 0 0', fontSize: '12.5px' }}>
            {isHi
              ? 'कद, वजन, रंग, अनेक तिल (भाव अनुसार), शिक्षा, संतान, तीर्थ, परिवार व अनेक तिथियुक्त घटनाओं के आधार पर D-1, D-3, D-7, D-9, D-10, D-24, विंशोत्तरी/चर दशा व गोचर से सटीक समय निकालें।'
              : 'Evaluates height, frame, complexion, house-based moles/scars, education breaks, children, pilgrimage, family & unlimited dated events across D-1/D-3/D-7/D-9/D-10/D-24, Vimshottari + Chara Dasha & Double Transit.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '6px' }}>
          <button type="button" className={`btn btn-sm ${scanMode === '24h' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setScanMode('24h')}>
            {isHi ? 'अज्ञात समय (24 घंटे स्कैन)' : 'Unknown Time (24h Scan)'}
          </button>
          <button type="button" className={`btn btn-sm ${scanMode === '15m' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setScanMode('15m')}>
            {isHi ? 'अनुमानित समय (±15 मिनट)' : 'Approx Time (±15m Fine-Tune)'}
          </button>
        </div>
      </div>

      {/* SECTION A: BODY & APPEARANCE */}
      <div className="card" style={{ padding: '14px', background: 'var(--bg-subtle)', display: 'grid', gap: '10px' }}>
        <strong style={{ fontSize: '13.5px' }}>{isHi ? 'भाग 1: शारीरिक बनावट, रंग व तिल/निशान' : 'Part 1: Body Height, Frame, Complexion & Moles/Scars'}</strong>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px', fontSize: '12.5px' }}>
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>{isHi ? 'कद (Height)' : 'Height'}</span>
            <select className="input" value={q.height} onChange={(e) => setQ({ ...q, height: e.target.value as NashtaJatakaQuestionnaire['height'] })}>
              <option value="short">{isHi ? 'छोटा कद (Short)' : 'Short'}</option>
              <option value="average">{isHi ? 'मध्यम कद (Average)' : 'Average'}</option>
              <option value="tall">{isHi ? 'लंबा कद (Tall)' : 'Tall'}</option>
            </select>
          </label>
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>{isHi ? 'शारीरिक गठन (Thin / Fat)' : 'Body Frame (Thin / Heavy)'}</span>
            <select className="input" value={q.frame} onChange={(e) => setQ({ ...q, frame: e.target.value as NashtaJatakaQuestionnaire['frame'] })}>
              <option value="thin">{isHi ? 'पतला / दुबला (Thin)' : 'Thin / Lean'}</option>
              <option value="medium">{isHi ? 'मध्यम / गठीला (Medium)' : 'Medium / Athletic'}</option>
              <option value="heavy">{isHi ? 'भारी / मोटा (Broad/Heavy)' : 'Broad / Heavy'}</option>
            </select>
          </label>
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>{isHi ? 'त्वचा का रंग (Complexion)' : 'Skin Complexion'}</span>
            <select className="input" value={q.complexion} onChange={(e) => setQ({ ...q, complexion: e.target.value as NashtaJatakaQuestionnaire['complexion'] })}>
              <option value="fair">{isHi ? 'गोरा (Fair)' : 'Fair'}</option>
              <option value="wheatish">{isHi ? 'गेहुंआ (Wheatish)' : 'Wheatish'}</option>
              <option value="dark">{isHi ? 'सांवला / गहरा (Dusky/Dark)' : 'Dusky / Dark'}</option>
            </select>
          </label>
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>{isHi ? 'दिनचर्या (Daily Routine)' : 'Daily Routine'}</span>
            <select className="input" value={q.sleepRoutine} onChange={(e) => setQ({ ...q, sleepRoutine: e.target.value as NashtaJatakaQuestionnaire['sleepRoutine'] })}>
              <option value="balanced">Balanced</option>
              <option value="early_bird">Early Riser</option>
              <option value="night_owl">Night Owl</option>
            </select>
          </label>
        </div>

        <div style={{ fontSize: '12.5px' }}>
          <span style={{ display: 'block', marginBottom: '6px' }}>{isHi ? 'शरीर पर तिल / निशान / चोट के स्थान (एक से अधिक चुन सकते हैं):' : 'Moles, Scars or Birthmarks (select all that apply):'}</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {MOLE_OPTIONS.map((m) => (
              <button key={m.id} type="button" className={`btn btn-sm ${q.moleZones.includes(m.id) ? 'btn-primary' : 'btn-outline'}`} onClick={() => toggleMole(m.id)}>
                {isHi ? m.labelHi : m.labelEn}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION B: EDUCATION, HOBBIES & FAMILY */}
      <div className="card" style={{ padding: '14px', background: 'var(--bg-subtle)', display: 'grid', gap: '10px' }}>
        <strong style={{ fontSize: '13.5px' }}>{isHi ? 'भाग 2: शिक्षा, रुचि, परिवार, संतान व जीवन स्थिति' : 'Part 2: Education, Hobbies, Family, Children & Lifestyle'}</strong>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))', gap: '10px', fontSize: '12.5px' }}>
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>{isHi ? 'शिक्षा की स्थिति' : 'Education Outcome'}</span>
            <select className="input" value={q.educationStatus} onChange={(e) => setQ({ ...q, educationStatus: e.target.value as NashtaJatakaQuestionnaire['educationStatus'] })}>
              <option value="bachelor_completed">Bachelor / Degree Completed</option>
              <option value="higher_completed">Higher Degree (Master/PhD)</option>
              <option value="stopped_early">Stopped / Discontinued Studies</option>
              <option value="failed_or_restarted">Failed / Break & Restarted</option>
            </select>
          </label>
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>{isHi ? 'शिक्षा विषय (D-24)' : 'Education Stream (D-24)'}</span>
            <select className="input" value={q.educationStream} onChange={(e) => setQ({ ...q, educationStream: e.target.value as NashtaJatakaQuestionnaire['educationStream'] })}>
              <option value="tech_science">Engineering / IT / Science</option>
              <option value="commerce_finance">Commerce / Finance / MBA</option>
              <option value="medical_bio">Medical / Biology / Pharma</option>
              <option value="arts_law_humanities">Arts / Law / Humanities</option>
            </select>
          </label>
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>{isHi ? 'व्यवसाय / नौकरी (D-10)' : 'Profession Mode (D-10)'}</span>
            <select className="input" value={q.professionMode} onChange={(e) => setQ({ ...q, professionMode: e.target.value as NashtaJatakaQuestionnaire['professionMode'] })}>
              <option value="job_service">Private / Corporate Job</option>
              <option value="business_self">Business / Self-Employed</option>
              <option value="govt_leadership">Govt / Leadership</option>
              <option value="creative_healing">Creative / Advisory / Healing</option>
            </select>
          </label>
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>{isHi ? 'रुचियाँ व शौक' : 'Primary Hobbies & Likes'}</span>
            <select className="input" value={q.hobbyFocus} onChange={(e) => setQ({ ...q, hobbyFocus: e.target.value as NashtaJatakaQuestionnaire['hobbyFocus'] })}>
              <option value="tech_reading">Reading, Tech & Strategy</option>
              <option value="music_art">Music, Art, Cinema & Food</option>
              <option value="sports_fitness">Sports & Fitness</option>
              <option value="spiritual_travel">Spirituality & Pilgrimage</option>
              <option value="business_networking">Networking & Trade</option>
            </select>
          </label>
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>{isHi ? 'पिता का कार्यक्षेत्र' : 'Father’s Domain'}</span>
            <select className="input" value={q.fatherDomain} onChange={(e) => setQ({ ...q, fatherDomain: e.target.value as NashtaJatakaQuestionnaire['fatherDomain'] })}>
              <option value="unknown">Not Specified</option>
              <option value="govt_authority">Govt / Authority</option>
              <option value="business_finance">Business / Finance</option>
              <option value="tech_engineering">Technical / Defense</option>
              <option value="teaching_advisory">Teaching / Law / Advisory</option>
            </select>
          </label>
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>{isHi ? 'माता की स्थिति' : 'Mother’s Support'}</span>
            <select className="input" value={q.motherSupport} onChange={(e) => setQ({ ...q, motherSupport: e.target.value as NashtaJatakaQuestionnaire['motherSupport'] })}>
              <option value="strong_nurturing">Strong & Nurturing</option>
              <option value="working_independent">Working / Independent</option>
              <option value="health_struggle">Health / Domestic Struggle</option>
            </select>
          </label>
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>{isHi ? 'पैतृक बनाम मातृ पक्ष' : 'Paternal vs Maternal Support'}</span>
            <select className="input" value={q.extendedFamilySupport} onChange={(e) => setQ({ ...q, extendedFamilySupport: e.target.value as NashtaJatakaQuestionnaire['extendedFamilySupport'] })}>
              <option value="self_made">Self-Made</option>
              <option value="paternal_strong">Strong Paternal Support</option>
              <option value="maternal_strong">Strong Maternal Support</option>
            </select>
          </label>
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>{isHi ? 'भाई-बहन (D-3)' : 'Siblings (D-3)'}</span>
            <select className="input" value={q.siblingsCount} onChange={(e) => setQ({ ...q, siblingsCount: e.target.value as NashtaJatakaQuestionnaire['siblingsCount'] })}>
              <option value="one_or_two">1–2 Siblings</option>
              <option value="three_plus">3+ Siblings</option>
              <option value="only_child">Only Child</option>
            </select>
          </label>
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>{isHi ? 'वैवाहिक स्थिति (D-9)' : 'Marital Status (D-9)'}</span>
            <select className="input" value={q.maritalStatus} onChange={(e) => setQ({ ...q, maritalStatus: e.target.value as NashtaJatakaQuestionnaire['maritalStatus'] })}>
              <option value="married">Married</option>
              <option value="unmarried">Unmarried</option>
              <option value="delayed_or_separated">Delayed / Friction</option>
            </select>
          </label>
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>{isHi ? 'संतान (D-7)' : 'Children (D-7)'}</span>
            <select className="input" value={q.childrenCount} onChange={(e) => setQ({ ...q, childrenCount: e.target.value as NashtaJatakaQuestionnaire['childrenCount'] })}>
              <option value="one">1 Child</option>
              <option value="two_plus">2+ Children</option>
              <option value="none">None Yet</option>
            </select>
          </label>
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>{isHi ? 'स्वयं का मकान/संपत्ति' : 'Own Property'}</span>
            <select className="input" value={q.ownsProperty} onChange={(e) => setQ({ ...q, ownsProperty: e.target.value as NashtaJatakaQuestionnaire['ownsProperty'] })}>
              <option value="yes_owned">Yes (Owned)</option>
              <option value="rented_or_delayed">Rented / Delayed</option>
            </select>
          </label>
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>{isHi ? 'विदेश यात्रा व तीर्थ' : 'Foreign Travel'}</span>
            <select className="input" value={q.foreignTravel} onChange={(e) => setQ({ ...q, foreignTravel: e.target.value as NashtaJatakaQuestionnaire['foreignTravel'] })}>
              <option value="short_trips">Short Trips</option>
              <option value="settled_or_frequent">Settled / Frequent</option>
              <option value="none">None</option>
            </select>
          </label>
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>{isHi ? 'तीर्थ यात्रा' : 'Pilgrimage'}</span>
            <select className="input" value={q.pilgrimage} onChange={(e) => setQ({ ...q, pilgrimage: e.target.value as NashtaJatakaQuestionnaire['pilgrimage'] })}>
              <option value="rare">Occasional / Rare</option>
              <option value="frequent">Frequent / Deeply Drawn</option>
            </select>
          </label>
        </div>
      </div>

      {/* SECTION C: UNLIMITED DATED LIFE EVENTS */}
      <div className="card" style={{ padding: '14px', background: 'var(--bg-subtle)', display: 'grid', gap: '10px' }}>
        <strong style={{ fontSize: '13.5px' }}>
          {isHi ? 'भाग 3: जीवन की अनेक तिथियाँ / घटनाएं जोड़ें (वर्ष + माह वैकल्पिक)' : 'Part 3: Add Multiple Dated Life Events (Year + Optional Month)'}
        </strong>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <select className="input" style={{ width: 'auto' }} value={newEvType} onChange={(e) => setNewEvType(e.target.value as BtrDatedEventType)}>
            <option value="career_start">Career Start / First Job</option>
            <option value="job_change_or_promotion">Job Change / Promotion</option>
            <option value="marriage">Marriage</option>
            <option value="childbirth">Childbirth</option>
            <option value="accident_surgery">Accident / Surgery</option>
            <option value="hospitalization">Hospitalization / Illness</option>
            <option value="exam_success">Exam Success / Award</option>
            <option value="exam_failure_or_break">Study Break / Exam Failure</option>
            <option value="property_purchase">Property / Home Purchase</option>
            <option value="foreign_travel">Foreign Travel / Relocation</option>
            <option value="pilgrimage">Major Pilgrimage</option>
            <option value="litigation_court">Litigation / Court Case</option>
            <option value="parent_crisis">Parental Loss / Crisis</option>
          </select>
          <input type="number" className="input" style={{ width: '90px' }} value={newEvYear} onChange={(e) => setNewEvYear(e.target.value)} placeholder="Year" />
          <input type="number" min={1} max={12} className="input" style={{ width: '90px' }} value={newEvMonth} onChange={(e) => setNewEvMonth(e.target.value)} placeholder="Mo (1-12)" />
          <button type="button" className="btn btn-outline btn-sm" onClick={addDatedEvent}>
            + {isHi ? 'घटना जोड़ें' : 'Add Event'}
          </button>
        </div>

        {q.events.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {q.events.map((ev) => (
              <span key={ev.id} className="badge badge-neutral" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '5px 10px' }}>
                <strong>{ev.type.replace(/_/g, ' ')} ({ev.year}{ev.month ? `-${String(ev.month).padStart(2, '0')}` : ''})</strong>
                <button type="button" onClick={() => removeDatedEvent(ev.id)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#dc2626', fontWeight: 700 }}>✕</button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div>
        <button type="button" className="btn btn-primary" onClick={handleRun} style={{ fontWeight: 700 }}>
          {scanMode === '24h'
            ? (isHi ? '24 घंटे स्कैन करें व सटीक जन्म-समय निकालें' : 'Scan All 24 Hours & Find Exact Birth Time')
            : (isHi ? 'वर्तमान समय के ±15 मिनट में सुधार करें' : 'Fine-Tune Around Current Time (±15m)')}
        </button>
      </div>

      {result && (
        <div style={{ display: 'grid', gap: '10px' }}>
          <div className="muted" style={{ fontSize: '12.5px' }}>
            {isHi ? `कुल ${result.candidatesScanned} कुंडलियां (D-1 से D-24, विंशोत्तरी/चर दशा व गोचर) जांची गईं:` : `Scanned ${result.candidatesScanned} candidate charts (D-1 to D-24, Vimshottari + Chara Dasha & Transit):`}
          </div>
          {result.topCandidates.map((cand, idx) => (
            <div key={`${cand.time}-${idx}`} className="card" style={{ padding: '12px', border: idx === 0 ? '1.5px solid var(--accent)' : '1px solid var(--border)', display: 'grid', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <div style={{ fontSize: '15px', fontWeight: 800 }}>
                    #{idx + 1} <span className="mono">{cand.time}</span> · {cand.d1Lagna} (D-9: {cand.d9Lagna}, D-10: {cand.d10Lagna}, KP Sub: {cand.kpSubLord})
                  </div>
                  <div className="muted" style={{ fontSize: '12px' }}>
                    {cand.pranapadaAligned ? 'Pranapada ✓ · ' : ''}{cand.kundaAligned ? 'Kunda ✓ · ' : ''}
                    {cand.checks.filter((c) => c.passed).length}/{cand.checks.length} checks passed
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="badge badge-accent mono">{cand.confidencePct}% Match</span>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setExpandedIdx(expandedIdx === idx ? null : idx)}>
                    {expandedIdx === idx ? 'Hide Proof' : 'Why This Time?'}
                  </button>
                  {onApplyBirthTime && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        onApplyBirthTime(cand.time);
                        setAppliedTime(cand.time);
                      }}
                    >
                      {appliedTime === cand.time ? (isHi ? 'लागू ✓' : 'Applied ✓') : (isHi ? 'यह समय लागू करें' : 'Apply This Time')}
                    </button>
                  )}
                </div>
              </div>

              {expandedIdx === idx && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '4px', paddingTop: '6px', borderTop: '1px solid var(--border)', fontSize: '12px' }}>
                  {cand.checks.map((ck, cIdx) => (
                    <div key={cIdx} style={{ color: ck.passed ? 'var(--good, #15803d)' : 'var(--text-muted)' }}>
                      {ck.passed ? '✓' : '✗'} {isHi ? ck.labelHi : ck.labelEn}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
