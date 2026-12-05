import React, { useMemo, useState } from 'react';
import { BookOpen, Building2, Compass, Grid, Home, Image as ImageIcon, Moon, Sparkles, Sun, ShieldAlert } from 'lucide-react';
import { calculateChart } from '../astro/calculator';
import { DEFAULT_SETTINGS } from '../data/cities';
import type { BirthInput, CalcSettings, ChartData } from '../astro/types';

const FALLBACK_BIRTH_INPUT: BirthInput = {
  id: 'vastu-default',
  name: 'Native',
  date: '1990-05-15',
  time: '10:30:00',
  city: 'New Delhi',
  latitude: 28.6139,
  longitude: 77.209,
  timezone: 'Asia/Kolkata',
  utcOffsetMinutes: 330,
};
import { useLanguage } from '../i18n/LanguageContext';
import { LANGUAGE_LABELS, type AppLanguage } from '../i18n/translations';
import {
  auditPropertyVastu,
  CLASSICAL_VASTU_GRANTHS,
  computeAyadiShadVarga,
  evaluateHouseFacing,
  ROOM_DIRECTION_CHEAT_SHEET,
  VASTU_16_ZONES,
  VASTU_NINE_ZONES,
  type PropertyVastuInput,
  type VastuZoneId,
} from './astroVastuEngine';
import { VastuChakraSvg } from './VastuChakraSvg';
import { VASTU_GUIDES_CATALOG, type VastuGuideCategory } from './vastuGuidesCatalog';
import { VastuPaintingsGallery } from './VastuPaintingsGallery';

export interface AstroVastuAppProps {
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  onSwitchMode?: (target: 'personal' | 'world' | 'selector') => void;
  embedded?: boolean;
  externalChart?: ChartData;
}

type VastuTab = 'chakra' | 'reference' | 'residential' | 'commercial' | 'daily_life' | 'gallery';

export const AstroVastuApp: React.FC<AstroVastuAppProps> = ({
  theme = 'light',
  onToggleTheme,
  onSwitchMode,
  embedded = false,
  externalChart,
}) => {
  const { lang, setLang } = useLanguage();
  const isHi = lang === 'hi';

  const [activeTab, setActiveTab] = useState<VastuTab>('chakra');
  const [selectedZoneId, setSelectedZoneId] = useState<VastuZoneId>('NE');
  const [guideSearch, setGuideSearch] = useState<string>('');
  const [facingDegrees, setFacingDegrees] = useState<number>(45);
  const [selectedRoomRow, setSelectedRoomRow] = useState<number>(0);
  const [ayadiLength, setAyadiLength] = useState<number>(30);
  const [ayadiWidth, setAyadiWidth] = useState<number>(40);
  const [propertyInput, setPropertyInput] = useState<PropertyVastuInput>({
    entranceZone: 'NE',
    kitchenZone: 'SE',
    masterBedroomZone: 'SW',
    poojaZone: 'NE',
    toiletZone: 'SSW',
    studyOrDeskZone: 'WSW',
    cashSafeZone: 'SW',
    hasExternalVedha: false,
  });

  // Load user's saved Personal Birth Chart from localStorage if not passed from PersonalApp
  const localChart = useMemo(() => {
    if (externalChart) return externalChart;
    try {
      const rawProfiles = localStorage.getItem('jyotish_hora_profiles_v1');
      const rawActive = localStorage.getItem('jyotish_hora_active_id_v1');
      const rawSettings = localStorage.getItem('jyotish_hora_settings_v1');
      const profiles = rawProfiles ? (JSON.parse(rawProfiles) as BirthInput[]) : [];
      const birth = profiles.find((p) => p.id === rawActive) || profiles[0] || FALLBACK_BIRTH_INPUT;
      const calcSettings = rawSettings ? ({ ...DEFAULT_SETTINGS, ...JSON.parse(rawSettings) } as CalcSettings) : DEFAULT_SETTINGS;
      return calculateChart(birth, calcSettings);
    } catch {
      return calculateChart(FALLBACK_BIRTH_INPUT, DEFAULT_SETTINGS);
    }
  }, [externalChart]);

  const activeChart = externalChart ?? localChart;

  const audit = useMemo(
    () => auditPropertyVastu(propertyInput, activeChart),
    [propertyInput, activeChart],
  );

  const selectedZone = useMemo(
    () => VASTU_16_ZONES.find((z) => z.id === selectedZoneId) || VASTU_16_ZONES[0],
    [selectedZoneId],
  );

  const doshaZones = useMemo(() => {
    const set = new Set<VastuZoneId>();
    if (['NE', 'N', 'NNE', 'SW', 'SE'].includes(propertyInput.toiletZone)) set.add(propertyInput.toiletZone);
    if (['NE', 'N', 'NNE', 'SW'].includes(propertyInput.kitchenZone)) set.add(propertyInput.kitchenZone);
    if (['SW', 'SSW', 'SSE'].includes(propertyInput.entranceZone)) set.add(propertyInput.entranceZone);
    return set;
  }, [propertyInput]);

  const highlightedZones = useMemo(
    () => new Set<VastuZoneId>(audit.astroVastuLinks.map((l) => l.zoneId)),
    [audit.astroVastuLinks],
  );

  const renderGuides = (category: VastuGuideCategory) => {
    const q = guideSearch.trim().toLowerCase();
    const list = VASTU_GUIDES_CATALOG.filter(
      (g) =>
        g.category === category &&
        (!q ||
          g.titleEn.toLowerCase().includes(q) ||
          g.titleHi.toLowerCase().includes(q) ||
          g.summaryEn.toLowerCase().includes(q)),
    );

    return (
      <div className="av-medini-stack">
        <div className="av-medini-card" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 style={{ margin: 0 }}>
              {category === 'residential'
                ? isHi ? 'आवासीय वास्तु (Vastu for Residential — 8)' : 'Vastu for Residential (8 Guides)'
                : category === 'commercial'
                  ? isHi ? 'व्यावसायिक वास्तु (Vastu for Commercial — 13)' : 'Vastu for Commercial (13 Guides)'
                  : isHi ? 'दैनिक जीवन में वास्तु (Vastu in Daily Life — 13)' : 'Vastu in Daily Life (13 Guides)'}
            </h2>
          </div>
          <input
            type="text"
            className="av-medini-input"
            placeholder={isHi ? 'विषय खोजें...' : 'Filter topics...'}
            value={guideSearch}
            onChange={(e) => setGuideSearch(e.target.value)}
            style={{ minWidth: 220 }}
          />
        </div>

        <div className="av-medini-status-grid">
          {list.map((g) => (
            <article key={g.id} className="av-medini-card" style={{ margin: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <h3 style={{ margin: 0, fontSize: 15 }}>{isHi ? g.titleHi : g.titleEn}</h3>
                <span className="av-medini-pill" style={{ fontSize: 10.5 }}>{g.planetLink}</span>
              </div>
              <div style={{ fontSize: 11.5, opacity: 0.78, marginTop: 4 }}>
                <strong>{isHi ? 'मुख्य दिशाएँ:' : 'Key Zones:'}</strong> {g.keyZones}
              </div>
              <p style={{ fontSize: 12.5, marginTop: 8, lineHeight: 1.5 }}>
                {isHi ? g.summaryHi : g.summaryEn}
              </p>
              <div style={{ fontSize: 12, marginTop: 6 }}>
                <strong style={{ color: '#0f766e' }}>Do:</strong> {g.dosEn.join(' · ')}
              </div>
              <div style={{ fontSize: 12, marginTop: 3 }}>
                <strong style={{ color: '#dc2626' }}>Avoid:</strong> {g.dontsEn.join(' · ')}
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="av-medini-shell" data-theme={theme}>
      {/* Top Bar */}
      {!embedded && (
        <header className="av-medini-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <Compass size={20} />
            <strong>{isHi ? 'एस्ट्रो वास्तु शास्त्र (Astro Vastu Shastra)' : 'Astro Vastu Shastra'}</strong>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {onSwitchMode && (
              <>
                <button type="button" className="av-medini-pill" onClick={() => onSwitchMode('personal')}>
                  {isHi ? 'व्यक्तिगत कुंडली' : 'Personal Astrology'}
                </button>
                <button type="button" className="av-medini-pill" onClick={() => onSwitchMode('world')}>
                  {isHi ? 'मेदिनी (विश्व)' : 'Mundane Astrology'}
                </button>
                <button type="button" className="av-medini-pill" onClick={() => onSwitchMode('selector')}>
                  {isHi ? 'मोड चुनें' : 'All Modes'}
                </button>
              </>
            )}
            <select
              aria-label="Language"
              className="av-medini-input"
              value={lang}
              onChange={(e) => setLang(e.target.value as AppLanguage)}
            >
              {Object.entries(LANGUAGE_LABELS).map(([code, label]) => (
                <option key={code} value={code}>{label}</option>
              ))}
            </select>
            {onToggleTheme && (
              <button type="button" className="av-medini-pill" onClick={onToggleTheme}>
                {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
              </button>
            )}
          </div>
        </header>
      )}

      <div style={{ padding: '12px 16px', maxWidth: 1280, margin: '0 auto' }}>
        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
          <button
            type="button"
            className={activeTab === 'chakra' ? 'av-medini-btn-primary' : 'av-medini-pill'}
            onClick={() => setActiveTab('chakra')}
          >
            <Compass size={14} />
            <span>{isHi ? 'वास्तु चक्र व कुंडली ऑडिट' : 'Vastu Chakra & Astro-Vastu Audit'}</span>
          </button>
          <button
            type="button"
            className={activeTab === 'reference' ? 'av-medini-btn-primary' : 'av-medini-pill'}
            onClick={() => setActiveTab('reference')}
          >
            <Grid size={14} />
            <span>{isHi ? 'दिशा कम्पास, रूम चार्ट व मंडल' : 'Facing Compass, Cheat Sheet & Mandalas'}</span>
          </button>
          <button
            type="button"
            className={activeTab === 'residential' ? 'av-medini-btn-primary' : 'av-medini-pill'}
            onClick={() => setActiveTab('residential')}
          >
            <Home size={14} />
            <span>{isHi ? 'आवासीय वास्तु (8)' : 'Vastu for Residential (8)'}</span>
          </button>
          <button
            type="button"
            className={activeTab === 'commercial' ? 'av-medini-btn-primary' : 'av-medini-pill'}
            onClick={() => setActiveTab('commercial')}
          >
            <Building2 size={14} />
            <span>{isHi ? 'व्यावसायिक वास्तु (13)' : 'Vastu for Commercial (13)'}</span>
          </button>
          <button
            type="button"
            className={activeTab === 'daily_life' ? 'av-medini-btn-primary' : 'av-medini-pill'}
            onClick={() => setActiveTab('daily_life')}
          >
            <Sparkles size={14} />
            <span>{isHi ? 'दैनिक जीवन वास्तु (13)' : 'Vastu in Daily Life (13)'}</span>
          </button>
          <button
            type="button"
            className={activeTab === 'gallery' ? 'av-medini-btn-primary' : 'av-medini-pill'}
            onClick={() => setActiveTab('gallery')}
          >
            <ImageIcon size={14} />
            <span>{isHi ? 'वास्तु शांति पेंटिंग्स गैलरी' : 'Vastu Shanti Paintings Gallery'}</span>
          </button>
        </div>

        {activeTab === 'chakra' && (
          <div className="av-medini-stack">
            {/* Vastu Chakra + Zone Inspector */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 14 }}>
              <section className="av-medini-card">
                <h2 style={{ marginTop: 0 }}>
                  {isHi ? '16-क्षेत्रीय वास्तु चक्र (Vastu Chakra)' : 'Interactive 16-Zone Vastu Chakra'}
                </h2>
                <p className="av-medini-muted" style={{ fontSize: 12 }}>
                  {isHi
                    ? 'किसी भी दिशा/क्षेत्र पर क्लिक करके देव, तत्व, ग्रह व उपाय देखें।'
                    : 'Click any of the 16 zones to inspect its Devta, Element, Planet link & balancing remedies.'}
                </p>
                <VastuChakraSvg
                  selectedZoneId={selectedZoneId}
                  onSelectZone={setSelectedZoneId}
                  highlightedZones={highlightedZones}
                  doshaZones={doshaZones}
                  isHi={isHi}
                />
              </section>

              <section className="av-medini-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <h2 style={{ margin: 0 }}>{isHi ? selectedZone.nameHi : selectedZone.nameEn}</h2>
                  <span className="av-medini-pill">{selectedZone.element} · {selectedZone.rulingPlanet}</span>
                </div>
                <p className="av-medini-muted" style={{ fontSize: 12, marginTop: 4 }}>
                  {selectedZone.degreeRange} · Devta: <strong>{selectedZone.devta}</strong> · Houses: {selectedZone.houseFocus.map((h) => `H${h}`).join(', ')}
                </p>
                <div className="av-medini-info-box" style={{ marginTop: 10 }}>
                  <strong>{isHi ? 'उपयुक्त कार्य:' : 'Ideal For:'}</strong>{' '}
                  {isHi ? selectedZone.bestForHi : selectedZone.bestForEn}
                </div>
                <div className="av-medini-info-box" style={{ marginTop: 8 }}>
                  <strong>{isHi ? 'वर्जित:' : 'Avoid:'}</strong>{' '}
                  {isHi ? selectedZone.avoidHi : selectedZone.avoidEn}
                </div>
                <div className="av-medini-info-box" style={{ marginTop: 8 }}>
                  <strong>{isHi ? 'रंग व धातु संतुलन उपाय:' : 'Balancing Colour & Metal Remedy:'}</strong>{' '}
                  {selectedZone.remedyMetalOrColor}
                </div>

                <hr style={{ margin: '12px 0', opacity: 0.2 }} />
                <h3 style={{ margin: '0 0 8px' }}>
                  {isHi ? 'भवन व वेध दोष ऑडिटर (0–100 स्कोर)' : 'Property & Vedha Dosha Auditor'}
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8, fontSize: 12 }}>
                  {(
                    [
                      { key: 'entranceZone', label: isHi ? 'मुख्य द्वार' : 'Entrance' },
                      { key: 'kitchenZone', label: isHi ? 'रसोईघर' : 'Kitchen' },
                      { key: 'masterBedroomZone', label: isHi ? 'मुख्य शयनकक्ष' : 'Master Bed' },
                      { key: 'poojaZone', label: isHi ? 'पूजा / ध्यान' : 'Pooja' },
                      { key: 'toiletZone', label: isHi ? 'शौचालय' : 'Toilet' },
                      { key: 'studyOrDeskZone', label: isHi ? 'अध्ययन / डेस्क' : 'Study/Desk' },
                    ] as const
                  ).map((fld) => (
                    <label key={fld.key} style={{ display: 'grid', gap: 3 }}>
                      <span>{fld.label}</span>
                      <select
                        className="av-medini-input"
                        value={propertyInput[fld.key]}
                        onChange={(e) =>
                          setPropertyInput((prev) => ({ ...prev, [fld.key]: e.target.value as VastuZoneId }))
                        }
                      >
                        {VASTU_16_ZONES.map((z) => (
                          <option key={z.id} value={z.id}>{z.id}</option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, fontSize: 12 }}>
                  <input
                    type="checkbox"
                    checked={propertyInput.hasExternalVedha}
                    onChange={(e) =>
                      setPropertyInput((prev) => ({ ...prev, hasExternalVedha: e.target.checked }))
                    }
                  />
                  <span>{isHi ? 'मुख्य द्वार के सामने वृक्ष/खंभा/मार्ग वेध है' : 'External Vedha (Tree / Pole / T-Junction facing door)'}</span>
                </label>
              </section>
            </div>

            {/* Vastu Audit Result + Personal Kundli Astro-Vastu Links */}
            <section className="av-medini-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <h3 style={{ margin: 0 }}>
                  {isHi
                    ? `वास्तु सामंजस्य स्कोर: ${audit.score}/100 (${audit.grade})`
                    : `Vastu Harmony Score: ${audit.score}/100 (${audit.grade})`}
                </h3>
                <span className="av-medini-pill">
                  {isHi ? `सक्रिय कुंडली: ${activeChart.input?.name || 'Native'}` : `Linked Kundli: ${activeChart.input?.name || 'Native'} (${activeChart.ascendant.signName} Lagna)`}
                </span>
              </div>

              <div className="av-medini-status-grid" style={{ marginTop: 10 }}>
                {audit.findings.map((f) => (
                  <div
                    key={f.id}
                    className="av-medini-info-box"
                    style={{
                      borderLeft: `3px solid ${f.severity === 'dosha' ? '#dc2626' : f.severity === 'watch' ? '#d97706' : '#0f766e'}`,
                    }}
                  >
                    <strong>{isHi ? f.titleHi : f.titleEn}</strong>
                    <p style={{ margin: '4px 0 0', fontSize: 12 }}>{isHi ? f.remedyHi : f.remedyEn}</p>
                  </div>
                ))}
              </div>

              <h4 style={{ margin: '14px 0 6px', display: 'flex', alignItems: 'center', gap: 6 }}>
                <ShieldAlert size={14} />
                <span>{isHi ? 'जन्म कुंडली आधारित एस्ट्रो-वास्तु निर्देश' : 'Personalized Astro-Vastu Birth Chart Alignments'}</span>
              </h4>
              <div className="av-medini-status-grid">
                {audit.astroVastuLinks.map((lnk) => (
                  <div key={lnk.zoneId} className="av-medini-info-box">
                    <strong>{lnk.zoneNameEn}</strong> ({lnk.planetIds.join(', ')})
                    <p style={{ margin: '4px 0 0', fontSize: 12 }}>{isHi ? lnk.noteHi : lnk.noteEn}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'reference' && (() => {
          const facingEval = evaluateHouseFacing(facingDegrees);
          const activeRow = ROOM_DIRECTION_CHEAT_SHEET[selectedRoomRow] ?? ROOM_DIRECTION_CHEAT_SHEET[0];
          const verdictColor = (v: string) =>
            v === 'best' ? '#16a34a' : v === 'good' ? '#2563eb' : v === 'okay' ? '#d97706' : v === 'avoid' ? '#dc2626' : '#64748b';
          return (
            <div className="av-medini-stack">
              {/* House Facing Compass + Vastu Purush 9-Zone Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 14 }}>
                <section className="av-medini-card">
                  <h2 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Compass size={18} />
                    <span>{isHi ? 'मुख्य द्वार दिशा व डिग्री कम्पास' : 'House Facing & Degree Compass Analyzer'}</span>
                  </h2>
                  <p className="av-medini-muted" style={{ fontSize: 12 }}>
                    {isHi
                      ? 'मुख्य द्वार की दहलीज़ पर बाहर की ओर मुख करके कम्पास डिग्री (0°–360°) चुनें:'
                      : 'Stand on the main-door threshold looking out and dial your compass reading (0°–360°):'}
                  </p>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
                    <input
                      type="range"
                      min={0}
                      max={359}
                      value={facingDegrees}
                      onChange={(e) => setFacingDegrees(Number(e.target.value))}
                      style={{ flex: 1 }}
                    />
                    <input
                      type="number"
                      min={0}
                      max={359}
                      className="av-medini-input"
                      style={{ width: 80 }}
                      value={facingDegrees}
                      onChange={(e) => setFacingDegrees(Number(e.target.value) || 0)}
                    />
                  </div>
                  <div className="av-medini-info-box">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <strong>
                        {facingEval.facing.nameEn} ({facingEval.facing.sanskrit}) — {facingEval.normalizedDeg}°
                      </strong>
                      <span
                        className="av-medini-pill"
                        style={{
                          background: facingEval.facing.verdict === 'Best' ? '#16a34a' : facingEval.facing.verdict === 'Good' ? '#2563eb' : facingEval.facing.verdict === 'Okay' ? '#d97706' : '#dc2626',
                          color: '#fff',
                        }}
                      >
                        {facingEval.facing.verdict}
                      </span>
                    </div>
                    <p style={{ margin: '6px 0 4px', fontSize: 12 }}>
                      {isHi ? facingEval.facing.doorNoteHi : facingEval.facing.doorNoteEn}
                    </p>
                    <p className="av-medini-muted" style={{ margin: 0, fontSize: 11.5 }}>
                      <strong>16-Zone Sub-Direction:</strong> {facingEval.subZone16.id} ({facingEval.subZone16.nameEn} · {facingEval.subZone16.degreeRange}) · Devta: {facingEval.subZone16.devta}
                    </p>
                  </div>
                </section>

                <section className="av-medini-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <h3 style={{ marginTop: 0, alignSelf: 'flex-start' }}>
                    {isHi ? 'वास्तु पुरुष 9-ज़ोन मंडल संदर्भ' : 'Vastu Purush 9-Zone Mandala Reference'}
                  </h3>
                  <img
                    src="./vastu-yantras/vastu-purush-9-zone.jpg"
                    alt="Vastu Purush 9-Zone Chart"
                    style={{ maxWidth: '100%', maxHeight: 280, borderRadius: 8, objectFit: 'contain' }}
                  />
                </section>
              </div>

              {/* Interactive Room x Direction Cheat Sheet */}
              <section className="av-medini-card">
                <h2 style={{ marginTop: 0 }}>
                  {isHi ? 'कक्ष, उपयोगिता × दिशा वास्तु चीट शीट (15×9 मैट्रिक्स)' : 'Room & Utility × Direction Cheat Sheet (15×9 Matrix)'}
                </h2>
                <p className="av-medini-muted" style={{ fontSize: 12 }}>
                  {isHi
                    ? 'किसी भी पंक्ति पर क्लिक करके उसका शास्त्रीय व बिना तोड़फोड़ उपाय देखें।'
                    : 'Click any room row to inspect its ideal zones and non-demolition Vastu remedy.'}
                </p>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                    <thead>
                      <tr>
                        <th style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid rgba(148,163,184,0.35)' }}>Room</th>
                        {VASTU_NINE_ZONES.map((z) => (
                          <th key={z.id} style={{ padding: '6px 6px', borderBottom: '1px solid rgba(148,163,184,0.35)', textAlign: 'center' }}>
                            {z.labelEn}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {ROOM_DIRECTION_CHEAT_SHEET.map((row, idx) => (
                        <tr
                          key={row.roomEn}
                          onClick={() => setSelectedRoomRow(idx)}
                          style={{
                            cursor: 'pointer',
                            background: selectedRoomRow === idx ? 'rgba(59,130,246,0.1)' : 'transparent',
                          }}
                        >
                          <td style={{ padding: '6px 8px', fontWeight: 600, borderBottom: '1px solid rgba(148,163,184,0.2)' }}>
                            {isHi ? row.roomHi : row.roomEn}
                          </td>
                          {VASTU_NINE_ZONES.map((z) => {
                            const v = row.verdicts[z.id];
                            return (
                              <td
                                key={z.id}
                                style={{
                                  padding: '5px 4px',
                                  textAlign: 'center',
                                  borderBottom: '1px solid rgba(148,163,184,0.2)',
                                  color: verdictColor(v),
                                  fontWeight: 700,
                                  textTransform: 'uppercase',
                                  fontSize: 11,
                                }}
                              >
                                {v === 'neutral' ? '—' : v}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="av-medini-info-box" style={{ marginTop: 10 }}>
                  <strong>{isHi ? activeRow.roomHi : activeRow.roomEn}</strong> · {activeRow.bestZones}
                  <p style={{ margin: '4px 0 0', fontSize: 12 }}>{isHi ? activeRow.remedyTipHi : activeRow.remedyTipEn}</p>
                </div>
              </section>

              {/* Classical Pada Vinyasa Mandalas & Sanskrit Treatises */}
              <section className="av-medini-card">
                <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <BookOpen size={16} />
                  <span>{isHi ? 'शास्त्रीय पद-विन्यास मंडल व वास्तु ग्रंथ' : 'Classical Pada Vinyasa Mandalas & Sanskrit Treatises'}</span>
                </h3>
                <div className="av-medini-status-grid">
                  <div className="av-medini-info-box">
                    <strong>Pada Vinyasa Mandalas (Grid Types)</strong>
                    <p style={{ margin: '4px 0 0', fontSize: 12 }}>
                      Sakala (1×1 = 1), Pechaka (2×2 = 4), Pitha (3×3 = 9), Mahaapitha (4×4 = 16), Upapitha (5×5 = 25), Ugrapitha (6×6 = 36), Sthandila (7×7 = 49), Manduka / Chandita (8×8 = 64 — Temple standard), Paramasaayika (9×9 = 81 — Residential standard), Aasana (10×10 = 100), Bhadrmahasana (14×14 = 196).
                    </p>
                  </div>
                  <div className="av-medini-info-box">
                    <strong>Primary Sanskrit Treatises & 4 Shilpis</strong>
                    <p style={{ margin: '4px 0 0', fontSize: 12 }}>
                      Manasara, Mayamata, Samarangana Sutradhara, Brihat Samhita (Ch. 53–58), Vishvakarmaprakasha, Aparajitaprccha, Rajavallabha, Manushyalaya Chandrika, Silpa Prakasa. Four classical Vastu practitioners: Sthapati (chief architect), Sutragrahin (draftsman/surveyor), Vardhaki (joiner/painter), Takshaka (sculptor).
                    </p>
                  </div>
                  <div className="av-medini-info-box">
                    <strong>Karma, Fate (Kundli) & Vastu Purusha Origin</strong>
                    <p style={{ margin: '4px 0 0', fontSize: 12 }}>
                      Classical Vastu treats every building as a living organism inhabited by Vastu Purusha (head in NE Ishanya, feet in SW Nairutya, Brahma at center). Human destiny blends Karma, Fate (Birth Chart), and Vastu: balanced Vastu cushions difficult planetary periods and amplifies auspicious yogas.
                    </p>
                  </div>
                </div>

                {/* Ayadi Shad-Varga Calculator (Bhavan Bhaskar & Vastu Chintamani) */}
                {(() => {
                  const ayadi = computeAyadiShadVarga(ayadiLength, ayadiWidth);
                  return (
                    <div className="av-medini-info-box" style={{ marginTop: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                        <strong>
                          {isHi
                            ? 'आयादि षड्वर्ग कैलकुलेटर (भवन भास्कर एवं वास्तु चिन्तामणि)'
                            : 'Ayadi Shad-Varga Proportion Calculator (Bhavan Bhaskar & Vastu Chintamani)'}
                        </strong>
                        <span
                          className="av-medini-pill"
                          style={{ background: ayadi.isAuspicious ? '#16a34a' : '#d97706', color: '#fff' }}
                        >
                          {ayadi.isAuspicious ? (isHi ? 'शुभ आयादि' : 'Auspicious') : (isHi ? 'समायोजन योग्य' : 'Adjust Dimensions')}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 8, alignItems: 'center' }}>
                        <label style={{ fontSize: 12 }}>
                          {isHi ? 'लंबाई (फीट/हस्त): ' : 'Length: '}
                          <input
                            type="number"
                            min={1}
                            className="av-medini-input"
                            style={{ width: 80 }}
                            value={ayadiLength}
                            onChange={(e) => setAyadiLength(Number(e.target.value) || 1)}
                          />
                        </label>
                        <label style={{ fontSize: 12 }}>
                          {isHi ? 'चौड़ाई (फीट/हस्त): ' : 'Width: '}
                          <input
                            type="number"
                            min={1}
                            className="av-medini-input"
                            style={{ width: 80 }}
                            value={ayadiWidth}
                            onChange={(e) => setAyadiWidth(Number(e.target.value) || 1)}
                          />
                        </label>
                        <span style={{ fontSize: 12 }}>
                          <strong>Area:</strong> {ayadi.areaSqFt} · <strong>Aya:</strong> {ayadi.aya} · <strong>Vyaya:</strong> {ayadi.vyaya} · <strong>Yoni:</strong> {ayadi.yoni} ({ayadi.yoniName}) · <strong>Vara:</strong> {ayadi.vara} · <strong>Nakshatra:</strong> {ayadi.nakshatraIndex} · <strong>Tithi:</strong> {ayadi.tithi}
                        </span>
                      </div>
                      <p style={{ margin: '6px 0 0', fontSize: 12 }}>{isHi ? ayadi.summaryHi : ayadi.summaryEn}</p>
                    </div>
                  );
                })()}

                {/* Classical Granth PDF References */}
                <div className="av-medini-status-grid" style={{ marginTop: 12 }}>
                  {CLASSICAL_VASTU_GRANTHS.map((g) => (
                    <div key={g.id} className="av-medini-info-box">
                      <strong>{isHi ? g.titleHi : g.titleEn}</strong>
                      <p style={{ margin: '4px 0 6px', fontSize: 12 }}>{isHi ? g.highlightsHi : g.highlightsEn}</p>
                      <a
                        href={g.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="av-medini-pill"
                        style={{ display: 'inline-block', textDecoration: 'none' }}
                      >
                        {isHi ? 'मूल ग्रंथ PDF खोलें ↗' : 'Open Reference PDF ↗'}
                      </a>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          );
        })()}

        {activeTab === 'residential' && renderGuides('residential')}
        {activeTab === 'commercial' && renderGuides('commercial')}
        {activeTab === 'daily_life' && renderGuides('daily_life')}
        {activeTab === 'gallery' && <VastuPaintingsGallery isHi={isHi} />}
      </div>
    </div>
  );
};
