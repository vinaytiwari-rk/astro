import React, { useMemo, useState } from 'react';
import { ExternalLink, Landmark, Plus, RefreshCw, Rss, Users } from 'lucide-react';
import { formatDateDmy } from '../../astro/time';
import {
  loadAllPoliticalParties,
  loadAllPoliticalPersons,
  saveCustomPoliticalParty,
  saveCustomPoliticalPerson,
  type PoliticalPartyEntry,
  type PoliticalPersonEntry,
  type PoliticalScope,
} from '../politics/politicalCatalog';
import {
  evaluateDecisionSnapshot,
  evaluatePartyMomentum,
  evaluatePersonDecisionWindow,
  type PoliticalStance,
} from '../politics/politicalAstroEngine';
import {
  fetchPoliticalRssDecisions,
  loadStoredPoliticalDecisions,
  type PoliticalDecisionCategory,
  type PoliticalRssDecision,
} from '../intelligence/politicalRssEngine';
import type { MediniSettings } from '../types';

export interface MediniPoliticsViewProps {
  settings: MediniSettings;
  isHi: boolean;
}

type PoliticsTab = 'parties' | 'persons' | 'decisions';

const CATEGORY_LABELS: Record<PoliticalDecisionCategory, { en: string; hi: string }> = {
  policy_bill: { en: 'Policy / Bill / Cabinet', hi: 'नीति / विधेयक / कैबिनेट' },
  alliance_split: { en: 'Alliance / Coalition / Split', hi: 'गठबंधन / सीट-बँटवारा / विभाजन' },
  appointment_resignation: { en: 'Appointment / Oath / Resignation', hi: 'नियुक्ति / शपथ / इस्तीफ़ा' },
  election_campaign: { en: 'Election / Campaign / Manifesto', hi: 'चुनाव / प्रचार / घोषणापत्र' },
  judicial_ec_action: { en: 'Court / EC / Floor Test', hi: 'न्यायालय / चुनाव आयोग / शक्ति परीक्षण' },
  general_politics: { en: 'General Political Update', hi: 'सामान्य राजनीतिक निर्णय' },
};

function stanceStyle(stance: PoliticalStance): React.CSSProperties {
  if (stance === 'Positive') {
    return { background: 'rgba(34,197,94,0.18)', color: '#86efac', border: '1px solid rgba(34,197,94,0.35)' };
  }
  if (stance === 'Caution') {
    return { background: 'rgba(239,68,68,0.18)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.35)' };
  }
  return { background: 'rgba(234,179,8,0.18)', color: '#fde047', border: '1px solid rgba(234,179,8,0.35)' };
}

function stanceLabel(stance: PoliticalStance, isHi: boolean): string {
  if (!isHi) return stance;
  if (stance === 'Positive') return 'सकारात्मक (Positive)';
  if (stance === 'Caution') return 'सतर्कता (Caution)';
  return 'मिश्रित (Mixed)';
}

export const MediniPoliticsView: React.FC<MediniPoliticsViewProps> = ({ settings, isHi }) => {
  const [activeTab, setActiveTab] = useState<PoliticsTab>('parties');
  const [scopeFilter, setScopeFilter] = useState<'all' | PoliticalScope>('all');
  const [parties, setParties] = useState<PoliticalPartyEntry[]>(() => loadAllPoliticalParties());
  const [persons, setPersons] = useState<PoliticalPersonEntry[]>(() => loadAllPoliticalPersons());
  const [selectedPartyId, setSelectedPartyId] = useState<string>(() => loadAllPoliticalParties()[0]?.partyId || 'IN_BJP');
  const [selectedPersonId, setSelectedPersonId] = useState<string>(() => loadAllPoliticalPersons()[0]?.personId || 'P_MODI');

  const [decisions, setDecisions] = useState<PoliticalRssDecision[]>(() => loadStoredPoliticalDecisions());
  const [categoryFilter, setCategoryFilter] = useState<'all' | PoliticalDecisionCategory>('all');
  const [fetchingRss, setFetchingRss] = useState<boolean>(false);
  const [rssErrors, setRssErrors] = useState<Array<{ feedId: string; error: string }>>([]);
  const [lastFetchedUtc, setLastFetchedUtc] = useState<string | null>(null);

  // Quick-add forms
  const [showAddParty, setShowAddParty] = useState<boolean>(false);
  const [newPartyName, setNewPartyName] = useState<string>('');
  const [newPartyCode, setNewPartyCode] = useState<string>('');
  const [newPartyScope, setNewPartyScope] = useState<PoliticalScope>('regional');
  const [newPartyRegion, setNewPartyRegion] = useState<string>('');
  const [newPartyDate, setNewPartyDate] = useState<string>('2000-01-01');

  const [showAddPerson, setShowAddPerson] = useState<boolean>(false);
  const [newPersonName, setNewPersonName] = useState<string>('');
  const [newPersonRole, setNewPersonRole] = useState<string>('');
  const [newPersonPartyId, setNewPersonPartyId] = useState<string>('IN_BJP');
  const [newPersonDate, setNewPersonDate] = useState<string>('2024-06-09');

  const filteredParties = useMemo(
    () => parties.filter((p) => scopeFilter === 'all' || p.scope === scopeFilter),
    [parties, scopeFilter],
  );

  const filteredPersons = useMemo(
    () => persons.filter((p) => scopeFilter === 'all' || p.scope === scopeFilter),
    [persons, scopeFilter],
  );

  const activeParty = useMemo(
    () => filteredParties.find((p) => p.partyId === selectedPartyId) || filteredParties[0] || parties[0],
    [filteredParties, selectedPartyId, parties],
  );

  const activePerson = useMemo(
    () => filteredPersons.find((p) => p.personId === selectedPersonId) || filteredPersons[0] || persons[0],
    [filteredPersons, selectedPersonId, persons],
  );

  const partyOutlook = useMemo(
    () => (activeParty ? evaluatePartyMomentum(activeParty, settings) : null),
    [activeParty, settings],
  );

  const personOutlook = useMemo(
    () => (activePerson ? evaluatePersonDecisionWindow(activePerson, settings) : null),
    [activePerson, settings],
  );

  const partyDecisions = useMemo(
    () => (activeParty ? decisions.filter((d) => d.matchedPartyIds.includes(activeParty.partyId)) : []),
    [decisions, activeParty],
  );

  const personDecisions = useMemo(
    () => (activePerson ? decisions.filter((d) => d.matchedPersonIds.includes(activePerson.personId)) : []),
    [decisions, activePerson],
  );

  const filteredDecisions = useMemo(
    () => decisions.filter((d) => categoryFilter === 'all' || d.decisionCategory === categoryFilter),
    [decisions, categoryFilter],
  );

  const handleFetchRss = async () => {
    setFetchingRss(true);
    try {
      const res = await fetchPoliticalRssDecisions(parties, persons);
      setDecisions(res.decisions);
      setRssErrors(res.errors);
      setLastFetchedUtc(res.fetchedAtUtc);
    } finally {
      setFetchingRss(false);
    }
  };

  const handleAddParty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPartyName.trim()) return;
    const code = (newPartyCode.trim() || newPartyName.trim().slice(0, 6)).toUpperCase();
    const id = `CUSTOM_P_${Date.now()}`;
    const updated = saveCustomPoliticalParty({
      partyId: id,
      shortCode: code,
      nameEn: newPartyName.trim(),
      nameHi: newPartyName.trim(),
      scope: newPartyScope,
      countryId: 'IN',
      stateRegions: [newPartyRegion.trim() || 'India'],
      foundationDateIso: `${newPartyDate}T06:30:00Z`,
      headquartersCity: newPartyRegion.trim() || 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      offsetMinutes: 330,
      timePrecision: 'date_only_noon',
      sbcNakshatraIndex: 0,
      aliases: [newPartyName.trim().toLowerCase(), code.toLowerCase()],
      isCustom: true,
    });
    setParties(updated);
    setSelectedPartyId(id);
    setNewPartyName('');
    setNewPartyCode('');
    setShowAddParty(false);
  };

  const handleAddPerson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPersonName.trim()) return;
    const id = `CUSTOM_L_${Date.now()}`;
    const updated = saveCustomPoliticalPerson({
      personId: id,
      nameEn: newPersonName.trim(),
      nameHi: newPersonName.trim(),
      partyId: newPersonPartyId,
      roleEn: newPersonRole.trim() || 'Political Leader',
      roleHi: newPersonRole.trim() || 'राजनीतिक नेता',
      scope: 'regional',
      countryId: 'IN',
      stateOrRegion: 'India',
      referenceDateIso: `${newPersonDate}T06:30:00Z`,
      referenceDateKind: 'natal_date_only',
      timePrecision: 'date_only_noon',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      offsetMinutes: 330,
      sbcNakshatraIndex: 0,
      aliases: [newPersonName.trim().toLowerCase()],
      isCustom: true,
    });
    setPersons(updated);
    setSelectedPersonId(id);
    setNewPersonName('');
    setNewPersonRole('');
    setShowAddPerson(false);
  };

  return (
    <div className="av-medini-stack">
      <section className="av-medini-card">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18 }}>
              <Landmark size={17} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              {isHi
                ? 'राजनीति, राष्ट्रीय व क्षेत्रीय दल, नेता एवं निर्णय (RSS)'
                : 'Politics: National & Regional Parties, Leaders & RSS Decisions'}
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 12, opacity: 0.8 }}>
              {isHi
                ? 'राष्ट्रीय और क्षेत्रीय दलों, प्रमुख नेताओं व लाइव राजनीतिक RSS समाचार निर्णयों का ज्योतिषीय विश्लेषण।'
                : 'Astrological outlook for National & Regional Parties, Political Persons, and real-time RSS political decisions.'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              value={scopeFilter}
              onChange={(e) => setScopeFilter(e.target.value as 'all' | PoliticalScope)}
              style={{ padding: '6px 10px', borderRadius: 6, fontSize: 12 }}
            >
              <option value="all">{isHi ? 'सभी (राष्ट्रीय + क्षेत्रीय)' : 'All Scopes (National + Regional)'}</option>
              <option value="national">{isHi ? 'राष्ट्रीय दल व नेता' : 'National Parties & Leaders'}</option>
              <option value="regional">{isHi ? 'क्षेत्रीय दल व नेता' : 'Regional / State Parties & Leaders'}</option>
            </select>
            <button
              type="button"
              onClick={handleFetchRss}
              disabled={fetchingRss}
              className="av-medini-btn"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12 }}
            >
              <RefreshCw size={13} className={fetchingRss ? 'av-spin' : ''} />
              {fetchingRss
                ? isHi ? 'RSS ला रहे हैं...' : 'Fetching Political RSS...'
                : isHi ? 'लाइव राजनीतिक RSS लाएँ' : 'Fetch Political RSS'}
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setActiveTab('parties')}
            className={activeTab === 'parties' ? 'av-medini-tab active' : 'av-medini-tab'}
          >
            <Landmark size={13} style={{ marginRight: 5 }} />
            {isHi ? `राजनीतिक दल (${filteredParties.length})` : `Parties (${filteredParties.length})`}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('persons')}
            className={activeTab === 'persons' ? 'av-medini-tab active' : 'av-medini-tab'}
          >
            <Users size={13} style={{ marginRight: 5 }} />
            {isHi ? `राजनीतिक व्यक्ति (${filteredPersons.length})` : `Political Persons (${filteredPersons.length})`}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('decisions')}
            className={activeTab === 'decisions' ? 'av-medini-tab active' : 'av-medini-tab'}
          >
            <Rss size={13} style={{ marginRight: 5 }} />
            {isHi ? `निर्णय व RSS फ़ीड (${decisions.length})` : `RSS Decisions (${decisions.length})`}
          </button>
        </div>

        {lastFetchedUtc && (
          <div style={{ fontSize: 11, opacity: 0.72, marginTop: 8 }}>
            {isHi ? 'अंतिम RSS सिंक:' : 'Last RSS Sync:'} {formatDateDmy(lastFetchedUtc.slice(0, 10))}
            {rssErrors.length > 0 && ` · ${rssErrors.length} feed(s) offline/unreachable`}
          </div>
        )}
      </section>

      {/* TAB 1: PARTIES */}
      {activeTab === 'parties' && activeParty && partyOutlook && (
        <section className="av-medini-card">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ flex: '1 1 260px' }}>
              <label style={{ display: 'block', fontSize: 11.5, opacity: 0.8, marginBottom: 4 }}>
                {isHi ? 'राजनीतिक दल चुनें (राष्ट्रीय / क्षेत्रीय)' : 'Select Political Party (National / Regional)'}
              </label>
              <select
                value={activeParty.partyId}
                onChange={(e) => setSelectedPartyId(e.target.value)}
                style={{ width: '100%', padding: '7px 10px', borderRadius: 6, fontSize: 13 }}
              >
                {filteredParties.map((p) => (
                  <option key={p.partyId} value={p.partyId}>
                    [{p.scope === 'national' ? (isHi ? 'राष्ट्रीय' : 'National') : (isHi ? 'क्षेत्रीय' : 'Regional')}] {isHi ? p.nameHi : p.nameEn} ({p.shortCode})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => setShowAddParty((v) => !v)}
              className="av-medini-btn"
              style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 5 }}
            >
              <Plus size={13} />
              {isHi ? 'कस्टम दल जोड़ें' : 'Add Custom Party'}
            </button>
          </div>

          {showAddParty && (
            <form onSubmit={handleAddParty} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8, marginTop: 10, padding: 10, borderRadius: 8, background: 'rgba(15,23,42,0.35)' }}>
              <input placeholder={isHi ? 'दल का नाम' : 'Party Name'} value={newPartyName} onChange={(e) => setNewPartyName(e.target.value)} required style={{ padding: 6, borderRadius: 6, fontSize: 12 }} />
              <input placeholder={isHi ? 'संक्षिप्त कोड' : 'Short Code'} value={newPartyCode} onChange={(e) => setNewPartyCode(e.target.value)} style={{ padding: 6, borderRadius: 6, fontSize: 12 }} />
              <select value={newPartyScope} onChange={(e) => setNewPartyScope(e.target.value as PoliticalScope)} style={{ padding: 6, borderRadius: 6, fontSize: 12 }}>
                <option value="regional">{isHi ? 'क्षेत्रीय' : 'Regional'}</option>
                <option value="national">{isHi ? 'राष्ट्रीय' : 'National'}</option>
              </select>
              <input placeholder={isHi ? 'राज्य / क्षेत्र' : 'State / Region'} value={newPartyRegion} onChange={(e) => setNewPartyRegion(e.target.value)} style={{ padding: 6, borderRadius: 6, fontSize: 12 }} />
              <input type="date" value={newPartyDate} onChange={(e) => setNewPartyDate(e.target.value)} style={{ padding: 6, borderRadius: 6, fontSize: 12 }} />
              <button type="submit" className="av-medini-btn" style={{ fontSize: 12 }}>{isHi ? 'सहेजें' : 'Save Party'}</button>
            </form>
          )}

          <div style={{ marginTop: 14, padding: 12, borderRadius: 8, border: '1px solid rgba(148,163,184,0.22)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <h3 style={{ margin: 0 }}>{isHi ? activeParty.nameHi : activeParty.nameEn} ({activeParty.shortCode})</h3>
                <div style={{ fontSize: 12, opacity: 0.78, marginTop: 2 }}>
                  {isHi ? 'स्थापना:' : 'Founded:'} {formatDateDmy(activeParty.foundationDateIso.slice(0, 10))} · {activeParty.stateRegions.join(', ')} · {activeParty.headquartersCity}
                </div>
              </div>
              <span style={{ ...stanceStyle(partyOutlook.stance), padding: '4px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600 }}>
                {stanceLabel(partyOutlook.stance, isHi)}
              </span>
            </div>

            <div style={{ fontSize: 13, fontWeight: 600, marginTop: 10 }}>
              {isHi ? partyOutlook.headlineHi : partyOutlook.headlineEn}
            </div>
            <div style={{ fontSize: 12, opacity: 0.85, marginTop: 4 }}>
              {isHi ? 'संदर्भ चंद्र:' : 'Reference Moon:'} <strong>{partyOutlook.referenceMoonSign}</strong> ·{' '}
              {isHi ? 'सूर्य:' : 'Sun:'} <strong>{partyOutlook.referenceSunSign}</strong> ·{' '}
              {isHi ? 'नक्षत्र:' : 'Nakshatra:'} <strong>{partyOutlook.sbcNakshatraName}</strong>
            </div>
            <ul style={{ margin: '8px 0 0 18px', fontSize: 12.5, lineHeight: 1.55 }}>
              {(isHi ? partyOutlook.factorsHi : partyOutlook.factorsEn).map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
            <div style={{ fontSize: 11, opacity: 0.68, marginTop: 8 }}>
              {isHi ? partyOutlook.timeConfidenceNoteHi : partyOutlook.timeConfidenceNoteEn}
            </div>
          </div>

          <div style={{ marginTop: 12 }}>
            <h4 style={{ margin: '0 0 6px', fontSize: 13 }}>
              {isHi ? 'इस दल से जुड़े नवीनतम RSS निर्णय' : 'Recent RSS Decisions Matched to This Party'}
            </h4>
            {partyDecisions.length === 0 ? (
              <p style={{ fontSize: 12, opacity: 0.75 }}>
                {isHi ? 'अभी कोई RSS निर्णय लोड नहीं है — ऊपर "लाइव राजनीतिक RSS लाएँ" दबाएँ।' : 'No RSS decisions loaded yet — click "Fetch Political RSS" above.'}
              </p>
            ) : (
              <ul style={{ margin: '4px 0 0 16px', fontSize: 12.5, lineHeight: 1.5 }}>
                {partyDecisions.slice(0, 8).map((d) => (
                  <li key={d.id}>
                    <strong>[{d.publishedDateDmy}]</strong> {d.title} <span style={{ opacity: 0.7 }}>({d.feedLabel})</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* TAB 2: POLITICAL PERSONS */}
      {activeTab === 'persons' && activePerson && personOutlook && (
        <section className="av-medini-card">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ flex: '1 1 260px' }}>
              <label style={{ display: 'block', fontSize: 11.5, opacity: 0.8, marginBottom: 4 }}>
                {isHi ? 'राजनीतिक नेता चुनें' : 'Select Political Person / Leader'}
              </label>
              <select
                value={activePerson.personId}
                onChange={(e) => setSelectedPersonId(e.target.value)}
                style={{ width: '100%', padding: '7px 10px', borderRadius: 6, fontSize: 13 }}
              >
                {filteredPersons.map((p) => (
                  <option key={p.personId} value={p.personId}>
                    {isHi ? p.nameHi : p.nameEn} — {isHi ? p.roleHi : p.roleEn}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => setShowAddPerson((v) => !v)}
              className="av-medini-btn"
              style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 5 }}
            >
              <Plus size={13} />
              {isHi ? 'कस्टम नेता जोड़ें' : 'Add Custom Person'}
            </button>
          </div>

          {showAddPerson && (
            <form onSubmit={handleAddPerson} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8, marginTop: 10, padding: 10, borderRadius: 8, background: 'rgba(15,23,42,0.35)' }}>
              <input placeholder={isHi ? 'नेता का नाम' : 'Leader Name'} value={newPersonName} onChange={(e) => setNewPersonName(e.target.value)} required style={{ padding: 6, borderRadius: 6, fontSize: 12 }} />
              <input placeholder={isHi ? 'पद / भूमिका' : 'Role / Position'} value={newPersonRole} onChange={(e) => setNewPersonRole(e.target.value)} style={{ padding: 6, borderRadius: 6, fontSize: 12 }} />
              <select value={newPersonPartyId} onChange={(e) => setNewPersonPartyId(e.target.value)} style={{ padding: 6, borderRadius: 6, fontSize: 12 }}>
                {parties.map((p) => (
                  <option key={p.partyId} value={p.partyId}>{p.shortCode}</option>
                ))}
              </select>
              <input type="date" value={newPersonDate} onChange={(e) => setNewPersonDate(e.target.value)} style={{ padding: 6, borderRadius: 6, fontSize: 12 }} />
              <button type="submit" className="av-medini-btn" style={{ fontSize: 12 }}>{isHi ? 'सहेजें' : 'Save Leader'}</button>
            </form>
          )}

          <div style={{ marginTop: 14, padding: 12, borderRadius: 8, border: '1px solid rgba(148,163,184,0.22)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <h3 style={{ margin: 0 }}>{isHi ? activePerson.nameHi : activePerson.nameEn}</h3>
                <div style={{ fontSize: 12, opacity: 0.78, marginTop: 2 }}>
                  {isHi ? activePerson.roleHi : activePerson.roleEn} · {activePerson.stateOrRegion} · {isHi ? 'संदर्भ:' : 'Ref:'} {formatDateDmy(activePerson.referenceDateIso.slice(0, 10))}
                </div>
              </div>
              <span style={{ ...stanceStyle(personOutlook.stance), padding: '4px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600 }}>
                {stanceLabel(personOutlook.stance, isHi)}
              </span>
            </div>

            <div style={{ fontSize: 13, fontWeight: 600, marginTop: 10 }}>
              {isHi ? personOutlook.headlineHi : personOutlook.headlineEn}
            </div>
            <div style={{ fontSize: 12, opacity: 0.85, marginTop: 4 }}>
              {isHi ? 'चंद्र:' : 'Moon:'} <strong>{personOutlook.referenceMoonSign}</strong>
              {personOutlook.referenceAscendant ? ` · ${isHi ? 'लग्न:' : 'Ascendant:'} ${personOutlook.referenceAscendant}` : ''} ·{' '}
              {isHi ? 'नक्षत्र:' : 'Nakshatra:'} <strong>{personOutlook.sbcNakshatraName}</strong>
            </div>
            <ul style={{ margin: '8px 0 0 18px', fontSize: 12.5, lineHeight: 1.55 }}>
              {(isHi ? personOutlook.factorsHi : personOutlook.factorsEn).map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
            <div style={{ fontSize: 11, opacity: 0.68, marginTop: 8 }}>
              {isHi ? personOutlook.timeConfidenceNoteHi : personOutlook.timeConfidenceNoteEn}
            </div>
          </div>

          <div style={{ marginTop: 12 }}>
            <h4 style={{ margin: '0 0 6px', fontSize: 13 }}>
              {isHi ? 'इस नेता से जुड़े नवीनतम RSS निर्णय' : 'Recent RSS Decisions Matched to This Leader'}
            </h4>
            {personDecisions.length === 0 ? (
              <p style={{ fontSize: 12, opacity: 0.75 }}>
                {isHi ? 'अभी कोई RSS निर्णय लोड नहीं है — ऊपर "लाइव राजनीतिक RSS लाएँ" दबाएँ।' : 'No RSS decisions loaded yet — click "Fetch Political RSS" above.'}
              </p>
            ) : (
              <ul style={{ margin: '4px 0 0 16px', fontSize: 12.5, lineHeight: 1.5 }}>
                {personDecisions.slice(0, 8).map((d) => (
                  <li key={d.id}>
                    <strong>[{d.publishedDateDmy}]</strong> {d.title} <span style={{ opacity: 0.7 }}>({d.feedLabel})</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* TAB 3: LIVE RSS DECISIONS */}
      {activeTab === 'decisions' && (
        <section className="av-medini-card">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <h3 style={{ margin: 0 }}>
              {isHi ? 'लाइव राजनीतिक निर्णय व समाचार टाइमलाइन (RSS)' : 'Live Political Decisions & News Timeline (RSS)'}
            </h3>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'all' | PoliticalDecisionCategory)}
              style={{ padding: '6px 10px', borderRadius: 6, fontSize: 12 }}
            >
              <option value="all">{isHi ? 'सभी निर्णय श्रेणियाँ' : 'All Decision Categories'}</option>
              {(Object.keys(CATEGORY_LABELS) as PoliticalDecisionCategory[]).map((cat) => (
                <option key={cat} value={cat}>
                  {isHi ? CATEGORY_LABELS[cat].hi : CATEGORY_LABELS[cat].en}
                </option>
              ))}
            </select>
          </div>

          {filteredDecisions.length === 0 ? (
            <p style={{ fontSize: 12.5, opacity: 0.78, marginTop: 12 }}>
              {isHi
                ? 'कोई RSS निर्णय उपलब्ध नहीं है। लाइव डेटा लोड करने के लिए "लाइव राजनीतिक RSS लाएँ" पर क्लिक करें।'
                : 'No RSS decisions cached yet. Click "Fetch Political RSS" to pull live PIB, The Hindu, Indian Express, NDTV & BBC feeds.'}
            </p>
          ) : (
            <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
              {filteredDecisions.slice(0, 30).map((d) => {
                const snap = evaluateDecisionSnapshot(d, settings);
                return (
                  <div
                    key={d.id}
                    style={{
                      padding: 10,
                      borderRadius: 8,
                      border: '1px solid rgba(148,163,184,0.2)',
                      background: 'rgba(15,23,42,0.28)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                      <span style={{ fontSize: 11, opacity: 0.78 }}>
                        {d.publishedDateDmy} · {d.feedLabel} · {isHi ? CATEGORY_LABELS[d.decisionCategory].hi : CATEGORY_LABELS[d.decisionCategory].en}
                      </span>
                      <span style={{ ...stanceStyle(snap.tone), padding: '2px 8px', borderRadius: 999, fontSize: 11 }}>
                        {snap.moonSign} · {snap.moonNakshatra}
                      </span>
                    </div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 4 }}>{d.title}</div>
                    <p style={{ fontSize: 12, opacity: 0.85, margin: '4px 0' }}>{d.summary}</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginTop: 6, fontSize: 11 }}>
                      {d.matchedPartyIds.map((pid) => {
                        const party = parties.find((x) => x.partyId === pid);
                        return (
                          <span key={pid} style={{ padding: '2px 7px', borderRadius: 999, background: 'rgba(59,130,246,0.18)' }}>
                            {party ? party.shortCode : pid}
                          </span>
                        );
                      })}
                      {d.matchedPersonIds.map((lid) => {
                        const person = persons.find((x) => x.personId === lid);
                        return (
                          <span key={lid} style={{ padding: '2px 7px', borderRadius: 999, background: 'rgba(168,85,247,0.18)' }}>
                            {person ? (isHi ? person.nameHi : person.nameEn) : lid}
                          </span>
                        );
                      })}
                      {d.link && (
                        <a href={d.link} target="_blank" rel="noreferrer" style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          {isHi ? 'स्रोत पढ़ें' : 'Source'} <ExternalLink size={11} />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div style={{ fontSize: 11, opacity: 0.68, marginTop: 12 }}>
            {isHi
              ? 'नोट: समाचार वास्तविक बाहरी RSS स्रोतों से आते हैं; ज्योतिषीय संकेत पारंपरिक/प्रयोगात्मक विश्लेषण हैं।'
              : 'Disclaimer: News items come from external RSS feeds; astrological timing correlations are traditional/experimental.'}
          </div>
        </section>
      )}
    </div>
  );
};
