import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Compass,
  Download,
  Edit3,
  FileSpreadsheet,
  Globe,
  Heart,
  Home,
  LayoutDashboard,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Settings,
  Share2,
  Sparkles,
  Upload,
  User,
  Wrench,
} from 'lucide-react';
import { expandPranaDasha, expandSookshmaDasha, findActiveDashaPath } from '../../astro/dasha';
import { parseGeovisionChartXml, serializeChartToGeovisionXml } from '../../astro/geovisionXml';
import { formatDateDmy } from '../../astro/time';
import type { AyanamsaId, BirthInput, CalcSettings, ChartData, ChartStyle } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { LANGUAGE_LABELS, trPlanet, trSign, type AppLanguage } from '../../i18n/translations';
import { WORKSHEET_TABS, type WorksheetId } from '../workstation/workstationTypes';
import { ParasharaClassicalTextsModal } from '../workstation/ParasharaClassicalTextsModal';
import { NativeFullDetailsSheet } from '../workstation/NativeFullDetailsSheet';
import { triggerAppPrint } from '../../utils/printHelper';
import { shareAvAstroVibe } from '../../utils/shareApp';
import { CartoonAstroIcon } from '../icons/CartoonAstroIcons';

const AYANAMSA_LABELS: Array<{ id: AyanamsaId; label: string }> = [
  { id: 'lahiri', label: 'Lahiri (Chitra)' },
  { id: 'true_chitra', label: 'True Chitra' },
  { id: 'kp', label: 'KP New' },
  { id: 'raman', label: 'B.V. Raman' },
  { id: 'fagan_bradley', label: 'Fagan-Bradley' },
  { id: 'yukteswar', label: 'Yukteswar' },
  { id: 'tropical', label: 'Sayana (Tropical)' },
];

export interface AvDesktopWorkstationHeaderProps {
  currentView: string;
  onNavigate: (view: string, sub?: string) => void;
  chart: ChartData;
  activeInput: BirthInput;
  profiles: BirthInput[];
  onSelectProfile: (id: string) => void;
  onOpenEditor: () => void;
  onNewKundli: () => void;
  onOpenBooklet: () => void;
  onOpenSettings: () => void;
  onCheckUpdates?: () => void;
  onOpenCommandPalette?: () => void;
  onOpenExplorer?: (tab: 'graha' | 'bhava') => void;
  onOpenKpQuickBox?: () => void;
  settings: CalcSettings;
  onUpdateSettings: (next: CalcSettings) => void;
  onChangeChartStyle: (style: ChartStyle) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  activeWorksheet: WorksheetId;
  onSelectWorksheet: (ws: WorksheetId) => void;
  rectifySeconds: number;
  onStepBirthSeconds: (sec: number) => void;
  onResetRectify: () => void;
  onCommitRectify: () => void;
  onImportXmlChart: (imported: BirthInput) => void;
  onSwitchMode?: (target: 'world' | 'vastu' | 'selector') => void;
}

export const AvDesktopWorkstationHeader: React.FC<AvDesktopWorkstationHeaderProps> = ({
  currentView,
  onNavigate,
  chart,
  activeInput,
  profiles,
  onSelectProfile,
  onOpenEditor,
  onNewKundli,
  onOpenBooklet,
  onOpenSettings,
  onCheckUpdates,
  onOpenCommandPalette,
  settings,
  onUpdateSettings,
  onChangeChartStyle,
  activeWorksheet,
  onSelectWorksheet,
  rectifySeconds,
  onStepBirthSeconds,
  onResetRectify,
  onCommitRectify,
  onImportXmlChart,
}) => {
  const { lang, setLang } = useLanguage();
  const isHi = lang === 'hi';
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});
  const [classicalModalOpen, setClassicalModalOpen] = useState(false);
  const [nativeSheetOpen, setNativeSheetOpen] = useState(false);
  const [shareDone, setShareDone] = useState(false);
  const [classicalModalTab, setClassicalModalTab] = useState<
    'bphs' | 'saravali' | 'horasara' | 'gargahora' | 'yogas' | 'significations'
  >('yogas');
  const [classicalModalCat, setClassicalModalCat] = useState('All');

  const menuContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handlePointerOutside = (e: MouseEvent) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handlePointerOutside);
    return () => document.removeEventListener('mousedown', handlePointerOutside);
  }, []);

  const toggleMenu = (key: string) => {
    setOpenMenu((prev) => (prev === key ? null : key));
  };

  const handleAction = (cb: () => void) => {
    setOpenMenu(null);
    cb();
  };

  const toggleSection = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCollapsedSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const openClassicalReader = (
    tab: 'bphs' | 'saravali' | 'horasara' | 'gargahora' | 'yogas' | 'significations',
    category = 'All'
  ) => {
    setClassicalModalTab(tab);
    setClassicalModalCat(category);
    setClassicalModalOpen(true);
    setOpenMenu(null);
  };

  const activePath = useMemo(() => {
    const now = Date.now();
    const path3 = findActiveDashaPath(chart.vimshottari, now);
    if (path3.length < 3) return path3;
    const sdList = expandSookshmaDasha(path3[2]);
    const sd = sdList.find((s) => now >= s.startMs && now < s.endMs);
    if (!sd) return path3;
    const prList = expandPranaDasha(sd);
    const pr = prList.find((p) => now >= p.startMs && now < p.endMs);
    return pr ? [...path3, sd, pr] : [...path3, sd];
  }, [chart.vimshottari]);

  const moon = chart.planets.find((p) => p.id === 'Moon');

  const formatDelta = (sec: number) => {
    if (sec === 0) return '0s';
    const sign = sec > 0 ? '+' : '-';
    const abs = Math.abs(sec);
    const h = Math.floor(abs / 3600);
    const m = Math.floor((abs % 3600) / 60);
    const s = abs % 60;
    const p = [];
    if (h) p.push(`${h}h`);
    if (m) p.push(`${m}m`);
    if (s || p.length === 0) p.push(`${s}s`);
    return `${sign}${p.join(' ')}`;
  };

  const handleXmlUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseGeovisionChartXml(text);
      if (parsed) onImportXmlChart(parsed);
    } finally {
      e.target.value = '';
    }
  };

  const handleXmlExport = () => {
    const xml = serializeChartToGeovisionXml(activeInput, chart.offsetMinutesUsed);
    const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeInput.name.replace(/[^a-z0-9]+/gi, '_') || 'chart'}.xml`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderAccordionSection = (
    id: string,
    title: string,
    items: Array<{
      label: string;
      shortcut?: string;
      badge?: string;
      badgeColor?: string;
      highlight?: boolean;
      onClick: () => void;
    }>
  ) => {
    const isExpanded = !collapsedSections[id];
    return (
      <div className="av-submenu-accordion" key={id}>
        <button
          type="button"
          className="av-submenu-toggle"
          onClick={(e) => toggleSection(id, e)}
        >
          <span className="av-submenu-toggle-left">{title}</span>
          <ChevronDown size={12} className={`av-chevron ${isExpanded ? 'is-open' : ''}`} />
        </button>
        {isExpanded && (
          <div className="av-submenu-items">
            {items.map((item, idx) => (
              <button
                key={idx}
                type="button"
                className="av-submenu-subitem"
                onClick={() => handleAction(item.onClick)}
              >
                <span
                  className="av-submenu-subitem-title"
                  style={item.highlight ? { fontWeight: 700, color: 'var(--accent, #B45309)' } : undefined}
                >
                  {item.label}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {item.badge && (
                    <span
                      style={{
                        fontSize: '9.5px',
                        fontWeight: 700,
                        color: item.badgeColor || 'var(--accent, #B45309)',
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                  {item.shortcut && <kbd className="av-kbd">{item.shortcut}</kbd>}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  const isKundliActive = ['vedic-horoscope', 'calculations', 'kp-horoscope', 'kp-enterprise', 'sudarshana', 'varshaphala', 'split-studio', 'pro-enterprise', 'pro-studio', 'ashtakavarga', 'shadbala', 'jaimini', 'western-astrology', 'astro-seek-suite', 'vargas'].includes(currentView);
  const isPredActive = ['predictions', 'life-dossier', 'rashifal', 'sade-sati', 'classical-doshas', 'lal-kitab', 'gemstones', 'holistic-remedies', 'premium-predictive', 'pro-22-predictors', 'premium-pro-suite-2', 'relationship-explorer', 'event-intelligence'].includes(currentView);
  const isDashaActive = ['multi-dasha', 'dasha', 'dashas', 'dasha-matrix-81', 'dasha-transit-lab', 'life-event-timing', 'dual-transit', 'transit-wheel', 'transit-today', 'transit-calendar', 'sarvatobhadra', 'kota-ayurdaya'].includes(currentView);
  const isMatchActive = ['marriage-matching', 'synastry', 'matching-research-lab', 'kundli-comparison', 'progeny-muhurta', 'beeja-kshetra', 'baby-names'].includes(currentView);
  const isPanchangActive = ['daily-panchanga', 'festivals', 'choghadiya', 'muhurta', 'muhurta-research-centre'].includes(currentView);

  return (
    <header className="av-desktop-chrome av-unified-shell no-print" ref={menuContainerRef}>
      {/* ================================================================== */}
      {/* TIER 1: Clean Brand, Active Native Context & Global Utilities     */}
      {/* ================================================================== */}
      <div className="av-top-brandbar">
        <div className="av-top-brandbar-inner">
          {/* Brand Logo */}
          <button
            type="button"
            className="av-brand-logo-btn"
            onClick={() => onNavigate('home')}
            title={isHi ? 'होम पोर्टल' : 'AV Astro Vibe Home'}
          >
            <img src="/logo.png" alt="AV Astro Vibe" className="av-logo-md" />
            <div className="av-brand-text-col">
              <span className="av-brand-wordmark">AV ASTRO VIBE</span>
              <span className="av-brand-tagline">
                {isHi ? 'ज्योतिष · वास्तु · मेदिनी सूट' : 'Jyotish · Vastu · Medini Suite'}
              </span>
            </div>
          </button>

          {/* Active Native Pill & Quick Actions */}
          <div className="av-active-native-capsule">
            <div className="av-native-pill-select">
              <User size={13} className="av-native-pill-ico" />
              <select
                aria-label="Active Profile"
                className="av-select-clean"
                value={activeInput.id || ''}
                onChange={(e) => onSelectProfile(e.target.value)}
              >
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatDateDmy(p.date)} · {p.city})
                  </option>
                ))}
              </select>
            </div>
            <span className="av-native-lagna-chip" title={isHi ? 'लग्न व चंद्र राशि' : 'Ascendant & Moon Sign'}>
              {trSign(chart.ascendant.signIndex, lang)} · {moon ? trSign(moon.signIndex, lang) : '—'}
            </span>
            <button type="button" className="av-pill-action-btn" onClick={onNewKundli} title={isHi ? 'नई कुंडली बनाएं' : 'Create New Chart'}>
              <Plus size={13} />
              <span>{isHi ? 'नया' : 'New'}</span>
            </button>
            <button type="button" className="av-pill-action-btn" onClick={onOpenEditor} title={isHi ? 'जन्म विवरण बदलें' : 'Edit Birth Details'}>
              <Edit3 size={13} />
              <span>{isHi ? 'संपादित' : 'Edit'}</span>
            </button>
            <button type="button" className="av-pill-action-btn" onClick={() => setNativeSheetOpen(true)} title={isHi ? 'संपूर्ण डेटा शीट' : 'Full Native Data Sheet'}>
              <FileSpreadsheet size={13} />
              <span>{isHi ? 'डेटा शीट' : 'Data Sheet'}</span>
            </button>
          </div>

          {/* Search & Global Controls */}
          <div className="av-top-right-controls">
            {onOpenCommandPalette && (
              <button
                type="button"
                className="av-cmd-search-pill"
                onClick={onOpenCommandPalette}
                title={isHi ? 'खोजें (Ctrl+K)' : 'Quick Search (Ctrl+K)'}
              >
                <Search size={13} />
                <span>{isHi ? 'खोजें...' : 'Search tools & charts'}</span>
                <kbd>Ctrl+K</kbd>
              </button>
            )}

            <button
              type="button"
              className="av-utility-btn is-accent"
              onClick={onOpenBooklet}
              title={isHi ? 'प्रिंट / PDF बुकलेट' : 'Print & PDF Report'}
            >
              <CartoonAstroIcon name="printer" size={18} />
              <span>{isHi ? 'PDF' : 'PDF Report'}</span>
            </button>

            <button
              type="button"
              className="av-utility-btn"
              onClick={() => {
                void shareAvAstroVibe(lang).then((r) => {
                  if (r === 'copied') {
                    setShareDone(true);
                    window.setTimeout(() => setShareDone(false), 2400);
                  }
                });
              }}
              title={isHi ? 'AV Astro Vibe साझा करें' : 'Share AV Astro Vibe App'}
            >
              <CartoonAstroIcon name="share" size={18} />
              <span>{shareDone ? (isHi ? 'कॉपी!' : 'Copied!') : (isHi ? 'शेयर' : 'Share')}</span>
            </button>

            <select
              aria-label="Application Language"
              className="av-lang-dropdown"
              value={lang}
              onChange={(e) => setLang(e.target.value as AppLanguage)}
            >
              {Object.entries(LANGUAGE_LABELS).map(([code, label]) => (
                <option key={code} value={code}>
                  {label}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="av-utility-icon-btn"
              onClick={onOpenSettings}
              title={isHi ? 'गणना सेटिंग्स' : 'Calculation Settings'}
              aria-label="Settings"
            >
              <CartoonAstroIcon name="settings" size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* ================================================================== */}
      {/* TIER 2: Single-Line Clean Golden Domain & Mega-Menu Navigation Bar */}
      {/* ================================================================== */}
      <nav className="av-primary-nav-strip" aria-label="Primary Platform Navigation">
        <div className="av-primary-nav-inner">
          {/* 1. Home */}
          <button
            type="button"
            className={`av-nav-pill ${currentView === 'home' ? 'is-active' : ''}`}
            onClick={() => handleAction(() => onNavigate('home'))}
          >
            <CartoonAstroIcon name="home" size={18} />
            <span>{isHi ? 'होम' : 'Home'}</span>
          </button>

          {/* 2. Kundli & Charts */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-nav-pill ${isKundliActive || openMenu === 'kundli' ? 'is-active' : ''}`}
              onClick={() => toggleMenu('kundli')}
            >
              <CartoonAstroIcon name="kundli" size={18} />
              <span>{isHi ? 'कुंडली व वर्ग' : 'Kundli & Vargas'}</span>
              <ChevronDown size={12} />
            </button>
            {openMenu === 'kundli' && (
              <div className="av-menu-dropdown has-scroll" style={{ width: '310px' }}>
                {renderAccordionSection('k_core', isHi ? 'मुख्य व षोडशवर्ग कुंडली' : 'Core & Divisional Charts', [
                  { label: isHi ? 'मुफ्त जन्म कुंडली (D1–D60)' : 'Free Janam Kundli & Shodashvarga', highlight: true, onClick: () => onNavigate('vedic-horoscope') },
                  { label: isHi ? 'षोडशवर्ग मैट्रिक्स (D1–D60)' : 'Divisional Charts & D1–D60 Matrix', highlight: true, onClick: () => onNavigate('vargas', 'D9') },
                  { label: isHi ? 'उच्च सूक्ष्म एवं नाड़ी वर्ग (D64–D360)' : 'Higher Micro & Nadi Vargas (D64–D360)', highlight: true, onClick: () => onNavigate('vargas', 'higher') },
                  { label: isHi ? 'पाश्चात्य राशि चक्र (Western Tropical)' : 'Western Tropical 360° Wheel', highlight: true, onClick: () => onNavigate('western-astrology') },
                  { label: isHi ? 'वैश्विक व प्रो उपयोगिता सूट (AI · iCal · डिस्पॉज़िटर · ग्रहण · तारे)' : 'Global & Pro Utilities (AI, iCal, Dispositor, Eclipses, Stars)', highlight: true, onClick: () => onNavigate('global-pro-suite') },
                  { label: isHi ? 'संपूर्ण गणना व षड्बल डोज़ियर' : 'Calculations, Shadbala & Bhava Chalit', onClick: () => onNavigate('calculations') },
                  { label: isHi ? 'अष्टकवर्ग मैट्रिक्स (SAV 337 / BAV)' : 'Ashtakavarga Matrix (SAV 337 & BAV)', onClick: () => onNavigate('ashtakavarga') },
                  { label: isHi ? 'षड्बल व विंशोपक बल' : 'Shadbala & Vimsopaka Strength', onClick: () => onNavigate('shadbala') },
                  { label: isHi ? 'सुदर्शन चक्र (त्रि-लग्न)' : 'Sudarshan Chakra (3-Lagna Wheel)', onClick: () => onNavigate('sudarshana') },
                ])}
                {renderAccordionSection('k_pro', isHi ? 'केपी, जैमिनी व प्रो स्टूडियो' : 'KP, Jaimini & Pro Suites', [
                  { label: isHi ? 'केपी कुंडली व उप-स्वामी (Sub-Lords)' : 'KP Horoscope & Sub-Lords', onClick: () => onNavigate('kp-horoscope') },
                  { label: isHi ? 'केपी एंटरप्राइज़ 4-स्टेप सिस्टम' : 'KP Enterprise 4-Step Ruling Planets', onClick: () => onNavigate('kp-enterprise') },
                  { label: isHi ? 'जैमिनी सूत्र, चर कारक व आरूढ़' : 'Jaimini Karakas & Arudha Padas', onClick: () => onNavigate('jaimini') },
                  { label: isHi ? 'वर्षफल (ताजिक वार्षिक कुंडली)' : 'Varshaphala & 50 Tajika Sahams', onClick: () => onNavigate('varshaphala') },
                  { label: isHi ? 'प्रो एंटरप्राइज़ सूट (तिथि प्रवेश, 10k+ शोध)' : 'Pro Enterprise Suite (Tithi Pravesha, 10k Query)', highlight: true, onClick: () => onNavigate('pro-enterprise') },
                  { label: isHi ? 'प्रो ज्योतिषी स्टूडियो (All-in-One)' : 'Unified Pro Astrologer Studio', highlight: true, onClick: () => onNavigate('pro-studio') },
                ])}
              </div>
            )}
          </div>

          {/* 3. Predictions & Remedies */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-nav-pill ${isPredActive || openMenu === 'predictions' ? 'is-active' : ''}`}
              onClick={() => toggleMenu('predictions')}
            >
              <CartoonAstroIcon name="predictions" size={18} />
              <span>{isHi ? 'फलादेश व उपाय' : 'Predictions'}</span>
              <ChevronDown size={12} />
            </button>
            {openMenu === 'predictions' && (
              <div className="av-menu-dropdown has-scroll" style={{ width: '320px' }}>
                {renderAccordionSection('p_main', isHi ? 'समेकित जीवन फलादेश' : 'Comprehensive Life Forecasts', [
                  { label: isHi ? 'प्रोफेशनल ज्योतिष विश्लेषण उपकरण (16)' : 'Professional Astrology Tools (16 Modules)', highlight: true, onClick: () => onNavigate('predictions', 'deep_life') },
                  { label: isHi ? 'शास्त्रीय व 1001 योग फल' : 'Classical Yogas & Interpretations', onClick: () => onNavigate('predictions', 'parashara_interpretations') },
                  { label: isHi ? 'दैनिक व साप्ताहिक राशिफल' : 'Daily & Weekly Rashifal', onClick: () => onNavigate('rashifal') },
                  { label: isHi ? 'जीवन रिपोर्ट (डॉसियर)' : 'Life Report (Dossier)', onClick: () => onNavigate('life-dossier') },
                  { label: isHi ? 'प्रीमियम भविष्यवाणी सूट (8 VIP)' : 'Premium Predictive Suite (Career, Wealth, Life Curve)', highlight: true, onClick: () => onNavigate('premium-predictive') },
                  { label: isHi ? 'एंटरप्राइज़ 22-मॉड्यूल प्रेडिक्टर' : 'Enterprise 22-Module Predictors', onClick: () => onNavigate('pro-22-predictors') },
                ])}
                {renderAccordionSection('p_remedies', isHi ? 'साढ़े साती, दोष व उपाय' : 'Sade Sati, Doshas & Remedies', [
                  { label: isHi ? 'साढ़े साती व ढैय्या विश्लेषण' : 'Sade Sati & Saturn Dhaiya', onClick: () => onNavigate('sade-sati') },
                  { label: isHi ? 'शास्त्रीय दोष व भंग (मांगलिक, कालसर्प)' : 'Classical Doshas & Bhanga Check', onClick: () => onNavigate('classical-doshas') },
                  { label: isHi ? 'लाल किताब कुंडली व वर्षफल उपाय' : 'Lal Kitab System & Remedies', onClick: () => onNavigate('lal-kitab') },
                  { label: isHi ? 'सटीक वैदिक उपाय (3-श्रेणी / दशा-गोचर)' : 'Holistic Remedies (3-Bucket Dasha/Gochar)', highlight: true, onClick: () => onNavigate('holistic-remedies') },
                  { label: isHi ? 'रत्न व रुद्राक्ष परामर्श' : 'Gemstones & Rudraksha Guidance', onClick: () => onNavigate('gemstones') },
                ])}
              </div>
            )}
          </div>

          {/* 4. Dashas & Transits */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-nav-pill ${isDashaActive || openMenu === 'dashas' ? 'is-active' : ''}`}
              onClick={() => toggleMenu('dashas')}
            >
              <CartoonAstroIcon name="btr" size={18} />
              <span>{isHi ? 'दशा व गोचर' : 'Dashas & Transits'}</span>
              <ChevronDown size={12} />
            </button>
            {openMenu === 'dashas' && (
              <div className="av-menu-dropdown has-scroll" style={{ width: '310px' }}>
                {renderAccordionSection('d_systems', isHi ? 'दशा प्रणालियाँ' : 'Dasha Timing Systems', [
                  { label: isHi ? 'बृहत् दशा मैट्रिक्स (विंशोत्तरी, योगिनी, चर)' : 'Multi-Dasha Matrix (Vimshottari, Yogini, Chara)', highlight: true, onClick: () => onNavigate('multi-dasha') },
                  { label: isHi ? 'दशा व गोचर समन्वय लैब' : 'Dasha & Transit Convergence Lab', onClick: () => onNavigate('dasha-transit-lab') },
                  { label: isHi ? '81 महादशा-अंतर्दशा मैट्रिक्स' : '81 Mahadasha–Antardasha Matrix', onClick: () => onNavigate('dasha-matrix-81') },
                  { label: isHi ? 'सटीक घटना-काल ("कब क्या होगा?")' : 'Life Event Timing ("When will it happen?")', onClick: () => onNavigate('life-event-timing') },
                ])}
                {renderAccordionSection('d_transits', isHi ? 'लाइव गोचर व विशेष चक्र' : 'Live Gochar & Special Wheels', [
                  { label: isHi ? 'सजीव दोहरा गोचर चक्र (जन्म + गोचर)' : 'Live Animated Dual Transit Wheel', highlight: true, onClick: () => onNavigate('dual-transit') },
                  { label: isHi ? '365-दिवसीय अष्टकवर्ग गोचर कैलेंडर' : '365-Day Ashtakavarga Transit Calendar', onClick: () => onNavigate('transit-calendar') },
                  { label: isHi ? 'सर्वतोभद्र चक्र (SBC वेद विश्लेषण)' : 'Sarvatobhadra Chakra (SBC Vedha)', onClick: () => onNavigate('sarvatobhadra') },
                  { label: isHi ? 'कोटा चक्र व आयुर्दाय विश्लेषण' : 'Kota Chakra & Ayurdaya Strength', onClick: () => onNavigate('kota-ayurdaya') },
                ])}
              </div>
            )}
          </div>

          {/* 5. Matchmaking & Family */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-nav-pill ${isMatchActive || openMenu === 'matching' ? 'is-active' : ''}`}
              onClick={() => toggleMenu('matching')}
            >
              <CartoonAstroIcon name="matching" size={18} />
              <span>{isHi ? 'मिलान व परिवार' : 'Matchmaking'}</span>
              <ChevronDown size={12} />
            </button>
            {openMenu === 'matching' && (
              <div className="av-menu-dropdown has-scroll" style={{ width: '310px' }}>
                {renderAccordionSection('m_compat', isHi ? 'विवाह व कुंडली मिलान' : 'Marriage & Compatibility', [
                  { label: isHi ? '36 गुण अष्टकूट व मांगलिक मिलान' : '36-Guna Ashtakoota & Manglik Matching', highlight: true, onClick: () => onNavigate('marriage-matching', 'ashtakoota') },
                  { label: isHi ? 'दश कूट (10 Porutham) मिलान' : '10-Porutham South Indian Matching', onClick: () => onNavigate('marriage-matching', 'dashakoota') },
                  { label: isHi ? 'युगल सिनैस्ट्री व संयुक्त चक्र' : 'Couple Synastry & Composite Chart', onClick: () => onNavigate('synastry') },
                  { label: isHi ? 'द्वि-कुंडली तुलना स्टूडियो (Any 2)' : '2-Chart Side-by-Side Comparison Studio', onClick: () => onNavigate('kundli-comparison') },
                ])}
                {renderAccordionSection('m_family', isHi ? 'संतान व शिशु नामकरण' : 'Progeny & Baby Tools', [
                  { label: isHi ? 'गर्भाधान (पुत्र/कन्या) व प्रसव मुहूर्त' : 'Conception & Baby Delivery Muhurta', highlight: true, onClick: () => onNavigate('progeny-muhurta') },
                  { label: isHi ? 'शिशु नामकरण व नक्षत्र अक्षर' : 'Baby Names & Nakshatra Syllables', onClick: () => onNavigate('baby-names') },
                ])}
              </div>
            )}
          </div>

          {/* 6. Panchang & Muhurta */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-nav-pill ${isPanchangActive || openMenu === 'panchang' ? 'is-active' : ''}`}
              onClick={() => toggleMenu('panchang')}
            >
              <CartoonAstroIcon name="panchang" size={18} />
              <span>{isHi ? 'पंचांग व मुहूर्त' : 'Panchang & Muhurat'}</span>
              <ChevronDown size={12} />
            </button>
            {openMenu === 'panchang' && (
              <div className="av-menu-dropdown has-scroll" style={{ width: '310px' }}>
                {renderAccordionSection('pan_daily', isHi ? 'दैनिक पंचांग व कैलेंडर' : 'Daily Panchang & Calendars', [
                  { label: isHi ? 'आज का संपूर्ण पंचांग व होरा' : "Today's Full Panchang & Timings", highlight: true, onClick: () => onNavigate('daily-panchanga') },
                  { label: isHi ? 'त्योहार, एकादशी व व्रत कैलेंडर' : 'Festivals, Ekadashi & Vrat Calendar', onClick: () => onNavigate('festivals') },
                  { label: isHi ? 'विवाह मुहूर्त (Vivah Muhurat)' : 'Vivah Muhurat (Marriage Dates)', highlight: true, onClick: () => onNavigate('muhurta', 'vivah') },
                  { label: isHi ? 'गृह प्रवेश मुहूर्त (Griha Pravesh)' : 'Griha Pravesh Dates', onClick: () => onNavigate('muhurta', 'griha_pravesh') },
                  { label: isHi ? 'वाहन व संपत्ति क्रय मुहूर्त' : 'Vehicle & Property Purchase Dates', onClick: () => onNavigate('muhurta', 'vehicle') },
                ])}
                {renderAccordionSection('pan_drik', isHi ? 'दृक् दैनिक मुहूर्त व जैन/पक्ष' : 'Drik Daily Muhurat & Jain / Pakshi', [
                  { label: isHi ? 'अभिजित मुहूर्त व संध्या समय' : 'Abhijit Muhurat & Sandhya', onClick: () => onNavigate('muhurta', 'abhijit') },
                  { label: isHi ? 'चौघड़िया मुहूर्त (दिन व रात)' : 'Choghadiya Muhurat', onClick: () => onNavigate('muhurta', 'choghadiya') },
                  { label: isHi ? 'दो घटी व लग्न मुहूर्त सारणी' : 'Do Ghati & Lagna Muhurat', onClick: () => onNavigate('muhurta', 'do_ghati') },
                  { label: isHi ? 'शुभ होरा (24 ग्रह होरा)' : 'Shubha Horai (24 Planetary Hours)', onClick: () => onNavigate('muhurta', 'hora') },
                  { label: isHi ? 'पंचक रहित मुहूर्त (दोष-मुक्त)' : 'Panchaka Rahita Muhurat', onClick: () => onNavigate('muhurta', 'panchaka_rahita') },
                  { label: isHi ? 'जैन पच्चक्खाण (नवकारशी / चौविहार)' : 'Jain Pachchakkhan Timings', onClick: () => onNavigate('muhurta', 'jain_pachchakkhan') },
                  { label: isHi ? 'पंच पक्षी गतिविधियाँ (5-Bird)' : 'Pancha Pakshi Activities', onClick: () => onNavigate('muhurta', 'pancha_pakshi') },
                ])}
                {renderAccordionSection('pan_spheres', isHi ? '१६ संस्कार व सभी जीवन-क्षेत्र मुहूर्त' : '16 Sanskaras & All 8 Spheres', [
                  { label: isHi ? 'सभी १६ षोडश संस्कार (नामकरण, मुंडन, उपनयन)' : 'All 16 Shodasha Sanskaras (Garbhadhana–Antyeshti)', highlight: true, onClick: () => onNavigate('muhurta', 'sanskaras') },
                  { label: isHi ? 'राजनीति, चुनाव नामांकन व शपथ ग्रहण (राज्याभिषेक)' : 'Politics, Elections & Oath-Taking (Rajyabhisheka)', onClick: () => onNavigate('muhurta', 'politics') },
                  { label: isHi ? 'सिनेमा, फिल्म मुहूर्त, ऐप/वेबसाइट व मीडिया लॉन्च' : 'Cinema, Film Mahurat & App / Tech Launch', onClick: () => onNavigate('muhurta', 'media') },
                  { label: isHi ? 'व्यापार, बहीखाता व कर्ज मुक्ति (मंगलवार)' : 'Business, Bahikhata & Debt Repayment (Karz Mukti)', onClick: () => onNavigate('muhurta', 'business') },
                  { label: isHi ? 'वास्तु निर्माण (भूमि पूजन, बोरवेल, द्वार स्थापना)' : 'Vastu Construction (Bhoomi Pujan, Borewell, Doors)', onClick: () => onNavigate('muhurta', 'vastu') },
                  { label: isHi ? 'कृषि (जुताई/फसल), स्वास्थ्य व शल्य चिकित्सा' : 'Agriculture (Plowing/Harvest) & Elective Surgery', onClick: () => onNavigate('muhurta', 'agriculture') },
                ])}
              </div>
            )}
          </div>

          {/* 7. Vastu Shastra (Direct Primary Tab) */}
          <button
            type="button"
            className={`av-nav-pill is-vastu ${currentView === 'astro-vastu' ? 'is-active' : ''}`}
            onClick={() => handleAction(() => onNavigate('astro-vastu'))}
          >
            <CartoonAstroIcon name="vastu" size={18} />
            <span>{isHi ? 'वास्तु शास्त्र' : 'Vastu Shastra'}</span>
          </button>

          {/* 8. AV Medini (Direct Primary Tab) */}
          <button
            type="button"
            className={`av-nav-pill is-medini ${currentView === 'medini' ? 'is-active' : ''}`}
            onClick={() => handleAction(() => onNavigate('medini'))}
          >
            <CartoonAstroIcon name="earth_brown" size={18} />
            <span>{isHi ? 'एवी मेदिनी' : 'AV Medini'}</span>
          </button>

          {/* 9. Workstation F1-F8 */}
          <button
            type="button"
            className={`av-nav-pill is-workstation ${currentView === 'workstation' ? 'is-active' : ''}`}
            onClick={() => handleAction(() => onNavigate('workstation', activeWorksheet))}
          >
            <CartoonAstroIcon name="workstation" size={18} />
            <span>{isHi ? 'कार्यशाला' : 'Workstation'}</span>
            <span className="av-nav-badge">F1–F8</span>
          </button>

          {/* 10. More Tools & Scriptures */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-nav-pill ${openMenu === 'tools' ? 'is-active' : ''}`}
              onClick={() => toggleMenu('tools')}
            >
              <CartoonAstroIcon name="pro_rocket" size={18} />
              <span>{isHi ? 'उपकरण व ग्रंथ' : 'More Tools'}</span>
              <ChevronDown size={12} />
            </button>
            {openMenu === 'tools' && (
              <div className="av-menu-dropdown av-menu-dropdown-right has-scroll" style={{ width: '310px' }}>
                {renderAccordionSection('tools_spec', isHi ? 'विशिष्ट ज्योतिष व शोध' : 'Calculators & Specialized Systems', [
                  { label: isHi ? 'अंक ज्योतिष (Numerology & Lo Shu)' : 'Numerology & Lo Shu Grid', highlight: true, onClick: () => onNavigate('numerology') },
                  { label: isHi ? 'संवादात्मक हस्तरेखा व सामुद्रिक शास्त्र' : 'Interactive Palmistry & Samudrika', onClick: () => onNavigate('interactive-palmistry') },
                  { label: isHi ? 'ग्राफोलॉजी (हस्तलेखन व हस्ताक्षर विश्लेषण)' : 'Graphology (Handwriting & Signature)', highlight: true, onClick: () => onNavigate('graphology') },
                  { label: isHi ? 'जन्म समय संशोधन (24h BTR)' : 'Birth Time Rectification (24h BTR)', onClick: () => onNavigate('btr') },
                  { label: isHi ? 'बाज़ी, ज़ि वेई, आई चिंग व अष्टमंगल प्रश्न' : 'BaZi, Zi Wei, I Ching & Prashna', onClick: () => onNavigate('eastern-prashna') },
                  { label: isHi ? 'चिकित्सा ज्योतिष (Medical Astrology)' : 'Medical Astrology', onClick: () => onNavigate('medical-astrology') },
                  { label: isHi ? 'एस्ट्रोकार्टोग्राफी (Relocation Map)' : 'Astrocartography & Relocation Map', onClick: () => onNavigate('astrocartography') },
                  { label: isHi ? 'ह्यूमन डिज़ाइन (Human Design)' : 'Human Design Bodygraph', onClick: () => onNavigate('human-design') },
                  { label: isHi ? 'नाड़ी ज्योतिष (Nadi Astrology)' : 'Nadi Astrology', onClick: () => onNavigate('nadi') },
                  { label: isHi ? 'सामुद्रिक शास्त्र (Samudrika)' : 'Samudrika Shastra', onClick: () => onNavigate('samudrika-shastra') },
                  { label: isHi ? 'सेलिब्रिटी कुंडली मिलान (Twins)' : 'Celebrity Chart Twins', onClick: () => onNavigate('celebrity-twins') },
                  { label: isHi ? 'प्रेम / विवाह / आयुर्दाय कैलकुलेटर' : 'Fortune Calculators (Love, Marriage, Ayurdaya)', onClick: () => onNavigate('fortune-calculators') },
                  { label: isHi ? 'वास्तविक जीवन घटना डायरी' : 'Actual Life Events Diary', onClick: () => onNavigate('actual-life-diary') },
                  { label: isHi ? 'पाराशर कार्यशाला (Workstation)' : 'Parashara Kala Workstation', onClick: () => onNavigate('parashara-workstation') },
                  { label: isHi ? 'नियम परीक्षण केंद्र (Rule Testing)' : 'Rule Testing Centre', onClick: () => onNavigate('rule-testing-centre') },
                  { label: isHi ? 'काल-शोध प्रयोगशाला (Timing Lab)' : 'Timing Research Lab', onClick: () => onNavigate('timing-research-lab') },
                  { label: isHi ? 'बाज़ी (Four Pillars)' : 'BaZi Four Pillars', onClick: () => onNavigate('bazi') },
                  { label: isHi ? 'ज़ि वेई डौ शू' : 'Zi Wei Dou Shu', onClick: () => onNavigate('ziwei') },
                  { label: isHi ? 'आई चिंग (I Ching)' : 'I Ching Oracle', onClick: () => onNavigate('iching') },
                  { label: isHi ? 'फ्लाइंग स्टार फेंग शुई' : 'Flying Star Feng Shui', onClick: () => onNavigate('flying-star') },
                  { label: isHi ? 'अष्टमंगल प्रश्न' : 'Ashtamangala Prashna', onClick: () => onNavigate('ashtamangala') },
                  { label: isHi ? 'वित्तीय ज्योतिष (Financial)' : 'Financial Astrology', onClick: () => onNavigate('financial-astrology') },
                  { label: isHi ? 'क्लाइंट परामर्श व घटना डायरी' : 'Client Diary & Saved Notes', onClick: () => onNavigate('client-diary') },
                  { label: isHi ? 'गणना सटीकता ऑडिट केंद्र' : 'Calculation Accuracy Audit Center', onClick: () => onNavigate('calculation-audit') },
                ])}
                {renderAccordionSection('tools_books', isHi ? 'प्रामाणिक शास्त्रीय ग्रंथ' : 'Canonical Vedic Scriptures', [
                  { label: 'Brihat Parashara Hora Shastra', badge: '101 Ch', onClick: () => openClassicalReader('bphs') },
                  { label: '1,001 Classical Parashara Yogas', badge: '1001', badgeColor: '#10b981', onClick: () => openClassicalReader('yogas') },
                  { label: isHi ? '7-ग्रंथ शास्त्रीय नियम पुस्तकालय' : '7-Treatise Rule Testing Library', onClick: () => onNavigate('classical-library') },
                  ...(onCheckUpdates
                    ? [{ label: isHi ? 'ऐप अपडेट जांचें' : 'Check for App Updates', highlight: true, onClick: onCheckUpdates }]
                    : []),
                ])}
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* ================================================================== */}
      {/* TIER 3: Power-User Workstation Strip (ONLY on currentView === 'workstation') */}
      {/* ================================================================== */}
      {currentView === 'workstation' && (
        <div className="av-workstation-power-dock">
          <div className="av-worksheet-tabs" role="tablist" aria-label="Unified Worksheets">
            {WORKSHEET_TABS.map((ws) => {
              const isActive = activeWorksheet === ws.id;
              return (
                <button
                  key={ws.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`av-ws-tab ${isActive ? 'is-active' : ''}`}
                  onClick={() => {
                    onNavigate('workstation');
                    onSelectWorksheet(ws.id);
                  }}
                >
                  <span>{isHi ? ws.labelHi : ws.labelEn}</span>
                  <span className="av-ws-fkey">{ws.shortcut}</span>
                </button>
              );
            })}
          </div>

          <div className="av-control-strip">
            <div className="av-strip-metrics">
              <span>
                <strong>Asc:</strong> {trSign(chart.ascendant.signIndex, lang)} {chart.ascendant.shortDms}
              </span>
              <span>
                <strong>Moon:</strong> {moon ? `${trSign(moon.signIndex, lang)} · ${moon.nakshatraName}-${moon.pada}` : '-'}
              </span>
              <span className="av-dasha-path-pill">
                <Clock size={11} />
                <strong>Dasha:</strong> {activePath.map((p) => trPlanet(p.lord as string, lang)).join(' → ') || 'N/A'}
              </span>
            </div>

            <div className="av-tool-group">
              <div className="av-time-stepper">
                {[
                  { lbl: '-1h', sec: -3600 },
                  { lbl: '-10m', sec: -600 },
                  { lbl: '-1m', sec: -60 },
                  { lbl: '+1m', sec: 60 },
                  { lbl: '+10m', sec: 600 },
                  { lbl: '+1h', sec: 3600 },
                ].map((b) => (
                  <button key={b.lbl} type="button" className="av-step-btn" onClick={() => onStepBirthSeconds(b.sec)}>
                    {b.lbl}
                  </button>
                ))}
                {rectifySeconds !== 0 && (
                  <>
                    <span className="av-delta-badge">{formatDelta(rectifySeconds)}</span>
                    <button type="button" className="av-step-btn is-commit" onClick={onCommitRectify}>
                      <Check size={11} /> Save
                    </button>
                    <button type="button" className="av-step-btn" onClick={onResetRectify} title="Reset">
                      <RotateCcw size={11} />
                    </button>
                  </>
                )}
              </div>

              <select
                aria-label="Chart Style"
                className="av-select-xs"
                value={settings.chartStyle}
                onChange={(e) => onChangeChartStyle(e.target.value as ChartStyle)}
              >
                <option value="north">{isHi ? 'उत्तर (North)' : 'North Indian'}</option>
                <option value="south">{isHi ? 'दक्षिण (South)' : 'South Indian'}</option>
                <option value="east">{isHi ? 'पूर्व (East)' : 'East Indian'}</option>
              </select>

              <select
                aria-label="Ayanamsa"
                className="av-select-xs"
                value={settings.ayanamsa}
                onChange={(e) => onUpdateSettings({ ...settings, ayanamsa: e.target.value as AyanamsaId })}
              >
                {AYANAMSA_LABELS.map((a) => (
                  <option key={a.id} value={a.id}>{a.label}</option>
                ))}
              </select>

              <button
                type="button"
                className={`av-toggle-pill ${settings.nodeMode === 'true' ? 'is-on' : ''}`}
                onClick={() =>
                  onUpdateSettings({
                    ...settings,
                    nodeMode: settings.nodeMode === 'mean' ? 'true' : 'mean',
                  })
                }
              >
                {settings.nodeMode === 'true' ? 'True Nodes' : 'Mean Nodes'}
              </button>

              <input ref={fileInputRef} type="file" accept=".xml" style={{ display: 'none' }} onChange={handleXmlUpload} />
              <button type="button" className="av-tool-btn" onClick={() => fileInputRef.current?.click()} title="Import .xml Chart">
                <Upload size={11} />
              </button>
              <button type="button" className="av-tool-btn" onClick={handleXmlExport} title="Export .xml Chart">
                <Download size={11} />
              </button>
            </div>
          </div>
        </div>
      )}

      <ParasharaClassicalTextsModal
        isOpen={classicalModalOpen}
        onClose={() => setClassicalModalOpen(false)}
        initialTab={classicalModalTab}
        initialCategory={classicalModalCat}
        chart={chart}
      />

      <NativeFullDetailsSheet
        chart={chart}
        activeInput={activeInput}
        isOpen={nativeSheetOpen}
        onClose={() => setNativeSheetOpen(false)}
      />
    </header>
  );
};
