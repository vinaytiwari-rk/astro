import React, { useMemo, useState } from 'react';
import { Building2, Compass, Home, Image as ImageIcon, Moon, Sparkles, Sun, ShieldAlert } from 'lucide-react';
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
  VASTU_16_ZONES,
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

type VastuTab = 'chakra' | 'residential' | 'commercial' | 'daily_life' | 'gallery';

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

        {activeTab === 'residential' && renderGuides('residential')}
        {activeTab === 'commercial' && renderGuides('commercial')}
        {activeTab === 'daily_life' && renderGuides('daily_life')}
        {activeTab === 'gallery' && <VastuPaintingsGallery isHi={isHi} />}
      </div>
    </div>
  );
};
