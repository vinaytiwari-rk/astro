import React, { useState } from 'react';
import {
  run24HourQuestionnaireBtr,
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

const DEFAULT_Q: NashtaJatakaQuestionnaire = {
  bodyBuild: 'medium',
  moleOrScarZone: 'none',
  hobbyFocus: 'tech_reading',
  sleepRoutine: 'balanced',
  fatherDomain: 'unknown',
  motherSupport: 'strong_nurturing',
  siblingsCount: 'one_or_two',
  extendedFamilySupport: 'self_made',
  educationStream: 'tech_science',
  professionMode: 'job_service',
  careerStartYear: undefined,
  maritalStatus: 'married',
  marriageYear: undefined,
  childrenCount: 'one',
  ownsProperty: 'yes_owned',
  foreignTravel: 'short_trips',
  pilgrimage: 'rare',
  majorIncident: 'none',
  incidentYear: undefined,
};

export const NashtaJatakaBtrPanel: React.FC<NashtaJatakaBtrPanelProps> = ({
  chart,
  settings,
  onApplyBirthTime,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [q, setQ] = useState<NashtaJatakaQuestionnaire>(DEFAULT_Q);
  const [result, setResult] = useState<NashtaJatakaResult | null>(null);
  const [appliedTime, setAppliedTime] = useState<string | null>(null);

  const handleRun = () => {
    setAppliedTime(null);
    const res = run24HourQuestionnaireBtr(chart.input, settings || DEFAULT_SETTINGS, q);
    setResult(res);
  };

  return (
    <div style={{ background: 'var(--bg-elevated)', borderRadius: '10px', border: '1.5px solid var(--accent)', padding: '20px', display: 'grid', gap: '14px' }}>
      <div>
        <h4 style={{ margin: 0, fontSize: '16px', color: 'var(--text)' }}>
          {isHi ? 'अज्ञात जन्म-समय शोधन (24-घंटे प्रश्नावली BTR / नष्ट-जातक)' : 'Unknown Birth-Time Finder (24-Hour Life Questionnaire BTR)'}
        </h4>
        <p className="muted" style={{ margin: '4px 0 0', fontSize: '12.5px' }}>
          {isHi
            ? 'यदि केवल जन्म तिथि ज्ञात है और समय अज्ञात है, तो शरीर के चिह्न, रुचियाँ, माता-पिता, भाई-बहन, शिक्षा, विवाह, संतान, घर, विदेश व प्रमुख घटनाओं के आधार पर 24 घंटे में सटीक लग्न, D-9 व दशा-गोचर से सही समय निकालें।'
            : 'Know only your birth date? Answer questions about body signs, hobbies, parents, siblings, education, profession, marriage, children, property, foreign travel & major incidents to scan all 24 hours (D-1, D-9, D-10, Dasha & Transit) and find the exact birth time.'}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px', fontSize: '12.5px' }}>
        <label style={{ display: 'grid', gap: '4px' }}>
          <span>{isHi ? '1. शारीरिक बनावट (Body Build)' : '1. Body Build'}</span>
          <select className="input" value={q.bodyBuild} onChange={(e) => setQ({ ...q, bodyBuild: e.target.value as NashtaJatakaQuestionnaire['bodyBuild'] })}>
            <option value="medium">Medium / Balanced</option>
            <option value="lean">Lean / Tall</option>
            <option value="athletic">Athletic / Muscular</option>
            <option value="broad">Broad / Well-built</option>
          </select>
        </label>

        <label style={{ display: 'grid', gap: '4px' }}>
          <span>{isHi ? '2. शरीर पर तिल/चिह्न (Body Sign/Mole)' : '2. Mole / Scar / Birthmark Zone'}</span>
          <select className="input" value={q.moleOrScarZone} onChange={(e) => setQ({ ...q, moleOrScarZone: e.target.value as NashtaJatakaQuestionnaire['moleOrScarZone'] })}>
            <option value="none">None / Not Sure</option>
            <option value="head_face">Head / Face / Forehead</option>
            <option value="neck_throat">Neck / Throat</option>
            <option value="arms_shoulders">Arms / Shoulders / Hands</option>
            <option value="chest">Chest / Heart Area</option>
            <option value="stomach">Stomach / Abdomen</option>
            <option value="back_waist">Lower Back / Waist</option>
            <option value="legs_knees">Thighs / Knees</option>
            <option value="feet">Feet / Ankles</option>
          </select>
        </label>

        <label style={{ display: 'grid', gap: '4px' }}>
          <span>{isHi ? '3. प्रमुख रुचि व शौक (Hobbies & Likes)' : '3. Primary Hobbies & Likes'}</span>
          <select className="input" value={q.hobbyFocus} onChange={(e) => setQ({ ...q, hobbyFocus: e.target.value as NashtaJatakaQuestionnaire['hobbyFocus'] })}>
            <option value="tech_reading">Reading, Tech, Puzzles & Strategy</option>
            <option value="music_art">Music, Art, Cinema & Aesthetics</option>
            <option value="sports_fitness">Sports, Fitness & Outdoor Adventure</option>
            <option value="spiritual_travel">Spirituality, Philosophy & Pilgrimage</option>
            <option value="business_networking">Networking, Trade & Social Clubs</option>
          </select>
        </label>

        <label style={{ display: 'grid', gap: '4px' }}>
          <span>{isHi ? '4. दिनचर्या व आदत (Habits)' : '4. Daily Routine / Habit'}</span>
          <select className="input" value={q.sleepRoutine} onChange={(e) => setQ({ ...q, sleepRoutine: e.target.value as NashtaJatakaQuestionnaire['sleepRoutine'] })}>
            <option value="balanced">Balanced Schedule</option>
            <option value="early_bird">Early Riser (Morning Active)</option>
            <option value="night_owl">Night Owl (Late Active)</option>
          </select>
        </label>

        <label style={{ display: 'grid', gap: '4px' }}>
          <span>{isHi ? '5. पिता का कार्यक्षेत्र (Father)' : '5. Father’s Profession / Nature'}</span>
          <select className="input" value={q.fatherDomain} onChange={(e) => setQ({ ...q, fatherDomain: e.target.value as NashtaJatakaQuestionnaire['fatherDomain'] })}>
            <option value="unknown">Not Specified</option>
            <option value="govt_authority">Government / Authority / Admin</option>
            <option value="business_finance">Business / Trade / Finance</option>
            <option value="tech_engineering">Engineering / Technical / Defense</option>
            <option value="teaching_advisory">Teaching / Law / Advisory</option>
          </select>
        </label>

        <label style={{ display: 'grid', gap: '4px' }}>
          <span>{isHi ? '6. माता की स्थिति (Mother)' : '6. Mother’s Life & Support'}</span>
          <select className="input" value={q.motherSupport} onChange={(e) => setQ({ ...q, motherSupport: e.target.value as NashtaJatakaQuestionnaire['motherSupport'] })}>
            <option value="strong_nurturing">Strong Nurturing & Supportive</option>
            <option value="working_independent">Working / Independent</option>
            <option value="health_struggle">Health / Domestic Struggles</option>
          </select>
        </label>

        <label style={{ display: 'grid', gap: '4px' }}>
          <span>{isHi ? '7. भाई-बहन व परिवार (Siblings & Family)' : '7. Siblings & Extended Family'}</span>
          <select className="input" value={q.siblingsCount} onChange={(e) => setQ({ ...q, siblingsCount: e.target.value as NashtaJatakaQuestionnaire['siblingsCount'] })}>
            <option value="one_or_two">1–2 Siblings</option>
            <option value="three_plus">3+ Siblings</option>
            <option value="only_child">Only Child</option>
          </select>
        </label>

        <label style={{ display: 'grid', gap: '4px' }}>
          <span>{isHi ? '8. पैतृक बनाम मातृ पक्ष (Paternal/Maternal)' : '8. Paternal vs Maternal Support'}</span>
          <select className="input" value={q.extendedFamilySupport} onChange={(e) => setQ({ ...q, extendedFamilySupport: e.target.value as NashtaJatakaQuestionnaire['extendedFamilySupport'] })}>
            <option value="self_made">Mostly Self-Made</option>
            <option value="paternal_strong">Strong Paternal Family Support</option>
            <option value="maternal_strong">Strong Maternal Family Support</option>
          </select>
        </label>

        <label style={{ display: 'grid', gap: '4px' }}>
          <span>{isHi ? '9. शिक्षा (Education Stream)' : '9. Education Stream'}</span>
          <select className="input" value={q.educationStream} onChange={(e) => setQ({ ...q, educationStream: e.target.value as NashtaJatakaQuestionnaire['educationStream'] })}>
            <option value="tech_science">Engineering / IT / Science</option>
            <option value="commerce_finance">Commerce / Finance / MBA</option>
            <option value="medical_bio">Medical / Biology / Pharma</option>
            <option value="arts_law_humanities">Arts / Law / Humanities</option>
          </select>
        </label>

        <label style={{ display: 'grid', gap: '4px' }}>
          <span>{isHi ? '10. व्यवसाय/नौकरी (Profession)' : '10. Profession Mode'}</span>
          <select className="input" value={q.professionMode} onChange={(e) => setQ({ ...q, professionMode: e.target.value as NashtaJatakaQuestionnaire['professionMode'] })}>
            <option value="job_service">Private / Corporate Service</option>
            <option value="business_self">Independent Business / Self-Employed</option>
            <option value="govt_leadership">Govt / Leadership / Admin</option>
            <option value="creative_healing">Creative / Advisory / Healing</option>
          </select>
        </label>

        <label style={{ display: 'grid', gap: '4px' }}>
          <span>{isHi ? '11. करियर आरंभ वर्ष (Optional)' : '11. Career Start / Major Job Year'}</span>
          <input type="number" className="input" placeholder="e.g. 2015" value={q.careerStartYear ?? ''} onChange={(e) => setQ({ ...q, careerStartYear: e.target.value ? Number(e.target.value) : undefined })} />
        </label>

        <label style={{ display: 'grid', gap: '4px' }}>
          <span>{isHi ? '12. वैवाहिक स्थिति (Marriage)' : '12. Marital Status'}</span>
          <select className="input" value={q.maritalStatus} onChange={(e) => setQ({ ...q, maritalStatus: e.target.value as NashtaJatakaQuestionnaire['maritalStatus'] })}>
            <option value="married">Married</option>
            <option value="unmarried">Unmarried</option>
            <option value="delayed_or_separated">Delayed Marriage / Friction</option>
          </select>
        </label>

        <label style={{ display: 'grid', gap: '4px' }}>
          <span>{isHi ? '13. विवाह वर्ष (Optional)' : '13. Marriage Year (if married)'}</span>
          <input type="number" className="input" placeholder="e.g. 2019" value={q.marriageYear ?? ''} onChange={(e) => setQ({ ...q, marriageYear: e.target.value ? Number(e.target.value) : undefined })} />
        </label>

        <label style={{ display: 'grid', gap: '4px' }}>
          <span>{isHi ? '14. संतान (Children)' : '14. Children'}</span>
          <select className="input" value={q.childrenCount} onChange={(e) => setQ({ ...q, childrenCount: e.target.value as NashtaJatakaQuestionnaire['childrenCount'] })}>
            <option value="one">1 Child</option>
            <option value="two_plus">2+ Children</option>
            <option value="none">None Yet</option>
          </select>
        </label>

        <label style={{ display: 'grid', gap: '4px' }}>
          <span>{isHi ? '15. मकान/संपत्ति (Home/Assets)' : '15. Own Home / Property'}</span>
          <select className="input" value={q.ownsProperty} onChange={(e) => setQ({ ...q, ownsProperty: e.target.value as NashtaJatakaQuestionnaire['ownsProperty'] })}>
            <option value="yes_owned">Yes (Owned House/Assets)</option>
            <option value="rented_or_delayed">Rented / Delayed Acquisition</option>
          </select>
        </label>

        <label style={{ display: 'grid', gap: '4px' }}>
          <span>{isHi ? '16. विदेश यात्रा व तीर्थ (Foreign & Pilgrimage)' : '16. Foreign Travel'}</span>
          <select className="input" value={q.foreignTravel} onChange={(e) => setQ({ ...q, foreignTravel: e.target.value as NashtaJatakaQuestionnaire['foreignTravel'] })}>
            <option value="short_trips">Short International Trips</option>
            <option value="settled_or_frequent">Settled Abroad / Frequent Travel</option>
            <option value="none">No Foreign Travel</option>
          </select>
        </label>

        <label style={{ display: 'grid', gap: '4px' }}>
          <span>{isHi ? '17. तीर्थ यात्रा (Pilgrimage)' : '17. Pilgrimage Visits'}</span>
          <select className="input" value={q.pilgrimage} onChange={(e) => setQ({ ...q, pilgrimage: e.target.value as NashtaJatakaQuestionnaire['pilgrimage'] })}>
            <option value="rare">Occasional / Rare</option>
            <option value="frequent">Frequent / Deeply Drawn</option>
          </select>
        </label>

        <label style={{ display: 'grid', gap: '4px' }}>
          <span>{isHi ? '18. प्रमुख घटना (Accident/Hospital/Litigation/Exam)' : '18. Major Incident / Breakthrough'}</span>
          <select className="input" value={q.majorIncident} onChange={(e) => setQ({ ...q, majorIncident: e.target.value as NashtaJatakaQuestionnaire['majorIncident'] })}>
            <option value="none">None / Normal Flow</option>
            <option value="accident_surgery">Major Accident / Surgery</option>
            <option value="hospitalization">Hospitalization / Prolonged Illness</option>
            <option value="litigation">Litigation / Court / Legal Issue</option>
            <option value="exam_success">Competitive Exam / Big Award</option>
          </select>
        </label>

        {q.majorIncident !== 'none' && (
          <label style={{ display: 'grid', gap: '4px' }}>
            <span>{isHi ? '19. घटना वर्ष (Incident Year)' : '19. Incident Year'}</span>
            <input type="number" className="input" placeholder="e.g. 2021" value={q.incidentYear ?? ''} onChange={(e) => setQ({ ...q, incidentYear: e.target.value ? Number(e.target.value) : undefined })} />
          </label>
        )}
      </div>

      <div>
        <button type="button" className="btn btn-primary" onClick={handleRun} style={{ fontWeight: 700 }}>
          {isHi ? '24 घंटे स्कैन करें व सटीक जन्म-समय निकालें' : 'Scan All 24 Hours & Find Exact Birth Time'}
        </button>
      </div>

      {result && (
        <div style={{ display: 'grid', gap: '10px' }}>
          <div className="muted" style={{ fontSize: '12.5px' }}>
            {isHi ? `कुल ${result.candidatesScanned} कुंडलियां (D-1, D-9, D-10, दशा व गोचर) जांची गईं:` : `Scanned ${result.candidatesScanned} candidate charts (D-1, D-9, D-10, Dasha & Transit):`}
          </div>
          {result.topCandidates.map((cand, idx) => (
            <div key={`${cand.time}-${idx}`} className="card" style={{ padding: '12px', border: idx === 0 ? '1.5px solid var(--accent)' : '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 800 }}>
                  #{idx + 1} <span className="mono">{cand.time}</span> · {cand.d1Lagna} (D-9: {cand.d9Lagna}, D-10: {cand.d10Lagna})
                </div>
                <div className="muted" style={{ fontSize: '12px', marginTop: '3px' }}>
                  {(isHi ? cand.matchedHighlightsHi : cand.matchedHighlightsEn).join(' · ') || 'Lagna & Divisional alignment'}
                  {cand.pranapadaAligned ? ' · Pranapada ✓' : ''}{cand.kundaAligned ? ' · Kunda ✓' : ''}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="badge badge-accent mono">{cand.confidencePct}% Match</span>
                {onApplyBirthTime && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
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
          ))}
        </div>
      )}
    </div>
  );
};
