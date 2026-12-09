import React, { useEffect, useMemo, useState } from 'react';
import { Edit3, ExternalLink, Landmark, Plus, RefreshCw, Rss, Trash2, Users } from 'lucide-react';
import { formatDateDmy } from '../../astro/time';
import {
  BUILTIN_STATE_ASSEMBLY_CHARTS,
  deletePoliticalParty,
  deletePoliticalPerson,
  loadAllPoliticalParties,
  loadAllPoliticalPersons,
  upsertPoliticalParty,
  upsertPoliticalPerson,
  type PoliticalPartyEntry,
  type PoliticalPersonEntry,
  type PoliticalScope,
} from '../politics/politicalCatalog';
import {
  evaluateDecisionForEntity,
  evaluateDecisionSnapshot,
  evaluatePartyMomentum,
  evaluatePersonDecisionWindow,
  type PoliticalStance,
} from '../politics/politicalAstroEngine';
import {
  deletePoliticalDecision,
  fetchPoliticalRssDecisions,
  loadStoredPoliticalDecisions,
  type PoliticalDecisionCategory,
  type PoliticalRssDecision,
} from '../intelligence/politicalRssEngine';
import { computeMediniSnapshot } from '../astronomy/mediniCalculationEngine';
import { evaluateHeadToHeadElection } from '../classical/mediniAshtakavargaAndElection';
import { evaluateMundaneChartDiagnostics } from '../classical/mundaneChartDiagnostics';
import type { MediniSettings } from '../types';

export interface MediniPoliticsViewProps {
  settings: MediniSettings;
  isHi: boolean;
}

type PoliticsTab = 'parties' | 'persons' | 'decisions' | 'states';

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
    return { background: 'var(--good-soft, rgba(21,128,61,0.12))', color: 'var(--good, #15803d)', border: '1px solid var(--good, #15803d)' };
  }
  if (stance === 'Caution') {
    return { background: 'var(--bad-soft, rgba(185,28,28,0.11))', color: 'var(--bad, #b91c1c)', border: '1px solid var(--bad, #b91c1c)' };
  }
  return { background: 'var(--warn-soft, rgba(180,83,9,0.12))', color: 'var(--warn, #b45309)', border: '1px solid var(--warn, #b45309)' };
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
  const [autoSyncRss, setAutoSyncRss] = useState<boolean>(true);
  const [rssErrors, setRssErrors] = useState<Array<{ feedId: string; error: string }>>([]);
  const [lastFetchedUtc, setLastFetchedUtc] = useState<string | null>(null);

  useEffect(() => {
    const run = async () => {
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
    void run();
    if (!autoSyncRss) return undefined;
    const timer = setInterval(() => {
      void run();
    }, 120_000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoSyncRss]);

  // Add / Edit Party state
  const [showPartyForm, setShowPartyForm] = useState<boolean>(false);
  const [editingPartyId, setEditingPartyId] = useState<string | null>(null);
  const [partyName, setPartyName] = useState<string>('');
  const [partyCode, setPartyCode] = useState<string>('');
  const [partyScope, setPartyScope] = useState<PoliticalScope>('regional');
  const [partyRegion, setPartyRegion] = useState<string>('');
  const [partyDate, setPartyDate] = useState<string>('2000-01-01');

  // Add / Edit Person state
  const [showPersonForm, setShowPersonForm] = useState<boolean>(false);
  const [editingPersonId, setEditingPersonId] = useState<string | null>(null);
  const [personName, setPersonName] = useState<string>('');
  const [personRole, setPersonRole] = useState<string>('');
  const [personPartyId, setPersonPartyId] = useState<string>('IN_BJP');
  const [personBirthDate, setPersonBirthDate] = useState<string>('1970-01-01');
  const [personBirthTime, setPersonBirthTime] = useState<string>('');
  const [personBirthPlace, setPersonBirthPlace] = useState<string>('New Delhi');
  const [personOathDate, setPersonOathDate] = useState<string>('');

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

  const openNewPartyForm = () => {
    setEditingPartyId(null);
    setPartyName('');
    setPartyCode('');
    setPartyScope('regional');
    setPartyRegion('');
    setPartyDate('2000-01-01');
    setShowPartyForm(true);
  };

  const openEditPartyForm = (p: PoliticalPartyEntry) => {
    setEditingPartyId(p.partyId);
    setPartyName(p.nameEn);
    setPartyCode(p.shortCode);
    setPartyScope(p.scope);
    setPartyRegion(p.stateRegions.join(', '));
    setPartyDate(p.foundationDateIso.slice(0, 10));
    setShowPartyForm(true);
  };

  const handleSaveParty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partyName.trim()) return;
    const existing = editingPartyId ? parties.find((p) => p.partyId === editingPartyId) : undefined;
    const code = (partyCode.trim() || partyName.trim().slice(0, 6)).toUpperCase();
    const id = existing ? existing.partyId : `CUSTOM_P_${Date.now()}`;
    const regions = partyRegion
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const updated = upsertPoliticalParty({
      ...(existing || {
        countryId: 'IN',
        headquartersCity: regions[0] || 'New Delhi',
        latitude: 28.6139,
        longitude: 77.209,
        timezone: 'Asia/Kolkata',
        offsetMinutes: 330,
        timePrecision: 'date_only_noon' as const,
        sbcNakshatraIndex: 0,
      }),
      partyId: id,
      shortCode: code,
      nameEn: partyName.trim(),
      nameHi: existing && existing.nameEn === partyName.trim() ? existing.nameHi : partyName.trim(),
      scope: partyScope,
      stateRegions: regions.length > 0 ? regions : ['India'],
      foundationDateIso: `${partyDate}T06:30:00Z`,
      aliases: existing?.aliases?.length
        ? Array.from(new Set([...existing.aliases, partyName.trim().toLowerCase(), code.toLowerCase()]))
        : [partyName.trim().toLowerCase(), code.toLowerCase()],
      isCustom: true,
    });
    setParties(updated);
    setSelectedPartyId(id);
    setShowPartyForm(false);
    setEditingPartyId(null);
  };

  const handleDeleteParty = (partyId: string) => {
    const updated = deletePoliticalParty(partyId);
    setParties(updated);
    if (selectedPartyId === partyId && updated[0]) {
      setSelectedPartyId(updated[0].partyId);
    }
  };

  const openNewPersonForm = () => {
    setEditingPersonId(null);
    setPersonName('');
    setPersonRole('');
    setPersonPartyId(activeParty?.partyId || 'IN_BJP');
    setPersonBirthDate('1970-01-01');
    setPersonBirthTime('');
    setPersonBirthPlace('New Delhi');
    setPersonOathDate('');
    setShowPersonForm(true);
  };

  const openEditPersonForm = (p: PoliticalPersonEntry) => {
    setEditingPersonId(p.personId);
    setPersonName(p.nameEn);
    setPersonRole(p.roleEn);
    setPersonPartyId(p.partyId);
    setPersonBirthDate(p.birthDateIso.slice(0, 10));
    setPersonBirthTime(p.timePrecision === 'verified_time' ? p.birthDateIso.slice(11, 16) : '');
    setPersonBirthPlace(p.birthPlace || p.stateOrRegion);
    setPersonOathDate(p.oathDateIso ? p.oathDateIso.slice(0, 10) : '');
    setShowPersonForm(true);
  };

  const handleSavePerson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personName.trim()) return;
    const existing = editingPersonId ? persons.find((p) => p.personId === editingPersonId) : undefined;
    const id = existing ? existing.personId : `CUSTOM_L_${Date.now()}`;
    const hasExactTime = Boolean(personBirthTime.trim());
    const birthIso = hasExactTime
      ? `${personBirthDate}T${personBirthTime.trim()}:00Z`
      : `${personBirthDate}T06:30:00Z`;
    const updated = upsertPoliticalPerson({
      ...(existing || {
        scope: 'regional' as const,
        countryId: 'IN',
        stateOrRegion: personBirthPlace.trim() || 'India',
        latitude: 28.6139,
        longitude: 77.209,
        timezone: 'Asia/Kolkata',
        offsetMinutes: 330,
        sbcNakshatraIndex: 0,
      }),
      personId: id,
      nameEn: personName.trim(),
      nameHi: existing && existing.nameEn === personName.trim() ? existing.nameHi : personName.trim(),
      partyId: personPartyId,
      roleEn: personRole.trim() || 'Political Leader',
      roleHi: existing && existing.roleEn === personRole.trim() ? existing.roleHi : personRole.trim() || 'राजनीतिक नेता',
      birthDateIso: birthIso,
      birthPlace: personBirthPlace.trim() || 'India',
      oathDateIso: personOathDate.trim() ? `${personOathDate.trim()}T06:30:00Z` : undefined,
      referenceDateIso: birthIso,
      referenceDateKind: hasExactTime ? 'natal_verified' : 'natal_date_only',
      timePrecision: hasExactTime ? 'verified_time' : 'date_only_noon',
      aliases: existing?.aliases?.length
        ? Array.from(new Set([...existing.aliases, personName.trim().toLowerCase()]))
        : [personName.trim().toLowerCase()],
      isCustom: true,
    });
    setPersons(updated);
    setSelectedPersonId(id);
    setShowPersonForm(false);
    setEditingPersonId(null);
  };

  const handleDeletePerson = (personId: string) => {
    const updated = deletePoliticalPerson(personId);
    setPersons(updated);
    if (selectedPersonId === personId && updated[0]) {
      setSelectedPersonId(updated[0].personId);
    }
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
              onClick={() => setAutoSyncRss((v) => !v)}
              className="av-medini-btn"
              style={{ fontSize: 12 }}
            >
              {autoSyncRss
                ? (isHi ? 'ऑटो-सिंक: चालू (2m)' : 'Auto-Sync: ON (2m)')
                : (isHi ? 'ऑटो-सिंक: बंद' : 'Auto-Sync: OFF')}
            </button>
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
          <button
            type="button"
            onClick={() => setActiveTab('states')}
            className={activeTab === 'states' ? 'av-medini-tab active' : 'av-medini-tab'}
          >
            <Landmark size={13} style={{ marginRight: 5 }} />
            {isHi ? `राज्य व विधानसभा (${BUILTIN_STATE_ASSEMBLY_CHARTS.length})` : `State & Election Desk (${BUILTIN_STATE_ASSEMBLY_CHARTS.length})`}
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
      {activeTab === 'states' && (
        <section className="av-medini-card">
          <h3>{isHi ? 'आमने-सामने चुनाव एवं गठबंधन तुलना (Head-to-Head Comparator)' : 'Head-to-Head Election & Coalition Comparator'}</h3>
          {parties.length >= 2 && (() => {
            const cmp = evaluateHeadToHeadElection({
              partyA: parties[0],
              leaderA: persons[0],
              partyB: parties[1],
              leaderB: persons[1],
              electionDateIso: new Date().toISOString().slice(0, 10),
              ayanamsa: settings.ayanamsa,
              nodeMode: settings.nodeMode,
            });
            return (
              <div className="av-medini-info-box" style={{ marginBottom: 14 }}>
                <strong>{isHi ? cmp.edgeSummaryHi : cmp.edgeSummaryEn}</strong>
                <div style={{ fontSize: 12, marginTop: 4 }}>
                  {cmp.sideA.summaryEn} <strong>vs</strong> {cmp.sideB.summaryEn} ({cmp.electionLagna} Lagna)
                </div>
              </div>
            );
          })()}
          <h3>{isHi ? 'राज्य राजधानी व विधानसभा चुनाव डेस्क' : 'State Capital & Assembly Election Transit Desk'}</h3>
          <p className="av-medini-muted">
            {isHi
              ? 'प्रमुख राज्यों की स्थापना कुंडली व वर्तमान राजधानी गोचर का तुलनात्मक विश्लेषण।'
              : 'Live capital transit Lagna, Moon Nakshatra, and mundane stability flags for major state assembly centers.'}
          </p>
          <div className="av-medini-status-grid" style={{ marginTop: 10 }}>
            {BUILTIN_STATE_ASSEMBLY_CHARTS.map((st) => {
              const nowMs = Date.now();
              const snap = computeMediniSnapshot({
                utcMs: nowMs,
                latitude: st.latitude,
                longitude: st.longitude,
                timezone: st.timezone,
                utcOffsetMinutes: st.offsetMinutes,
                ayanamsha: settings.ayanamsa,
                nodeMode: settings.nodeMode,
              });
              const diag = evaluateMundaneChartDiagnostics(snap, nowMs);
              const moon = snap.planets.find((p) => p.id === 'Moon');
              return (
                <div key={st.stateId} className="av-medini-info-box">
                  <strong>{isHi ? st.stateNameHi : st.stateNameEn}</strong>
                  <div style={{ fontSize: 12, marginTop: 4 }}>
                    <strong>{isHi ? 'गोचर लग्न:' : 'Transit Lagna:'}</strong> {snap.ascendantSignName} ·{' '}
                    <strong>{isHi ? 'चंद्र:' : 'Moon:'}</strong> {moon?.signName} ({moon?.nakshatraName})
                  </div>
                  <div style={{ fontSize: 11.5, marginTop: 3, opacity: 0.85 }}>
                    {isHi ? 'चर दशा:' : 'Chara Dasha:'} {diag.jaimini.activeCharaSign} ·{' '}
                    {diag.findings.length > 0 ? diag.findings[0].titleEn : 'Balanced Angular Sky'}
                  </div>
                  <div style={{ fontSize: 11, opacity: 0.72, marginTop: 3 }}>{st.notesEn}</div>
                </div>
              );
            })}
          </div>
        </section>
      )}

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
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={openNewPartyForm}
                className="av-medini-btn"
                style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 5 }}
              >
                <Plus size={13} />
                {isHi ? 'कस्टम दल जोड़ें' : 'Add Party'}
              </button>
              <button
                type="button"
                onClick={() => openEditPartyForm(activeParty)}
                className="av-medini-btn"
                style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 5 }}
              >
                <Edit3 size={13} />
                {isHi ? 'संपादित करें' : 'Edit'}
              </button>
              <button
                type="button"
                onClick={() => handleDeleteParty(activeParty.partyId)}
                className="av-medini-btn"
                style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--bad, #b91c1c)' }}
              >
                <Trash2 size={13} />
                {isHi ? 'हटाएँ' : 'Delete'}
              </button>
            </div>
          </div>

          {showPartyForm && (
            <form onSubmit={handleSaveParty} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8, marginTop: 10, padding: 10, borderRadius: 8, background: 'var(--bg-subtle, #f9f4ec)', border: '1px solid var(--border, #eddcc7)' }}>
              <input placeholder={isHi ? 'दल का नाम' : 'Party Name'} value={partyName} onChange={(e) => setPartyName(e.target.value)} required style={{ padding: 6, borderRadius: 6, fontSize: 12 }} />
              <input placeholder={isHi ? 'संक्षिप्त कोड' : 'Short Code'} value={partyCode} onChange={(e) => setPartyCode(e.target.value)} style={{ padding: 6, borderRadius: 6, fontSize: 12 }} />
              <select value={partyScope} onChange={(e) => setPartyScope(e.target.value as PoliticalScope)} style={{ padding: 6, borderRadius: 6, fontSize: 12 }}>
                <option value="regional">{isHi ? 'क्षेत्रीय' : 'Regional'}</option>
                <option value="national">{isHi ? 'राष्ट्रीय' : 'National'}</option>
              </select>
              <input placeholder={isHi ? 'राज्य / क्षेत्र' : 'State / Region'} value={partyRegion} onChange={(e) => setPartyRegion(e.target.value)} style={{ padding: 6, borderRadius: 6, fontSize: 12 }} />
              <input type="date" value={partyDate} onChange={(e) => setPartyDate(e.target.value)} style={{ padding: 6, borderRadius: 6, fontSize: 12 }} />
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="submit" className="av-medini-btn" style={{ fontSize: 12 }}>{editingPartyId ? (isHi ? 'अपडेट करें' : 'Update') : (isHi ? 'सहेजें' : 'Save')}</button>
                <button type="button" onClick={() => setShowPartyForm(false)} className="av-medini-btn" style={{ fontSize: 12 }}>{isHi ? 'रद्द' : 'Cancel'}</button>
              </div>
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
              <div style={{ display: 'grid', gap: 8, marginTop: 6 }}>
                {partyDecisions.slice(0, 8).map((d) => {
                  const astro = evaluateDecisionForEntity(d, partyOutlook, activeParty.sbcNakshatraIndex, settings);
                  return (
                    <div
                      key={d.id}
                      style={{
                        padding: '8px 10px',
                        borderRadius: 8,
                        border: '1px solid var(--border, #eddcc7)',
                        background: 'var(--bg-subtle, #f9f4ec)',
                        color: 'var(--text, #2a2521)',
                        fontSize: 12.5,
                        lineHeight: 1.5,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 6 }}>
                        <div>
                          <strong>[{d.publishedDateDmy}]</strong> {d.title}{' '}
                          <span style={{ color: 'var(--text-muted, #6b635b)' }}>({d.feedLabel})</span>
                        </div>
                        <span style={{ ...stanceStyle(astro.tone), padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap' }}>
                          {stanceLabel(astro.tone, isHi)} · H{astro.houseFromRefMoon} ({astro.moonSign})
                        </span>
                      </div>
                      <div style={{ fontSize: 11.8, marginTop: 4, color: 'var(--text, #2a2521)' }}>
                        <strong>{isHi ? 'मेदिनी ज्योतिष विश्लेषण:' : 'Medini Astrological Analysis:'}</strong>{' '}
                        {isHi ? astro.analysisHi : astro.analysisEn}
                      </div>
                    </div>
                  );
                })}
              </div>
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
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={openNewPersonForm}
                className="av-medini-btn"
                style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 5 }}
              >
                <Plus size={13} />
                {isHi ? 'कस्टम नेता जोड़ें' : 'Add Person'}
              </button>
              <button
                type="button"
                onClick={() => openEditPersonForm(activePerson)}
                className="av-medini-btn"
                style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 5 }}
              >
                <Edit3 size={13} />
                {isHi ? 'संपादित करें' : 'Edit'}
              </button>
              <button
                type="button"
                onClick={() => handleDeletePerson(activePerson.personId)}
                className="av-medini-btn"
                style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--bad, #b91c1c)' }}
              >
                <Trash2 size={13} />
                {isHi ? 'हटाएँ' : 'Delete'}
              </button>
            </div>
          </div>

          {showPersonForm && (
            <form onSubmit={handleSavePerson} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8, marginTop: 10, padding: 10, borderRadius: 8, background: 'var(--bg-subtle, #f9f4ec)', border: '1px solid var(--border, #eddcc7)' }}>
              <input placeholder={isHi ? 'नेता का नाम' : 'Leader Name'} value={personName} onChange={(e) => setPersonName(e.target.value)} required style={{ padding: 6, borderRadius: 6, fontSize: 12 }} />
              <input placeholder={isHi ? 'पद / भूमिका' : 'Role / Position'} value={personRole} onChange={(e) => setPersonRole(e.target.value)} style={{ padding: 6, borderRadius: 6, fontSize: 12 }} />
              <select value={personPartyId} onChange={(e) => setPersonPartyId(e.target.value)} style={{ padding: 6, borderRadius: 6, fontSize: 12 }}>
                {parties.map((p) => (
                  <option key={p.partyId} value={p.partyId}>{p.shortCode}</option>
                ))}
              </select>
              <input type="date" title={isHi ? 'जन्म तिथि' : 'Birth Date'} value={personBirthDate} onChange={(e) => setPersonBirthDate(e.target.value)} style={{ padding: 6, borderRadius: 6, fontSize: 12 }} />
              <input type="time" title={isHi ? 'जन्म समय (वैकल्पिक)' : 'Birth Time (Optional)'} value={personBirthTime} onChange={(e) => setPersonBirthTime(e.target.value)} style={{ padding: 6, borderRadius: 6, fontSize: 12 }} />
              <input placeholder={isHi ? 'जन्म स्थान' : 'Birth Place'} value={personBirthPlace} onChange={(e) => setPersonBirthPlace(e.target.value)} style={{ padding: 6, borderRadius: 6, fontSize: 12 }} />
              <input type="date" title={isHi ? 'शपथ तिथि (वैकल्पिक)' : 'Oath Date (Optional)'} value={personOathDate} onChange={(e) => setPersonOathDate(e.target.value)} style={{ padding: 6, borderRadius: 6, fontSize: 12 }} />
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="submit" className="av-medini-btn" style={{ fontSize: 12 }}>{editingPersonId ? (isHi ? 'अपडेट करें' : 'Update') : (isHi ? 'सहेजें' : 'Save')}</button>
                <button type="button" onClick={() => setShowPersonForm(false)} className="av-medini-btn" style={{ fontSize: 12 }}>{isHi ? 'रद्द' : 'Cancel'}</button>
              </div>
            </form>
          )}

          <div style={{ marginTop: 14, padding: 12, borderRadius: 8, border: '1px solid rgba(148,163,184,0.22)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <h3 style={{ margin: 0 }}>{isHi ? activePerson.nameHi : activePerson.nameEn}</h3>
                <div style={{ fontSize: 12, opacity: 0.82, marginTop: 2 }}>
                  {isHi ? activePerson.roleHi : activePerson.roleEn} · {activePerson.stateOrRegion}
                </div>
                <div style={{ fontSize: 12, opacity: 0.78, marginTop: 2 }}>
                  <strong>{isHi ? 'जन्म:' : 'Birth:'}</strong> {formatDateDmy(activePerson.birthDateIso.slice(0, 10))} ({activePerson.birthPlace})
                  {activePerson.oathDateIso && (
                    <> · <strong>{isHi ? 'शपथ:' : 'Oath:'}</strong> {formatDateDmy(activePerson.oathDateIso.slice(0, 10))}</>
                  )}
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
              <div style={{ display: 'grid', gap: 8, marginTop: 6 }}>
                {personDecisions.slice(0, 8).map((d) => {
                  const astro = evaluateDecisionForEntity(d, personOutlook, activePerson.sbcNakshatraIndex, settings);
                  return (
                    <div
                      key={d.id}
                      style={{
                        padding: '8px 10px',
                        borderRadius: 8,
                        border: '1px solid var(--border, #eddcc7)',
                        background: 'var(--bg-subtle, #f9f4ec)',
                        color: 'var(--text, #2a2521)',
                        fontSize: 12.5,
                        lineHeight: 1.5,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 6 }}>
                        <div>
                          <strong>[{d.publishedDateDmy}]</strong> {d.title}{' '}
                          <span style={{ color: 'var(--text-muted, #6b635b)' }}>({d.feedLabel})</span>
                        </div>
                        <span style={{ ...stanceStyle(astro.tone), padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap' }}>
                          {stanceLabel(astro.tone, isHi)} · H{astro.houseFromRefMoon} ({astro.moonSign})
                        </span>
                      </div>
                      <div style={{ fontSize: 11.8, marginTop: 4, color: 'var(--text, #2a2521)' }}>
                        <strong>{isHi ? 'मेदिनी ज्योतिष विश्लेषण:' : 'Medini Astrological Analysis:'}</strong>{' '}
                        {isHi ? astro.analysisHi : astro.analysisEn}
                      </div>
                    </div>
                  );
                })}
              </div>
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
                      border: '1px solid var(--border, #eddcc7)',
                      background: 'var(--bg-subtle, #f9f4ec)',
                      color: 'var(--text, #2a2521)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                      <span style={{ fontSize: 11, color: 'var(--text-muted, #6b635b)' }}>
                        {d.publishedDateDmy} · {d.feedLabel} · {isHi ? CATEGORY_LABELS[d.decisionCategory].hi : CATEGORY_LABELS[d.decisionCategory].en}
                      </span>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <span style={{ ...stanceStyle(snap.tone), padding: '2px 8px', borderRadius: 999, fontSize: 11 }}>
                          {snap.moonSign} · {snap.moonNakshatra}
                        </span>
                        <button
                          type="button"
                          title={isHi ? 'निर्णय हटाएँ' : 'Delete decision'}
                          onClick={() => setDecisions(deletePoliticalDecision(d.id))}
                          style={{ background: 'transparent', border: 'none', color: 'var(--bad, #b91c1c)', cursor: 'pointer', padding: 2 }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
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
