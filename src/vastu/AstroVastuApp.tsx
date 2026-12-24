import React, { useMemo, useState } from 'react';
import { BookOpen, Building2, Compass, Grid, Home, Image as ImageIcon, Sparkles, ShieldAlert } from 'lucide-react';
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
  computeAyadiShadVarga,
  evaluateBirthChartPropertyVastu,
  evaluateBhumiPariksha,
  evaluateDwaraPada32,
  evaluateDwaraVedha,
  evaluateHomeInteriorVastu,
  evaluateHouseFacing,
  evaluateRashiVastuAlignment,
  evaluateVastuMuhurtaAndKhat,
  GRIHA_PRAVESHA_MUHURTA_RULES,
  recommendVastuArtAndRemedies,
  ROOM_DIRECTION_CHEAT_SHEET,
  VASTU_16_ZONES,
  VASTU_MUHURTA_MONTHS,
  VASTU_MUHURTA_WEEKDAYS,
  VASTU_NINE_ZONES,
  type BhumiParikshaInput,
  type DwaraVedhaType,
  type HomeInteriorInput,
  type PropertyVastuInput,
  type VastuZoneId,
} from './astroVastuEngine';
import { VastuChakraSvg } from './VastuChakraSvg';
import { VASTU_GUIDES_CATALOG, type VastuGuideCategory } from './vastuGuidesCatalog';
import { VastuFloorPlanMapper } from './VastuFloorPlanMapper';
import { VastuPaintingsGallery } from './VastuPaintingsGallery';
import { VastuPurushaMandala81 } from './VastuPurushaMandala81';
import { TarotOracleView } from '../tarot/TarotOracleView';
import { CartoonAstroIcon } from '../components/icons/CartoonAstroIcons';

export interface AstroVastuAppProps {
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  onSwitchMode?: (target: 'personal' | 'world' | 'selector') => void;
  embedded?: boolean;
  externalChart?: ChartData;
}

type VastuTab = 'chakra' | 'reference' | 'residential' | 'commercial' | 'daily_life' | 'gallery' | 'tarot';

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
  const [bhumiInput, setBhumiInput] = useState<BhumiParikshaInput>({
    soilColor: 'yellow_clay',
    slope: 'ne_n_e',
    shape: 'square_rect',
    shalya: 'clean_firm',
    usage: 'residential',
  });
  const [vedhaType, setVedhaType] = useState<DwaraVedhaType>('none');
  const [vedhaFacing, setVedhaFacing] = useState<'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW'>('NE');
  const [muhurtaMonth, setMuhurtaMonth] = useState<string>('vaishakha');
  const [muhurtaWeekday, setMuhurtaWeekday] = useState<string>('mon_wed_thu_fri');
  const [khatHeadDir, setKhatHeadDir] = useState<'S' | 'E' | 'W' | 'N'>('S');
  const [interiorInput, setInteriorInput] = useState<HomeInteriorInput>({
    staircase: 'clockwise_odd',
    mirror: 'north_east_wall',
    kitchenStoveSink: 'separated',
    beamOrSharedWall: 'none',
    brahmasthan: 'open_light',
    wallClock: 'north_east_working',
    threshold: 'clean_lit',
    cashSafe: 'sw_opens_north',
  });
  const [padaWall, setPadaWall] = useState<'North' | 'East' | 'South' | 'West'>('North');
  const [padaNumber, setPadaNumber] = useState<number>(4);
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
  const { localChart, isUsingDemoFallback } = useMemo(() => {
    if (externalChart) return { localChart: externalChart, isUsingDemoFallback: false };
    try {
      const rawProfiles = localStorage.getItem('jyotish_hora_profiles_v1');
      const rawActive = localStorage.getItem('jyotish_hora_active_id_v1');
      const rawSettings = localStorage.getItem('jyotish_hora_settings_v1');
      const profiles = rawProfiles ? (JSON.parse(rawProfiles) as BirthInput[]) : [];
      const birth = profiles.find((p) => p.id === rawActive) || profiles[0];
      if (!birth) {
        return {
          localChart: calculateChart(FALLBACK_BIRTH_INPUT, DEFAULT_SETTINGS),
          isUsingDemoFallback: true,
        };
      }
      const calcSettings = rawSettings ? ({ ...DEFAULT_SETTINGS, ...JSON.parse(rawSettings) } as CalcSettings) : DEFAULT_SETTINGS;
      return { localChart: calculateChart(birth, calcSettings), isUsingDemoFallback: false };
    } catch {
      return {
        localChart: calculateChart(FALLBACK_BIRTH_INPUT, DEFAULT_SETTINGS),
        isUsingDemoFallback: true,
      };
    }
  }, [externalChart]);

  const activeChart = externalChart ?? localChart;
  const [compassStatus, setCompassStatus] = useState<string | null>(null);
  const [declinationDeg, setDeclinationDeg] = useState<number>(0);
  const handleReadDeviceCompass = async () => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setCompassStatus(isHi ? 'इस डिवाइस पर कम्पास सेंसर उपलब्ध नहीं है — मैन्युअल डिग्री चुनें।' : 'Device compass sensor unavailable — use manual degree slider.');
      return;
    }
    try {
      const doe = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
      if (typeof doe.requestPermission === 'function') {
        const perm = await doe.requestPermission();
        if (perm !== 'granted') {
          setCompassStatus(isHi ? 'कम्पास अनुमति अस्वीकृत — मैन्युअल डिग्री चुनें।' : 'Compass permission denied — use manual degree slider.');
          return;
        }
      }
      const onOrient = (ev: DeviceOrientationEvent) => {
        const webkitHeading = (ev as unknown as { webkitCompassHeading?: number }).webkitCompassHeading;
        const rawHeading = typeof webkitHeading === 'number'
          ? webkitHeading
          : typeof ev.alpha === 'number'
            ? (360 - ev.alpha) % 360
            : null;
        if (rawHeading !== null && Number.isFinite(rawHeading)) {
          const trueNorthDeg = Math.round(((rawHeading + declinationDeg) % 360 + 360) % 360);
          setFacingDegrees(trueNorthDeg);
          setCompassStatus(
            isHi
              ? `चुंबकीय ${Math.round(rawHeading)}° + डिक्लिनेशन ${declinationDeg}° = ${trueNorthDeg}° (True North)`
              : `Magnetic ${Math.round(rawHeading)}° + Declination ${declinationDeg}° = ${trueNorthDeg}° (True North)`,
          );
        }
        window.removeEventListener('deviceorientation', onOrient);
      };
      window.addEventListener('deviceorientation', onOrient, { once: true });
    } catch {
      setCompassStatus(isHi ? 'कम्पास सेंसर त्रुटि — मैन्युअल डिग्री चुनें।' : 'Compass sensor error — use manual degree slider.');
    }
  };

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
                <strong style={{ color: '#9D174D' }}>Do:</strong> {g.dosEn.join(' · ')}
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
    <div className="av-vastu-studio" data-theme={theme}>
      {/* Top Bar (Standalone Mode) vs Embedded Studio Banner */}
      {embedded ? (
        <div className="av-vastu-hero-strip">
          <div className="av-vastu-hero-inner">
            <div className="av-vastu-hero-left">
              <div className="av-vastu-hero-icon"><CartoonAstroIcon name="vastu" size={34} /></div>
              <div>
                <h1 className="av-vastu-hero-title">
                  {isHi ? 'एस्ट्रो वास्तु शास्त्र स्टूडियो' : 'Astro Vastu Shastra Studio'}
                </h1>
                <p className="av-vastu-hero-sub">
                  {isHi
                    ? '16-ज़ोन वास्तु चक्र · कुंडली समन्वित गृह व व्यवसाय परीक्षण · 78 टैरो व 34 वास्तु संहिताएँ'
                    : '16-Zone Vastu Chakra · Birth-Chart Linked Property & Vedha Audit · 78 Tarot & 34 Guides'}
                </p>
              </div>
            </div>
            <div className="av-vastu-hero-badges">
              <span className="av-vastu-stat-pill">
                <strong>{isHi ? 'सक्रिय कुंडली:' : 'Linked Chart:'}</strong>{' '}
                {activeChart.input?.name || 'Native'} ({activeChart.ascendant.signName})
              </span>
              <span className="av-vastu-stat-pill is-score">
                <strong>{isHi ? 'वास्तु स्कोर:' : 'Harmony Score:'}</strong>{' '}
                {audit.score}/100 ({audit.grade})
              </span>
            </div>
          </div>
        </div>
      ) : (
        <header className="av-medini-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <CartoonAstroIcon name="vastu" size={28} />
            <strong>{isHi ? 'एस्ट्रो वास्तु शास्त्र (Astro Vastu Shastra)' : 'Astro Vastu Shastra'}</strong>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {onSwitchMode && (
              <>
                <button type="button" className="av-medini-pill" onClick={() => onSwitchMode('personal')}>
                  {isHi ? 'व्यक्तिगत कुंडली' : 'Personal Astrology'}
                </button>
                <button type="button" className="av-medini-pill" onClick={() => onSwitchMode('world')}>
                  {isHi ? 'मेदिनी (विश्व)' : 'AV Medini'}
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
          </div>
        </header>
      )}

      <div className="av-vastu-container">
        {isUsingDemoFallback && (
          <div
            role="status"
            style={{
              marginBottom: 10,
              padding: '8px 12px',
              borderRadius: 8,
              background: '#fffbeb',
              border: '1px solid #f59e0b',
              color: '#92400e',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            {isHi
              ? '⚠ कोई सेव की गई जन्म-कुंडली नहीं मिली — वर्तमान कुंडली-संबद्ध वास्तु उदाहरण (Demo Chart: 15-05-1990) पर आधारित है। अपनी कुंडली जोड़ने के लिए व्यक्तिगत मोड में जाएँ।'
              : '⚠ No saved birth profile found — Astro-Vastu chart links are using demonstration data (15-05-1990). Add your profile in Personal Astrology for personalized analysis.'}
          </div>
        )}
        {/* Clean Segmented Studio Tabs */}
        <div className="av-vastu-tabbar" role="tablist" aria-label="Vastu Studio Tabs">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'chakra'}
            className={`av-vastu-tab ${activeTab === 'chakra' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('chakra')}
          >
            <CartoonAstroIcon name="vastu" size={20} />
            <span>{isHi ? 'वास्तु चक्र व कुंडली ऑडिट' : 'Vastu Chakra & Audit'}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'reference'}
            className={`av-vastu-tab ${activeTab === 'reference' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('reference')}
          >
            <CartoonAstroIcon name="compass_vastu" size={20} />
            <span>{isHi ? 'दिशा कम्पास व मंडल' : 'Compass & Mandalas'}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'tarot'}
            className={`av-vastu-tab ${activeTab === 'tarot' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('tarot')}
          >
            <CartoonAstroIcon name="tarot_cards" size={20} />
            <span>{isHi ? 'एस्ट्रो-टैरो (78)' : 'Astro-Tarot (78)'}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'residential'}
            className={`av-vastu-tab ${activeTab === 'residential' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('residential')}
          >
            <CartoonAstroIcon name="griha_pravesh" size={20} />
            <span>{isHi ? 'आवासीय (8)' : 'Residential (8)'}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'commercial'}
            className={`av-vastu-tab ${activeTab === 'commercial' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('commercial')}
          >
            <CartoonAstroIcon name="office_building" size={20} />
            <span>{isHi ? 'व्यावसायिक (13)' : 'Commercial (13)'}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'daily_life'}
            className={`av-vastu-tab ${activeTab === 'daily_life' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('daily_life')}
          >
            <CartoonAstroIcon name="deepak" size={20} />
            <span>{isHi ? 'दैनिक जीवन (13)' : 'Daily Life (13)'}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'gallery'}
            className={`av-vastu-tab ${activeTab === 'gallery' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('gallery')}
          >
            <CartoonAstroIcon name="gallery_art" size={20} />
            <span>{isHi ? 'वास्तु पेंटिंग्स गैलरी' : 'Vastu Shanti Paintings Gallery'}</span>
          </button>
        </div>

        {activeTab === 'chakra' && (
          <div className="av-medini-stack">
            {/* Vastu Chakra + Zone Inspector */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 14 }}>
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
                  facingDegrees={facingDegrees}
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
                      borderLeft: `3px solid ${f.severity === 'dosha' ? '#dc2626' : f.severity === 'watch' ? '#d97706' : '#DB2777'}`,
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

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
                <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <ImageIcon size={14} />
                  <span>{isHi ? 'कुंडली व वास्तु दोष अनुसार अनुशंसित पेंटिंग्स व उपाय' : 'Recommended Vastu Paintings, Yantras & Crystals for Your Chart'}</span>
                </h4>
                <button type="button" className="av-medini-pill" onClick={() => setActiveTab('gallery')}>
                  {isHi ? 'पेंटिंग्स व क्रिस्टल गैलरी खोलें →' : 'Open Paintings & Remedies Gallery →'}
                </button>
              </div>
              <div className="av-medini-status-grid" style={{ marginTop: 8 }}>
                {recommendVastuArtAndRemedies(activeChart, audit).map((rec) => (
                  <div key={rec.productId} className="av-medini-info-box">
                    <strong>{isHi ? rec.titleHi : rec.titleEn}</strong> · <span className="av-medini-muted">{rec.zone}</span>
                    <p style={{ margin: '4px 0 0', fontSize: 12 }}>{isHi ? rec.reasonHi : rec.reasonEn}</p>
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
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10, flexWrap: 'wrap' }}>
                    <input
                      type="range"
                      min={0}
                      max={359}
                      value={facingDegrees}
                      onChange={(e) => setFacingDegrees(Number(e.target.value))}
                      style={{ flex: 1, minWidth: 140 }}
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
                    <button type="button" className="av-medini-pill" onClick={() => void handleReadDeviceCompass()}>
                      {isHi ? 'डिवाइस कम्पास पढ़ें' : 'Use Device Compass'}
                    </button>
                    <label style={{ fontSize: 11.5, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <span>{isHi ? 'डिक्लिनेशन°:' : 'Declination°:'}</span>
                      <input
                        type="number"
                        min={-30}
                        max={30}
                        step={0.5}
                        className="av-medini-input"
                        style={{ width: 64 }}
                        value={declinationDeg}
                        onChange={(e) => setDeclinationDeg(Number(e.target.value) || 0)}
                      />
                    </label>
                  </div>
                  {compassStatus && (
                    <div className="av-medini-muted" style={{ fontSize: 11.5, marginBottom: 8 }}>
                      {compassStatus}
                    </div>
                  )}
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

                <VastuPurushaMandala81 isHi={isHi} />
              </div>

              <VastuFloorPlanMapper isHi={isHi} />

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

              {/* Birth-Chart Property Diagnostic, Planet-to-Zone Floor-Plan Table & 2027 Timing */}
              {(() => {
                const propReport = evaluateBirthChartPropertyVastu(activeChart);
                return (
                  <section className="av-medini-card">
                    <h2 style={{ marginTop: 0 }}>
                      {isHi
                        ? 'जन्मकुंडली से संपत्ति, ग्रह-दिशा फ्लोर-प्लान एवं 2027 गृह निर्माण/प्रवेश समय'
                        : 'Birth-Chart Property Diagnostic, Planet-to-Zone Floor Plan & 2027 Timing'}
                    </h2>
                    <div className="av-medini-status-grid">
                      <div className="av-medini-info-box">
                        <strong>{isHi ? 'चतुर्थ भाव (4th House) व दिशा' : '4th House, Lord & Direction'}</strong>
                        <p style={{ margin: '4px 0 2px', fontSize: 12 }}>
                          <strong>{isHi ? 'लग्न:' : 'Lagna:'}</strong> {propReport.lagnaSign} ·{' '}
                          <strong>{isHi ? '4था भाव:' : '4th:'}</strong> {propReport.fourthSign} ({isHi ? propReport.fourthSignDirectionHi : propReport.fourthSignDirectionEn})
                        </p>
                        <p style={{ margin: '2px 0', fontSize: 12 }}>
                          <strong>{isHi ? 'चतुर्थेश:' : '4th Lord:'}</strong> {propReport.fourthLord} ({isHi ? `भाव ${propReport.fourthLordHouse}` : `House ${propReport.fourthLordHouse}`})
                          {propReport.fourthHousePlanets.length > 0 && ` · ${isHi ? '4थे में ग्रह:' : 'In 4th:'} ${propReport.fourthHousePlanets.join(', ')}`}
                        </p>
                        <p style={{ margin: '2px 0 0', fontSize: 11.5, color: 'var(--text-muted)' }}>
                          {isHi ? propReport.d4SummaryHi : propReport.d4SummaryEn}
                        </p>
                      </div>

                      <div className="av-medini-info-box">
                        <strong>{isHi ? 'भूमि कारक मंगल (Mars) व 2027 गुरु-शनि योग' : 'Mars (Bhumi Karaka) & 2027 Guru–Śani Property Window'}</strong>
                        <p style={{ margin: '4px 0 4px', fontSize: 12 }}>{isHi ? propReport.marsNoteHi : propReport.marsNoteEn}</p>
                        <p style={{ margin: '0 0 4px', fontSize: 12, color: 'var(--accent, #74461f)', fontWeight: 600 }}>
                          <strong>2027:</strong> {isHi ? propReport.timing2027Hi : propReport.timing2027En}
                        </p>
                        <p style={{ margin: 0, fontSize: 12, color: 'var(--good, #15803d)', fontWeight: 600 }}>
                          <strong>{isHi ? 'सक्रिय दशा दिशा:' : 'Active Dasha Zone:'}</strong> {isHi ? propReport.activeDashaZoneHi : propReport.activeDashaZoneEn}
                        </p>
                      </div>
                    </div>

                    <strong style={{ display: 'block', margin: '12px 0 6px', fontSize: 13 }}>
                      {isHi ? 'जन्मकुंडली से फ्लोर-प्लान ज़ोन जांच (8 ग्रह → 8 दिशाएँ)' : 'From Chart to Floor Plan (Weak / Active Planet → Priority Vastu Zone Check)'}
                    </strong>
                    <div style={{ overflowX: 'auto', borderRadius: 8, border: '1px solid var(--border)' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, minWidth: 560 }}>
                        <thead>
                          <tr style={{ background: 'var(--bg-subtle)', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                            <th style={{ padding: '7px 9px' }}>{isHi ? 'ग्रह' : 'Planet'}</th>
                            <th style={{ padding: '7px 9px' }}>{isHi ? 'कुंडली स्थिति' : 'Chart Placement'}</th>
                            <th style={{ padding: '7px 9px' }}>{isHi ? 'प्रथम जांच दिशा' : 'Check Zone First'}</th>
                            <th style={{ padding: '7px 9px' }}>{isHi ? 'स्थिति' : 'Status'}</th>
                            <th style={{ padding: '7px 9px' }}>{isHi ? 'सामान्य वास्तु दोष' : 'Typical House-Side Finding'}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {propReport.planetZoneDiagnostics.map((pz) => (
                            <tr key={pz.planet} style={{ borderBottom: '1px solid var(--border)' }}>
                              <td style={{ padding: '6px 9px', fontWeight: 700 }}>{isHi ? pz.planetHi : pz.planet}</td>
                              <td style={{ padding: '6px 9px' }}>{isHi ? pz.chartNoteHi : pz.chartNoteEn}</td>
                              <td style={{ padding: '6px 9px', fontWeight: 700 }}>{isHi ? pz.zoneHi : pz.zoneEn}</td>
                              <td style={{ padding: '6px 9px' }}>
                                <span
                                  style={{
                                    padding: '2px 7px',
                                    borderRadius: 999,
                                    fontSize: 10.5,
                                    fontWeight: 700,
                                    background: pz.status === 'priority_check' ? 'var(--bad-soft, rgba(185,28,28,0.11))' : pz.status === 'watch' ? 'var(--warn-soft, rgba(180,83,9,0.12))' : 'var(--good-soft, rgba(21,128,61,0.12))',
                                    color: pz.status === 'priority_check' ? 'var(--bad, #b91c1c)' : pz.status === 'watch' ? 'var(--warn, #b45309)' : 'var(--good, #15803d)',
                                  }}
                                >
                                  {pz.status === 'priority_check'
                                    ? isHi ? 'प्राथमिक जांच' : 'Priority Check'
                                    : pz.status === 'watch'
                                      ? isHi ? 'निगरानी' : 'Watch'
                                      : isHi ? 'सहायक' : 'Supportive'}
                                </span>
                              </td>
                              <td style={{ padding: '6px 9px' }}>{isHi ? pz.findingHi : pz.findingEn}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <strong style={{ display: 'block', margin: '12px 0 6px', fontSize: 13 }}>
                      {isHi ? 'गृह प्रवेश मुहूर्त शास्त्रीय नियम' : 'Classical Gṛha Praveśa Muhūrta Rules'}
                    </strong>
                    <div style={{ overflowX: 'auto', borderRadius: 8, border: '1px solid var(--border)' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, minWidth: 540 }}>
                        <thead>
                          <tr style={{ background: 'var(--bg-subtle)', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                            <th style={{ padding: '6px 9px' }}>{isHi ? 'तत्व' : 'Factor'}</th>
                            <th style={{ padding: '6px 9px' }}>{isHi ? 'शास्त्रीय शुभ' : 'Traditionally Preferred'}</th>
                            <th style={{ padding: '6px 9px' }}>{isHi ? 'वर्जित' : 'Traditionally Avoided'}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {GRIHA_PRAVESHA_MUHURTA_RULES.map((r) => (
                            <tr key={r.factorEn} style={{ borderBottom: '1px solid var(--border)' }}>
                              <td style={{ padding: '6px 9px', fontWeight: 700 }}>{isHi ? r.factorHi : r.factorEn}</td>
                              <td style={{ padding: '6px 9px' }}>{isHi ? r.preferredHi : r.preferredEn}</td>
                              <td style={{ padding: '6px 9px', color: 'var(--text-muted)' }}>{isHi ? r.avoidedHi : r.avoidedEn}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                );
              })()}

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

                {/* Extracted Classical Predictions, Techniques & Rules */}
                {(() => {
                  const bhumi = evaluateBhumiPariksha(bhumiInput);
                  const vedha = evaluateDwaraVedha(vedhaType, vedhaFacing);
                  const muhurtaKhat = evaluateVastuMuhurtaAndKhat(muhurtaMonth, muhurtaWeekday, khatHeadDir);
                  return (
                    <div className="av-medini-status-grid" style={{ marginTop: 12 }}>
                      {/* 1. Bhumi Pariksha & Shalya Shodhana */}
                      <div className="av-medini-info-box">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <strong>{isHi ? 'भूमि परीक्षा व शल्य शोधन (Bhumi Pariksha)' : 'Bhumi Pariksha & Plot Slope/Shape Predictor'}</strong>
                          <span className="av-medini-pill" style={{ background: bhumi.score >= 80 ? '#16a34a' : bhumi.score >= 55 ? '#2563eb' : '#dc2626', color: '#fff' }}>
                            {bhumi.score}/100
                          </span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 8 }}>
                          <select className="av-medini-input" value={bhumiInput.soilColor} onChange={(e) => setBhumiInput((p) => ({ ...p, soilColor: e.target.value as BhumiParikshaInput['soilColor'] }))}>
                            <option value="white_sandy">Soil: White / Sandy</option>
                            <option value="red_loam">Soil: Red Loam</option>
                            <option value="yellow_clay">Soil: Yellow Clay</option>
                            <option value="black_stony">Soil: Black / Stony</option>
                          </select>
                          <select className="av-medini-input" value={bhumiInput.slope} onChange={(e) => setBhumiInput((p) => ({ ...p, slope: e.target.value as BhumiParikshaInput['slope'] }))}>
                            <option value="ne_n_e">Slope: North / East / NE</option>
                            <option value="flat">Slope: Flat / Level</option>
                            <option value="sw_s_w">Slope: South / West / SW</option>
                          </select>
                          <select className="av-medini-input" value={bhumiInput.shape} onChange={(e) => setBhumiInput((p) => ({ ...p, shape: e.target.value as BhumiParikshaInput['shape'] }))}>
                            <option value="square_rect">Shape: Square / Rectangle</option>
                            <option value="goumukhi">Shape: Gou-mukhi</option>
                            <option value="simhamukhi">Shape: Simha-mukhi</option>
                            <option value="irregular_cut">Shape: Irregular / Cut</option>
                          </select>
                          <select className="av-medini-input" value={bhumiInput.shalya} onChange={(e) => setBhumiInput((p) => ({ ...p, shalya: e.target.value as BhumiParikshaInput['shalya'] }))}>
                            <option value="clean_firm">Earth: Clean & Firm</option>
                            <option value="damp_hollow_bones">Earth: Hollow / Bones / Foul</option>
                          </select>
                        </div>
                        <p style={{ margin: '6px 0 4px', fontSize: 12 }}><strong>{isHi ? bhumi.verdictHi : bhumi.verdictEn}</strong></p>
                        <ul style={{ margin: 0, paddingLeft: 16, fontSize: 11.5 }}>
                          {(isHi ? bhumi.predictionsHi : bhumi.predictionsEn).map((pt) => <li key={pt}>{pt}</li>)}
                          {(isHi ? bhumi.remediesHi : bhumi.remediesEn).map((rm) => <li key={rm}><em>Remedy:</em> {rm}</li>)}
                        </ul>
                      </div>

                      {/* 2. Dwara Vedha & Veethi Shoola */}
                      <div className="av-medini-info-box">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <strong>{isHi ? 'द्वार वेध व वीथि शूल (Dwara Vedha)' : 'Dwara Vedha & Veethi Shoola Analyzer'}</strong>
                          <span className="av-medini-pill" style={{ background: vedha.hasDosha ? '#dc2626' : '#16a34a', color: '#fff' }}>
                            {vedha.hasDosha ? (isHi ? 'वेध दोष' : 'Vedha Active') : (isHi ? 'शुभ / दोष-मुक्त' : 'Clear / Auspicious')}
                          </span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 8 }}>
                          <select className="av-medini-input" value={vedhaType} onChange={(e) => setVedhaType(e.target.value as DwaraVedhaType)}>
                            <option value="none">None (Clear Door)</option>
                            <option value="vriksha">Vriksha Vedha (Tree)</option>
                            <option value="stambha">Stambha Vedha (Pole/Pillar)</option>
                            <option value="kupa">Kupa/Drain Vedha (Pit/Well)</option>
                            <option value="mandir">Mandir Vedha (Temple)</option>
                            <option value="veethi_shoola">Veethi Shoola (T-Junction)</option>
                            <option value="corner">Kona Vedha (Sharp Corner)</option>
                          </select>
                          <select className="av-medini-input" value={vedhaFacing} onChange={(e) => setVedhaFacing(e.target.value as typeof vedhaFacing)}>
                            {(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const).map((d) => (
                              <option key={d} value={d}>Door Facing: {d}</option>
                            ))}
                          </select>
                        </div>
                        <p style={{ margin: '6px 0 4px', fontSize: 12 }}>{isHi ? vedha.predictionHi : vedha.predictionEn}</p>
                        <p className="av-medini-muted" style={{ margin: '0 0 4px', fontSize: 11.5 }}><strong>Rule/Exception:</strong> {isHi ? vedha.exceptionHi : vedha.exceptionEn}</p>
                        <p style={{ margin: 0, fontSize: 11.5 }}><strong>Remedy:</strong> {isHi ? vedha.remedyHi : vedha.remedyEn}</p>
                      </div>

                      {/* 3. Khat-Chakra, Griha-Arambh & Griha-Pravesh Muhurta */}
                      <div className="av-medini-info-box">
                        <strong>{isHi ? 'खाट-चक्र एवं गृहारंभ/गृहप्रवेश मुहूर्त' : 'Khat-Chakra & Griha-Arambh / Pravesh Muhurta'}</strong>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 6, marginTop: 8 }}>
                          <select className="av-medini-input" value={muhurtaMonth} onChange={(e) => setMuhurtaMonth(e.target.value)}>
                            {VASTU_MUHURTA_MONTHS.map((m) => <option key={m.id} value={m.id}>Month: {m.labelEn}</option>)}
                          </select>
                          <select className="av-medini-input" value={muhurtaWeekday} onChange={(e) => setMuhurtaWeekday(e.target.value)}>
                            {VASTU_MUHURTA_WEEKDAYS.map((w) => <option key={w.id} value={w.id}>Day: {w.labelEn}</option>)}
                          </select>
                          <select className="av-medini-input" value={khatHeadDir} onChange={(e) => setKhatHeadDir(e.target.value as typeof khatHeadDir)}>
                            <option value="S">Khat-Chakra Sleep Head: South (Best)</option>
                            <option value="E">Khat-Chakra Sleep Head: East (Students)</option>
                            <option value="W">Khat-Chakra Sleep Head: West (Okay)</option>
                            <option value="N">Khat-Chakra Sleep Head: North (Avoid)</option>
                          </select>
                        </div>
                        <ul style={{ margin: '6px 0 0', paddingLeft: 16, fontSize: 11.5 }}>
                          <li>{isHi ? muhurtaKhat.monthVerdictHi : muhurtaKhat.monthVerdictEn}</li>
                          <li>{isHi ? muhurtaKhat.weekdayVerdictHi : muhurtaKhat.weekdayVerdictEn}</li>
                          <li>{isHi ? muhurtaKhat.khatVerdictHi : muhurtaKhat.khatVerdictEn}</li>
                          <li><strong>Auspicious Nakshatras:</strong> {muhurtaKhat.auspiciousNakshatras}</li>
                        </ul>
                      </div>

                      {/* 4. Saral Vastu Rashi-Based Facing, Colors & Non-Demolition Remedies */}
                      {(() => {
                        const moonSignIdx = activeChart.planets.find((p) => p.id === 'Moon')?.signIndex ?? activeChart.ascendant.signIndex;
                        const rashiVastu = evaluateRashiVastuAlignment(moonSignIdx);
                        return (
                          <div className="av-medini-info-box">
                            <strong>
                              {isHi
                                ? `राशि आधारित सरल वास्तु (${rashiVastu.rashiName} · ${rashiVastu.tattva})`
                                : `Saral Vastu Rashi Alignment (${rashiVastu.rashiName} · ${rashiVastu.tattva} Tattva)`}
                            </strong>
                            <p style={{ margin: '6px 0 4px', fontSize: 12 }}>
                              <strong>{isHi ? 'शुभ मुख्य द्वार:' : 'Lucky Facings:'}</strong> {rashiVastu.bestFacingsEn}
                            </p>
                            <p style={{ margin: '0 0 4px', fontSize: 12 }}>
                              <strong>{isHi ? 'शुभ रंग:' : 'Wall Colors:'}</strong> {rashiVastu.luckyColorsEn}
                            </p>
                            <p style={{ margin: 0, fontSize: 11.5 }}>
                              <strong>{isHi ? 'बिना तोड़फोड़ उपाय:' : 'Non-Demolition Remedies:'}</strong> {isHi ? rashiVastu.remediesHi : rashiVastu.remediesEn}
                            </p>
                          </div>
                        );
                      })()}

                      {/* 5. 32-Pada Main Entrance (Dwara Pada) Evaluator */}
                      {(() => {
                        const padaEval = evaluateDwaraPada32(padaWall, padaNumber);
                        return (
                          <div className="av-medini-info-box">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                              <strong>{isHi ? '32-पद मुख्य द्वार मूल्यांकन (Dwara Pada)' : '32-Pada Main Entrance Evaluator'}</strong>
                              <span className="av-medini-pill" style={{ background: padaEval.verdict === 'Auspicious' ? '#16a34a' : padaEval.verdict === 'Moderate' ? '#d97706' : '#dc2626', color: '#fff' }}>
                                {padaEval.verdict}
                              </span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 8 }}>
                              <select className="av-medini-input" value={padaWall} onChange={(e) => setPadaWall(e.target.value as typeof padaWall)}>
                                <option value="North">Wall: North (N1–N8)</option>
                                <option value="East">Wall: East (E1–E8)</option>
                                <option value="South">Wall: South (S1–S8)</option>
                                <option value="West">Wall: West (W1–W8)</option>
                              </select>
                              <select className="av-medini-input" value={padaNumber} onChange={(e) => setPadaNumber(Number(e.target.value))}>
                                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                                  <option key={n} value={n}>Pada #{n}</option>
                                ))}
                              </select>
                            </div>
                            <p style={{ margin: '6px 0 4px', fontSize: 12 }}>
                              <strong>Deity:</strong> {padaEval.deity} — {isHi ? padaEval.predictionHi : padaEval.predictionEn}
                            </p>
                            <p style={{ margin: 0, fontSize: 11.5 }}>
                              <strong>Remedy:</strong> {isHi ? padaEval.remedyHi : padaEval.remedyEn}
                            </p>
                          </div>
                        );
                      })()}
                    </div>
                  );
                })()}
              </section>

              {/* Dedicated Full-Width Home Interior & Structural Quick-Fix Audit */}
              {(() => {
                const interior = evaluateHomeInteriorVastu(interiorInput);
                return (
                  <section className="av-medini-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <h2 style={{ margin: 0 }}>
                        {isHi ? 'गृह आंतरिक वास्तु व त्वरित सुधार ऑडिट (8 मानक)' : 'Home Interior & Structural Quick-Fix Audit (8 Checks)'}
                      </h2>
                      <span
                        className="av-medini-pill"
                        style={{
                          background: interior.score >= 85 ? '#16a34a' : interior.score >= 65 ? '#2563eb' : '#dc2626',
                          color: '#fff',
                          fontWeight: 700,
                        }}
                      >
                        {interior.score}/100 · {interior.grade}
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 8, marginTop: 10 }}>
                      <select className="av-medini-input" value={interiorInput.staircase} onChange={(e) => setInteriorInput((p) => ({ ...p, staircase: e.target.value as HomeInteriorInput['staircase'] }))}>
                        <option value="clockwise_odd">Stairs: Clockwise & Odd Steps</option>
                        <option value="anticlockwise_even">Stairs: Counter-clockwise / Even</option>
                        <option value="center_ne">Stairs: In Center or NE</option>
                      </select>
                      <select className="av-medini-input" value={interiorInput.mirror} onChange={(e) => setInteriorInput((p) => ({ ...p, mirror: e.target.value as HomeInteriorInput['mirror'] }))}>
                        <option value="north_east_wall">Mirror: North / East Wall</option>
                        <option value="opposite_bed">Mirror: Facing Bed</option>
                        <option value="opposite_door">Mirror: Facing Main Door</option>
                      </select>
                      <select className="av-medini-input" value={interiorInput.kitchenStoveSink} onChange={(e) => setInteriorInput((p) => ({ ...p, kitchenStoveSink: e.target.value as HomeInteriorInput['kitchenStoveSink'] }))}>
                        <option value="separated">Kitchen: Stove & Sink Separate</option>
                        <option value="adjacent_clash">Kitchen: Stove & Sink Adjacent</option>
                      </select>
                      <select className="av-medini-input" value={interiorInput.beamOrSharedWall} onChange={(e) => setInteriorInput((p) => ({ ...p, beamOrSharedWall: e.target.value as HomeInteriorInput['beamOrSharedWall'] }))}>
                        <option value="none">Structure: No Beam / Shared Wall</option>
                        <option value="beam_over_bed_desk">Structure: Beam Over Bed/Desk</option>
                        <option value="pooja_toilet_wall">Structure: Pooja-Toilet Shared Wall</option>
                      </select>
                      <select className="av-medini-input" value={interiorInput.brahmasthan} onChange={(e) => setInteriorInput((p) => ({ ...p, brahmasthan: e.target.value as HomeInteriorInput['brahmasthan'] }))}>
                        <option value="open_light">Center (Brahmasthan): Open & Light</option>
                        <option value="heavy_clutter">Center: Heavy Furniture / Clutter</option>
                        <option value="toilet_pillar">Center: Toilet / Heavy Pillar</option>
                      </select>
                      <select className="av-medini-input" value={interiorInput.wallClock} onChange={(e) => setInteriorInput((p) => ({ ...p, wallClock: e.target.value as HomeInteriorInput['wallClock'] }))}>
                        <option value="north_east_working">Wall Clock: Working on N / E</option>
                        <option value="south_wall">Wall Clock: On South Wall</option>
                        <option value="stopped_broken">Wall Clock: Stopped / Broken</option>
                      </select>
                      <select className="av-medini-input" value={interiorInput.threshold} onChange={(e) => setInteriorInput((p) => ({ ...p, threshold: e.target.value as HomeInteriorInput['threshold'] }))}>
                        <option value="clean_lit">Threshold: Clean & Well-Lit</option>
                        <option value="shoe_rack_dustbin">Threshold: Shoe Rack / Dustbin</option>
                        <option value="creaking_damaged">Threshold: Creaking / Damaged Door</option>
                      </select>
                      <select className="av-medini-input" value={interiorInput.cashSafe} onChange={(e) => setInteriorInput((p) => ({ ...p, cashSafe: e.target.value as HomeInteriorInput['cashSafe'] }))}>
                        <option value="sw_opens_north">Cash Safe: SW Opening North</option>
                        <option value="ne_or_se">Cash Safe: In NE or SE</option>
                        <option value="under_stairs">Cash Safe: Under Stairs</option>
                      </select>
                    </div>

                    <div className="av-medini-status-grid" style={{ marginTop: 10 }}>
                      {interior.items.map((item) => (
                        <div
                          key={item.id}
                          className="av-medini-info-box"
                          style={{
                            borderLeft: `3px solid ${item.severity === 'dosha' ? '#dc2626' : item.severity === 'watch' ? '#d97706' : '#16a34a'}`,
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                            <strong>{isHi ? item.labelHi : item.labelEn}</strong>
                            <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: item.severity === 'dosha' ? '#dc2626' : item.severity === 'watch' ? '#d97706' : '#16a34a' }}>
                              {item.severity}
                            </span>
                          </div>
                          <p style={{ margin: '4px 0 3px', fontSize: 12 }}>{isHi ? item.predictionHi : item.predictionEn}</p>
                          <p className="av-medini-muted" style={{ margin: 0, fontSize: 11.5 }}>
                            <strong>{isHi ? 'उपाय:' : 'Remedy:'}</strong> {isHi ? item.remedyHi : item.remedyEn}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              })()}
            </div>
          );
        })()}

        {activeTab === 'residential' && renderGuides('residential')}
        {activeTab === 'commercial' && renderGuides('commercial')}
        {activeTab === 'daily_life' && renderGuides('daily_life')}
        {activeTab === 'gallery' && <VastuPaintingsGallery isHi={isHi} />}
        {activeTab === 'tarot' && <TarotOracleView chart={activeChart} lang={lang} />}
      </div>
    </div>
  );
};
