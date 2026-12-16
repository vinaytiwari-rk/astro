import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  FileText,
  Globe,
  Heart,
  Home,
  Layers,
  Library,
  Moon,
  Palette,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Star,
  Sun,
  Upload,
  User,
  Zap,
} from 'lucide-react';
import { expandPranaDasha, expandSookshmaDasha, findActiveDashaPath } from '../../astro/dasha';
import { parseGeovisionChartXml, serializeChartToGeovisionXml } from '../../astro/geovisionXml';
import { formatDateDmy } from '../../astro/time';
import type { AyanamsaId, BirthInput, CalcSettings, ChartData, ChartStyle } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { LANGUAGE_LABELS, trPlanet, trSign, type AppLanguage } from '../../i18n/translations';
import { useParasharaTheme } from '../../theme/ParasharaThemeContext';
import { WORKSHEET_TABS, type WorksheetId } from '../workstation/workstationTypes';
import { ParasharaClassicalTextsModal } from '../workstation/ParasharaClassicalTextsModal';
import { NativeFullDetailsSheet } from '../workstation/NativeFullDetailsSheet';
import { triggerAppPrint } from '../../utils/printHelper';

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
  onOpenExplorer,
  onOpenKpQuickBox,
  settings,
  onUpdateSettings,
  onChangeChartStyle,
  theme,
  onToggleTheme,
  activeWorksheet,
  onSelectWorksheet,
  rectifySeconds,
  onStepBirthSeconds,
  onResetRectify,
  onCommitRectify,
  onImportXmlChart,
  onSwitchMode,
}) => {
  const { lang, setLang } = useLanguage();
  const isHi = lang === 'hi';
  const { palette, setPalette, palettes, currentPaletteMeta } = useParasharaTheme();

  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);
  const [palettePickerOpen, setPalettePickerOpen] = useState(false);
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});
  const [uiMode, setUiMode] = useState<'simple' | 'pro'>(() => {
    try {
      return localStorage.getItem('av_ui_mode') === 'simple' ? 'simple' : 'pro';
    } catch {
      return 'pro';
    }
  });
  const toggleUiMode = () => {
    const next = uiMode === 'pro' ? 'simple' : 'pro';
    setUiMode(next);
    try { localStorage.setItem('av_ui_mode', next); } catch { /* ignore */ }
  };

  const toggleSection = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCollapsedSections((prev) => ({ ...prev, [id]: !prev[id] }));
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
                  style={item.highlight ? { fontWeight: 700, color: 'var(--accent, #b45309)' } : undefined}
                >
                  {item.label}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {item.badge && (
                    <span
                      style={{
                        fontSize: '9.5px',
                        fontWeight: 700,
                        color: item.badgeColor || 'var(--pl-accent, #b45309)',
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

  // Classical references modal state
  const [classicalModalOpen, setClassicalModalOpen] = useState(false);
  const [nativeSheetOpen, setNativeSheetOpen] = useState(false);
  const [classicalModalTab, setClassicalModalTab] = useState<
    'bphs' | 'saravali' | 'horasara' | 'gargahora' | 'yogas' | 'significations'
  >('yogas');
  const [classicalModalCat, setClassicalModalCat] = useState('All');

  const menuContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Close menus on outside click
  useEffect(() => {
    const handlePointerOutside = (e: MouseEvent) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setActiveSubmenu(null);
        setPalettePickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerOutside);
    return () => document.removeEventListener('mousedown', handlePointerOutside);
  }, []);

  const toggleMenu = (key: string) => {
    setPalettePickerOpen(false);
    setActiveSubmenu(null);
    setOpenMenu((prev) => (prev === key ? null : key));
  };

  const handleAction = (cb: () => void) => {
    setOpenMenu(null);
    setActiveSubmenu(null);
    cb();
  };

  const openClassicalReader = (
    tab: 'bphs' | 'saravali' | 'horasara' | 'gargahora' | 'yogas' | 'significations',
    category = 'All'
  ) => {
    setClassicalModalTab(tab);
    setClassicalModalCat(category);
    setClassicalModalOpen(true);
    setOpenMenu(null);
    setActiveSubmenu(null);
  };

  // Active 5-tier Dasha calculation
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

  return (
    <div className="av-desktop-chrome no-print" ref={menuContainerRef}>
      {/* ============================================================== */}
      {/* ROW 1: Authentic Parashara Title Bar & 10-Item Menubar Strip    */}
      {/* ============================================================== */}
      <div className="av-title-menubar">
        {/* Brand Identity: AV ASTRO VIBE */}
        <div
          className="av-brand-strip"
          onClick={() => onNavigate('workstation', 'main')}
          style={{ cursor: 'pointer' }}
          title={isHi ? 'मुख्य कार्यशाला (F1–F9)' : 'Main Workstation'}
        >
          <img src="/logo.png" alt="AV Astro Vibe" className="av-logo-sm" />
          <span className="av-brand-name">AV ASTRO VIBE</span>
        </div>

        {/* The Exact 6 Menus (Windows, Help, File, and Edit removed per specifications) */}
        <nav className="av-menubar" aria-label="Desktop Workstation Menu">
          {/* 1. Charts */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-menu-trigger ${openMenu === 'charts' ? 'is-open' : ''}`}
              onClick={() => toggleMenu('charts')}
            >
              <BarChart3 size={13} className="text-amber-400" />
              <span>{isHi ? 'कुंडलियां (Charts)' : 'Charts'}</span>
              <ChevronDown size={11} style={{ opacity: 0.6 }} />
            </button>
            {openMenu === 'charts' && (
              <div className="av-menu-dropdown has-scroll" style={{ width: '310px' }}>
                {renderAccordionSection('charts_natal', isHi ? 'लग्न व षोडशवर्ग कुंडलियां' : 'Natal & Divisional Charts', [
                  { label: isHi ? 'लग्न कुंडली (Lagna D1)' : 'Birth Chart (Lagna D1)', shortcut: 'F1', onClick: () => { onNavigate('workstation'); onSelectWorksheet('main'); } },
                  { label: isHi ? 'सम्पूर्ण ज्योतिषीय डेटा शीट' : 'Native Astrological Data Sheet', shortcut: 'Ctrl+B', highlight: true, onClick: () => setNativeSheetOpen(true) },
                  { label: isHi ? 'षोडशवर्ग कुंडलियां (D1–D60)' : 'Shodashvarga Charts (D1 to D60)', shortcut: 'F2', onClick: () => { onNavigate('workstation'); onSelectWorksheet('vargas'); } },
                  { label: isHi ? 'सुदर्शन चक्र (त्रि-लग्न चक्र)' : 'Sudarshan Chakra', onClick: () => onNavigate('sudarshana') },
                  { label: isHi ? 'भाव चलित व कस्प चक्र' : 'Bhava Chalit & Cuspal Chart', onClick: () => onNavigate('calculations') },
                ])}

                {renderAccordionSection('charts_transits', isHi ? 'गोचर व विशिष्ट चक्र' : 'Transits & Wheels', [
                  { label: isHi ? 'सजीव गोचर चक्र (Animated Transits)' : 'Real-Time Animated Gochara', shortcut: 'F5', onClick: () => { onNavigate('workstation'); onSelectWorksheet('transits'); } },
                  { label: isHi ? 'दोहरा गोचर चक्र (जन्म + गोचर)' : 'Dual Transit Wheel (Natal + Gochar)', onClick: () => onNavigate('dual-transit') },
                  { label: isHi ? 'सर्वतोभद्र चक्र (SBC)' : 'Sarvatobhadra Chakra (SBC)', onClick: () => onNavigate('sarvatobhadra') },
                  { label: isHi ? 'कोटा चक्र व दुर्ग पथ' : 'Kota Chakra (Fortress Chart)', onClick: () => onNavigate('kota-ayurdaya') },
                ])}

                {renderAccordionSection('charts_annual', isHi ? 'वार्षिक एवं युगल चक्र' : 'Annual & Composite Charts', [
                  { label: isHi ? 'वर्षफल (ताजिक वार्षिक कुंडली)' : 'Varshaphala (Tajika Solar Return)', onClick: () => onNavigate('varshaphala') },
                  { label: isHi ? 'युगल मिलान व संयुक्त चक्र' : 'Couple Compatibility Composite', shortcut: 'F7', onClick: () => { onNavigate('workstation'); onSelectWorksheet('matchmaking'); } },
                  { label: isHi ? '4-स्क्रीन ज्योतिषी स्प्लिट स्टूडियो' : '4-Screen Astrologer Split Studio', onClick: () => onNavigate('split-studio') },
                ])}
              </div>
            )}
          </div>

          {/* 2. Calculations (Pro Mode) */}
          {uiMode === 'pro' && (
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-menu-trigger ${openMenu === 'calculations' ? 'is-open' : ''}`}
              onClick={() => toggleMenu('calculations')}
            >
              <Sparkles size={13} className="text-amber-400" />
              <span>{isHi ? 'गणनाएं (Calculations)' : 'Calculations'}</span>
              <ChevronDown size={11} style={{ opacity: 0.6 }} />
            </button>
            {openMenu === 'calculations' && (
              <div className="av-menu-dropdown has-scroll" style={{ width: '310px' }}>
                {renderAccordionSection('calc_strengths', isHi ? 'षड्बल व ग्रह-भाव बल' : 'Planetary & House Strengths', [
                  { label: isHi ? 'षड्बल व भावबल सम्पूर्ण विश्लेषण' : 'Shadbala & Bhavabala Complete', shortcut: 'F3', onClick: () => { onNavigate('workstation'); onSelectWorksheet('strengths'); } },
                  { label: isHi ? 'विंशोपक व सप्तवर्गीय बल' : 'Vimsopaka & Saptavargiya Bala', onClick: () => onNavigate('shadbala') },
                  { label: isHi ? 'सम्पूर्ण गणना (अवस्था, उपग्रह, विशेष लग्न, भाव चलित)' : 'Complete Calculations (Avasthas, Upagrahas, Chalit)', onClick: () => onNavigate('calculations') },
                ])}

                {renderAccordionSection('calc_ashtakavarga', isHi ? 'अष्टकवर्ग व केपी गणित' : 'Ashtakavarga & KP System', [
                  { label: isHi ? 'अष्टकवर्ग मैट्रिक्स (SAV 337, BAV 8 व कक्षा)' : 'Ashtakavarga Matrix (SAV 337, BAV & Kakshya)', onClick: () => onNavigate('ashtakavarga') },
                  { label: isHi ? 'केपी कुंडली व उप-स्वामी (KP Sub-Lords)' : 'KP Horoscope & Sub-Lords', onClick: () => onNavigate('kp-horoscope') },
                  { label: isHi ? 'केपी एंटरप्राइज़ 4-स्टेप प्रणाली' : 'KP Enterprise 4-Step Workstation', onClick: () => onNavigate('kp-enterprise') },
                ])}

                {renderAccordionSection('calc_special', isHi ? 'जैमिनी व ताजिक प्रणालियाँ' : 'Jaimini & Tajika Systems', [
                  { label: isHi ? 'जैमिनी चर कारक व आरूढ़ पद' : 'Jaimini Chara Karakas & Arudha Padas', onClick: () => onNavigate('jaimini') },
                  { label: isHi ? 'वर्षफल एवं 50 ताजिक सहम' : 'Varshaphala & 50 Tajika Sahams', onClick: () => onNavigate('varshaphala') },
                  { label: isHi ? 'प्रो एंटरप्राइज़ सूट (तिथि प्रवेश, विंशोपक, 10k+ शोध, RP)' : 'Pro Enterprise Suite (Tithi Pravesha, Vimshopaka, 10k Query, KP RP)', onClick: () => onNavigate('pro-enterprise') },
                ])}
              </div>
            )}
          </div>
          )}

          {/* 3. Dashas */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-menu-trigger ${openMenu === 'dashas' ? 'is-open' : ''}`}
              onClick={() => toggleMenu('dashas')}
            >
              <Clock size={13} className="text-amber-400" />
              <span>{isHi ? 'दशाएं (Dashas)' : 'Dashas'}</span>
              <ChevronDown size={11} style={{ opacity: 0.6 }} />
            </button>
            {openMenu === 'dashas' && (
              <div className="av-menu-dropdown has-scroll" style={{ width: '310px' }}>
                {renderAccordionSection('dashas_nakshatra', isHi ? 'दशा प्रणालियाँ' : 'Dasha Systems', [
                  { label: isHi ? 'विंशोत्तरी दशा (5-स्तरीय पदानुक्रम)' : 'Vimshottari Dasha 5-Tier Hierarchy', shortcut: 'F4', onClick: () => { onNavigate('workstation'); onSelectWorksheet('dashas'); } },
                  { label: isHi ? 'बृहत् दशा मैट्रिक्स (योगिनी, अष्टोत्तरी, चर, कालचक्र)' : 'Multi-Dasha Matrix (Yogini, Ashtottari, Chara, Kalachakra)', onClick: () => onNavigate('dashas') },
                  { label: isHi ? '81 महादशा-अंतर्दशा संयोजन' : '81 Condensed Dasha Matrix', onClick: () => onNavigate('dasha-matrix-81') },
                  { label: isHi ? '8 सशर्त पाराशरी दशाएं व जैमिनी मूल दशा' : '8 Conditional Dashas & Jaimini Moola/Sudasa', onClick: () => onNavigate('pro-enterprise') },
                ])}

                {renderAccordionSection('dashas_rashi', isHi ? 'काल-निर्णय, दशा-गोचर व संक्रांति' : 'Timing & Transit Cycles', [
                  { label: isHi ? 'उन्नत दशा एवं गोचर विश्लेषण' : 'Advanced Dasha & Transit Analysis', highlight: true, onClick: () => onNavigate('dasha-transit-lab') },
                  { label: isHi ? 'सटीक घटना-काल ("कब क्या होगा?")' : 'Life Event Timing ("When will it happen?")', onClick: () => onNavigate('life-event-timing') },
                  { label: isHi ? 'साढ़े साती व ढैय्या गहन विश्लेषण' : 'Sade Sati & Dhaiya Deep Analysis', onClick: () => onNavigate('sade-sati') },
                  { label: isHi ? 'मुद्दा दशा (वार्षिक वर्षफल)' : 'Mudda Dasha (Annual Varshaphala)', onClick: () => onNavigate('varshaphala') },
                ])}
              </div>
            )}
          </div>

          {/* 4. Predictions & Oracle */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-menu-trigger ${openMenu === 'predictions' ? 'is-open' : ''}`}
              onClick={() => toggleMenu('predictions')}
            >
              <Sparkles size={13} className="text-amber-400" />
              <span>{isHi ? 'फलादेश व ओरेकल (Predictions)' : 'Predictions & Oracle'}</span>
              <ChevronDown size={11} style={{ opacity: 0.6 }} />
            </button>
            {openMenu === 'predictions' && (
              <div className="av-menu-dropdown has-scroll" style={{ width: '320px' }}>
                {renderAccordionSection('pred_oracle', isHi ? 'समेकित फलादेश व शोध' : 'Integrated Prediction & Research', [
                  { label: isHi ? 'समेकित जन्म कुंडली ओरेकल (23 क्षेत्र)' : 'Natal Chart Integrated Oracle (23 Domains)', shortcut: 'F9', highlight: true, onClick: () => { onNavigate('workstation'); onSelectWorksheet('oracle'); } },
                  { label: isHi ? 'एकीकृत प्रो ज्योतिषी स्टूडियो (सभी 4 सूट)' : 'Unified Pro Astrologer Studio (All 4 Suites)', highlight: true, onClick: () => onNavigate('pro-studio') },
                  { label: isHi ? 'प्रीमियम भविष्यवाणी सूट (8 VIP मॉड्यूल)' : 'Premium Predictive Suite (8 VIP Modules)', highlight: true, onClick: () => onNavigate('premium-predictive') },
                  { label: isHi ? 'एंटरप्राइज़ 22-मॉड्यूल भविष्यवाणी केंद्र' : 'Enterprise 22-Module Predictors', highlight: true, onClick: () => onNavigate('pro-22-predictors') },
                  { label: isHi ? 'प्रीमियम प्रो सूट (भृगु, प्रस्तर, पाश्चात्य, आयुर्वेद, .JHD)' : 'Premium Pro Suite (Bhrigu, Ephemeris, Western, .JHD/PDF)', highlight: true, onClick: () => onNavigate('premium-pro-suite-2') },
                  { label: isHi ? 'ग्रह संबंध व क्रॉस-वर्ग अन्वेषक' : 'Planetary Relationship & Cross-Varga Explorer', onClick: () => onNavigate('relationship-explorer') },
                  { label: isHi ? 'संयुक्त जीवन घटना फलादेश (कारण सहित)' : 'Combined Life Event Forecast (+ Why)', onClick: () => onNavigate('event-intelligence') },
                  { label: isHi ? 'जीवन घटना बनाम दशा-गोचर विश्लेषण' : 'Life Events & Historical Timing Review', onClick: () => onNavigate('timing-research-lab') },
                  { label: isHi ? 'शास्त्रीय व 1001 योग फलादेश' : 'Classical Yogas & Interpretations', onClick: () => onNavigate('predictions', 'parashara_interpretations') },
                  { label: isHi ? '360° जीवन मैट्रिक्स डॉसियर (16 आयाम)' : '360° Life Matrix Snapshot Dossier (16 Pillars)', onClick: () => onNavigate('predictions', 'deep_life') },
                ])}

                {renderAccordionSection('pred_bhava', isHi ? 'भाव, राशि व ग्रह फल' : 'Bhava, Rashi & Graha Analysis', [
                  { label: isHi ? '12 भावों में 9 ग्रहों का फल' : '12 Planets in Houses Analysis', onClick: () => onNavigate('predictions', 'twelve_planets') },
                  { label: isHi ? '12 राशियों में ग्रहों का फल' : '12 Planets in Signs Analysis', onClick: () => onNavigate('predictions', 'planetInSign') },
                  { label: isHi ? '144 भावेश संयोजन फल (Bhavesha)' : '144 Bhava Lord Combinations (Bhavesha)', onClick: () => onNavigate('predictions', 'bhavesha144') },
                  { label: isHi ? '27 नक्षत्र व पाद फलादेश' : '27 Nakshatras & Pada Phala', onClick: () => onNavigate('predictions', 'planetInNakshatra') },
                  { label: isHi ? 'द्वादश भाववार फलादेश' : '12 Houses (Bhava-wise) Prediction', onClick: () => onNavigate('predictions', 'houseWise') },
                  { label: isHi ? 'दशा एवं गोचर फलादेश' : 'Dasha & Transit Predictions', onClick: () => onNavigate('predictions', 'dashaWise') },
                ])}

                {renderAccordionSection('pred_yogas', isHi ? 'दोष, लाल किताब व उपाय' : 'Doshas, Lal Kitab & Remedies', [
                  { label: isHi ? 'शास्त्रीय दोष व भंग (मांगलिक, कालसर्प, पितृ)' : 'Classical Doshas & Bhanga (Manglik, Kalsarpa)', onClick: () => onNavigate('classical-doshas') },
                  { label: isHi ? 'लाल किताब एवं वर्षफल उपाय' : 'Lal Kitab System & Remedies', onClick: () => onNavigate('lal-kitab') },
                  { label: isHi ? 'वैदिक रत्न व रुद्राक्ष परामर्श' : 'Astrological Remedies & Gemstones', onClick: () => onNavigate('gemstones') },
                  { label: isHi ? 'वैदिक समग्र उपचार व मंत्र' : 'Holistic Remedies & Vedic Mantras', onClick: () => onNavigate('holistic-remedies') },
                ])}
              </div>
            )}
          </div>

          {/* 5. Muhurta & Tools */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-menu-trigger ${openMenu === 'muhurta' ? 'is-open' : ''}`}
              onClick={() => toggleMenu('muhurta')}
            >
              <Calendar size={13} className="text-amber-400" />
              <span>{isHi ? 'मुहूर्त व टूल्स (Muhurta & Tools)' : 'Muhurta & Tools'}</span>
              <ChevronDown size={11} style={{ opacity: 0.6 }} />
            </button>
            {openMenu === 'muhurta' && (
              <div className="av-menu-dropdown has-scroll" style={{ width: '310px' }}>
                {renderAccordionSection('tool_panchang', isHi ? 'पंचांग व शुभ मुहूर्त' : 'Panchang & Muhurta', [
                  { label: isHi ? 'उन्नत पंचांग व मुहूर्त केंद्र' : 'Advanced Panchang & Muhurta Centre', highlight: true, onClick: () => onNavigate('muhurta-research-centre') },
                  { label: isHi ? 'चौघड़िया मुहूर्त (दिन व रात)' : 'Choghadiya Timings (Day & Night)', onClick: () => onNavigate('choghadiya') },
                  { label: isHi ? 'होरा समय (24 ग्रह होरा चक्र)' : 'Hora Timings (24 Planetary Hours)', onClick: () => onNavigate('daily-panchanga') },
                  { label: isHi ? 'शुभ मुहूर्त व तिथि चयन' : 'Shubh Muhurta & Tithi Finder', onClick: () => onNavigate('muhurta') },
                  { label: isHi ? 'गर्भाधान (पुत्र/कन्या) व प्रसव मुहूर्त' : 'Conception & Baby Delivery Muhurta', highlight: true, onClick: () => onNavigate('progeny-muhurta') },
                ])}

                {renderAccordionSection('tool_compat', isHi ? 'कुंडली मिलान व संबंध तुलना' : 'Compatibility & Chart Comparison', [
                  { label: isHi ? 'गहन कुंडली मिलान व दशा सामंजस्य' : 'Deep Kundali Matching & Dasha Sync', highlight: true, onClick: () => onNavigate('matching-research-lab') },
                  { label: isHi ? 'द्वि-कुंडली तुलना स्टूडियो (2 चार्ट)' : 'Kundli Comparison Studio (Any 2 Charts)', onClick: () => onNavigate('kundli-comparison') },
                  { label: isHi ? 'अष्टकूट गुण मिलान (36 गुण)' : '36-Guna Milan (Ashtakoota Matching)', onClick: () => onNavigate('marriage-matching', 'ashtakoota') },
                  { label: isHi ? 'दश कूट मिलान (10 Poruthams)' : '10-Porutham South Indian Matching', onClick: () => onNavigate('marriage-matching', 'dashakoota') },
                  { label: isHi ? 'युगल गोचर व संयुक्त कुंडली' : 'Partner Transits & Composite Chart', onClick: () => onNavigate('synastry') },
                ])}

                {renderAccordionSection('tool_verify', isHi ? 'गणना सत्यापन, बैकअप व उपकरण' : 'Calculation Verification & Tools', [
                  { label: isHi ? 'खगोलीय व गणितीय गणना सत्यापन केंद्र' : 'Astro Calculation Audit Center', highlight: true, onClick: () => onNavigate('calculation-audit') },
                  { label: isHi ? 'दैनिक व साप्ताहिक लाइव राशिफल फ़ीड' : 'Live Daily & Weekly Horoscope Feed', onClick: () => onNavigate('rashifal') },
                  { label: isHi ? 'शिशु नामकरण व नामाक्षर' : 'Newborn Baby Names & Nakshatra', onClick: () => onNavigate('baby-names') },
                  { label: isHi ? 'जन्म समय संशोधन (BTR)' : 'Birth Time Rectification (BTR)', onClick: () => onNavigate('btr') },
                  { label: isHi ? 'परामर्श डायरी व क्लाइंट नोट्स' : 'Client Consultation Diary', onClick: () => onNavigate('client-diary') },
                ])}
              </div>
            )}
          </div>

          {/* 6. Classical References (Pro Mode) */}
          {uiMode === 'pro' && (
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-menu-trigger ${openMenu === 'classical' ? 'is-open' : ''}`}
              onClick={() => toggleMenu('classical')}
            >
              <BookOpen size={13} className="text-amber-400" />
              <span>{isHi ? 'शास्त्रीय ग्रंथ (Classical References)' : 'Classical References'}</span>
              <ChevronDown size={11} style={{ opacity: 0.6 }} />
            </button>
            {openMenu === 'classical' && (
              <div className="av-menu-dropdown has-scroll" style={{ width: '310px' }}>
                {renderAccordionSection('class_texts', isHi ? 'प्रामाणिक ज्योतिष ग्रंथ' : 'Canonical Scriptures', [
                  { label: 'Brihat Parashara Hora Shastra', badge: '101 Ch', badgeColor: '#d97706', onClick: () => openClassicalReader('bphs') },
                  { label: 'Saravali by Kalyana Varma', badge: '56 Ch', badgeColor: '#d97706', onClick: () => openClassicalReader('saravali') },
                  { label: 'Hora Sara by Prithuyasas', badge: '32 Ch', badgeColor: '#d97706', onClick: () => openClassicalReader('horasara') },
                  { label: 'Garga Hora by Sage Gargacharya', badge: '6 Ch', badgeColor: '#d97706', onClick: () => openClassicalReader('gargahora') },
                ])}

                {renderAccordionSection('class_yogas', isHi ? 'योग कोश व शास्त्रीय नियम' : 'Yogas & Classical Rules', [
                  { label: isHi ? '7-ग्रंथ शास्त्रीय नियम पुस्तकालय' : '7-Treatise Classical Rule Library', highlight: true, onClick: () => onNavigate('classical-library') },
                  { label: isHi ? 'नियम सत्यापन व योग तुलना' : 'Rule Testing & Yoga Verification', onClick: () => onNavigate('rule-testing-centre') },
                  { label: '1,001 Classical Parashara Yogas', badge: '1001 Yogas', badgeColor: '#10b981', onClick: () => openClassicalReader('yogas') },
                  { label: isHi ? 'ग्रह कारकत्व व नैसर्गिक गुण' : 'Planetary Significations (Graha Karakas)', onClick: () => openClassicalReader('significations', 'Graha') },
                  { label: isHi ? 'द्वादश भाव कारकत्व' : 'House Significations (Bhava Karakas)', onClick: () => openClassicalReader('significations', 'Bhava') },
                  { label: isHi ? 'लग्न फल व स्वरूप' : 'Ascendant Effects (Lagna Karakatva)', onClick: () => openClassicalReader('significations', 'Lagna') },
                ])}
              </div>
            )}
          </div>
          )}

          {/* 7. Options & Print */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-menu-trigger ${openMenu === 'options' ? 'is-open' : ''}`}
              onClick={() => toggleMenu('options')}
            >
              <Printer size={13} className="text-amber-400" />
              <span>{isHi ? 'विकल्प व प्रिंट (Options & Print)' : 'Options & Print'}</span>
              <ChevronDown size={11} style={{ opacity: 0.6 }} />
            </button>
            {openMenu === 'options' && (
              <div className="av-menu-dropdown has-scroll" style={{ width: '310px' }}>
                {renderAccordionSection('opt_display', isHi ? 'दृश्य व गणना विकल्प' : 'Display & Calculations', [
                  { label: isHi ? 'कुंडली शैली: उत्तर भारतीय' : 'Chart Style: North Indian', onClick: () => onChangeChartStyle('north') },
                  { label: isHi ? 'कुंडली शैली: दक्षिण भारतीय' : 'Chart Style: South Indian', onClick: () => onChangeChartStyle('south') },
                  { label: isHi ? 'कुंडली शैली: पूर्व भारतीय' : 'Chart Style: East Indian', onClick: () => onChangeChartStyle('east') },
                  { label: isHi ? 'वैदिक रंग पैलेट चयनकर्ता' : 'Authentic Vedic Color Palette', onClick: () => setPalettePickerOpen(true) },
                  { label: isHi ? 'अयनांश व गणना सेटिंग्स' : 'Calculation & Ayanamsha Settings', onClick: onOpenSettings },
                ])}

                {renderAccordionSection('opt_print', isHi ? 'प्रिंटिंग व PDF रिपोर्ट' : 'Printing & PDF Export', [
                  { label: isHi ? 'स्क्रीन प्रिंट करें (Print Screen)' : 'Print Screen (Quick Print)', shortcut: 'Ctrl+P', onClick: () => triggerAppPrint(`${activeInput.name || 'AV Astro Vibe'} - Screen Print`) },
                  { label: isHi ? 'बृहत् जन्म पत्रिका PDF बुकलेट' : 'Complete Janam Patrika PDF Booklet', highlight: true, onClick: onOpenBooklet },
                ])}

                {renderAccordionSection('opt_quick', isHi ? 'त्वरित उपकरण व अपडेट' : 'Quick Tools & Updates', [
                  { label: isHi ? 'स्थान व अक्षांश बदलें' : 'Change Location / City', onClick: onOpenEditor },
                  { label: isHi ? 'समय सुधार स्टेपर टूल (+/-)' : 'Time Stepper Tool (+/-)', onClick: () => onStepBirthSeconds(60) },
                  ...(onCheckUpdates
                    ? [{ label: isHi ? 'ऐप अपडेट जांचें (Check Update)' : 'Check for App Updates', highlight: true, onClick: onCheckUpdates }]
                    : []),
                  ...(onSwitchMode
                    ? [
                        { label: isHi ? 'विश्व ज्योतिष (AV Medini) पर जाएं' : 'SWITCH TO WORLD ASTROLOGY (AV Medini)', highlight: true, onClick: () => onSwitchMode('world') },
                        { label: isHi ? 'एस्ट्रो वास्तु शास्त्र (Astro Vastu) खोलें' : 'OPEN ASTRO VASTU SHASTRA', highlight: true, onClick: () => onNavigate('astro-vastu') },
                        { label: isHi ? 'मोड चयन स्क्रीन खोलें' : 'Open Astrology Selection Screen', onClick: () => onSwitchMode('selector') },
                      ]
                    : []),
                  { label: isHi ? 'समय सुधार रीसेट करें' : 'Reset Rectification Offset', onClick: onResetRectify },
                ])}
              </div>
            )}
          </div>
        </nav>

        {/* Global Toolbar & Utility Icons */}
        <div className="av-toolbar-quick" style={{ flexShrink: 0 }}>
          {/* Permanent Mode Switch to World Astrology */}
          {onSwitchMode && (
            <button
              type="button"
              className="av-mode-switch-btn is-to-world"
              onClick={() => onSwitchMode('world')}
              title={isHi ? 'विश्व ज्योतिष (AV Medini) में स्विच करें' : 'Switch to World Astrology – AV Medini'}
            >
              <Globe size={12} />
              <span>SWITCH TO WORLD ASTROLOGY</span>
            </button>
          )}

          {/* Quick Search */}
          {onOpenCommandPalette && (
            <button
              type="button"
              className="av-quick-search-btn"
              onClick={onOpenCommandPalette}
              title={isHi ? 'त्वरित खोज (Ctrl+K)' : 'Quick Search (Ctrl+K)'}
            >
              <Search size={12} />
              <span>{isHi ? 'खोजें (Ctrl+K)' : 'Search (Ctrl+K)'}</span>
            </button>
          )}

          {/* Home View */}
          <button
            type="button"
            className="av-portal-btn"
            onClick={() => onNavigate('home')}
            title={isHi ? 'होम पेज पर लौटें' : 'Home'}
          >
            <Home size={12} />
            <span>{isHi ? 'होम' : 'Home'}</span>
          </button>

          {/* Simple vs Pro Workspace Mode Toggle */}
          <button
            type="button"
            className={`av-mode-pill ${uiMode === 'simple' ? 'is-simple' : ''}`}
            onClick={toggleUiMode}
            title={isHi ? 'सरल या प्रो मोड बदलें' : 'Switch Simple vs Pro Workspace Mode'}
          >
            {uiMode === 'simple' ? (isHi ? 'सरल मोड' : 'Simple') : (isHi ? 'प्रो स्टूडियो' : 'Pro')}
          </button>

          {/* Palette Picker Pill */}
          <div className="av-palette-picker-wrap">
            <button
              type="button"
              className={`av-palette-pill ${palettePickerOpen ? 'is-active' : ''}`}
              onClick={() => setPalettePickerOpen((p) => !p)}
              title={isHi ? 'रंग शैली (Color Coding)' : 'Authentic Vedic Palette'}
            >
              <span
                className="av-palette-dot"
                style={{
                  background: currentPaletteMeta.previewBg,
                  borderColor: currentPaletteMeta.previewAccent,
                }}
              />
              <span className="av-palette-lbl">{isHi ? currentPaletteMeta.nameHi : currentPaletteMeta.nameEn}</span>
              <Palette size={11} className="av-palette-icon" />
            </button>

            {palettePickerOpen && (
              <div className="av-palette-dropdown">
                <div className="av-palette-dropdown-title">
                  {isHi ? 'वैदिक शास्त्रीय रंग शैलियां' : 'Authentic Vedic Palettes'}
                </div>
                <div className="av-palette-options">
                  {palettes.map((p) => {
                    const isCur = p.id === palette;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`av-palette-opt ${isCur ? 'is-selected' : ''}`}
                        onClick={() => {
                          setPalette(p.id);
                          setPalettePickerOpen(false);
                        }}
                      >
                        <span
                          className="av-palette-opt-swatch"
                          style={{
                            background: p.previewBg,
                            borderColor: p.previewAccent,
                          }}
                        />
                        <div className="av-palette-opt-text">
                          <span className="av-palette-opt-name">{isHi ? p.nameHi : p.nameEn}</span>
                          <span className="av-palette-opt-desc">{p.id}</span>
                        </div>
                        {isCur && <Check size={13} className="av-palette-opt-check" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Language Selector */}
          <div className="av-lang-select-wrap">
            <Globe size={11} className="av-lang-globe" />
            <select
              aria-label="Application Language"
              className="av-select-xs av-lang-select"
              value={lang}
              onChange={(e) => setLang(e.target.value as AppLanguage)}
            >
              {Object.entries(LANGUAGE_LABELS).map(([code, label]) => (
                <option key={code} value={code}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            className="av-icon-btn"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />}
          </button>

          {/* Settings */}
          <button
            type="button"
            className="av-icon-btn"
            onClick={onOpenSettings}
            title={isHi ? 'सेटिंग्स' : 'Settings'}
          >
            <Settings size={13} />
          </button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* ROW 2: Control Strip (Native, Time Stepper, Style, Ayanamsa)    */}
      {/* ============================================================== */}
      <div className="av-control-strip">
        <div className="av-strip-native-group">
          {/* Profile Switcher */}
          <div className="av-profile-select-wrap">
            <User size={13} className="av-profile-icon" />
            <select
              aria-label="Active Profile"
              className="av-select-sm"
              value={activeInput.id || ''}
              onChange={(e) => onSelectProfile(e.target.value)}
            >
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({formatDateDmy(p.date)}, {p.time} · {p.city})
                </option>
              ))}
            </select>
          </div>

          {/* Quick Actions */}
          <button
            type="button"
            className="av-btn-compact"
            onClick={onNewKundli}
            title={isHi ? 'नई कुंडली' : 'New Chart (Ctrl+N)'}
          >
            <Plus size={12} />
            <span>{isHi ? 'नया' : 'New'}</span>
          </button>
          <button
            type="button"
            className="av-btn-compact"
            onClick={onOpenEditor}
            title={isHi ? 'जन्म विवरण संपादित करें' : 'Edit Birth Data'}
          >
            <Edit3 size={12} />
            <span>{isHi ? 'संपादित' : 'Edit'}</span>
          </button>
          <button
            type="button"
            className="av-btn-compact"
            onClick={() => setNativeSheetOpen(true)}
            title={isHi ? 'सम्पूर्ण ज्योतिषीय डेटा शीट' : 'Native Full Astrological Data Sheet'}
          >
            <FileSpreadsheet size={12} />
            <span>{isHi ? 'डेटा शीट' : 'Data Sheet'}</span>
          </button>
          <button
            type="button"
            className="av-btn-compact is-primary"
            onClick={onOpenBooklet}
            title={isHi ? 'बृहत् कुंडली PDF बुकलेट' : 'Print PDF Booklet'}
          >
            <FileText size={12} />
            <span>{isHi ? 'प्रिंट / PDF' : 'Print / PDF'}</span>
          </button>

          {/* Time Stepper Tool (BTR F9) */}
          <div className="av-stepper-wrap">
            <span className="av-stepper-label">
              <Clock size={11} />
              <span>{isHi ? 'समय सुधार:' : 'Time tool:'}</span>
            </span>
            {[
              { lbl: '-1h', sec: -3600 },
              { lbl: '-10m', sec: -600 },
              { lbl: '-1m', sec: -60 },
              { lbl: '-10s', sec: -10 },
              { lbl: '+10s', sec: 10 },
              { lbl: '+1m', sec: 60 },
              { lbl: '+10m', sec: 600 },
              { lbl: '+1h', sec: 3600 },
            ].map((b) => (
              <button
                key={b.lbl}
                type="button"
                className="av-step-btn"
                onClick={() => onStepBirthSeconds(b.sec)}
              >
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
        </div>

        {/* Chart Style, Ayanamsa, Nodes, XML I/O */}
        <div className="av-tool-group">
          {/* Chart Style */}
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

          {/* Ayanamsa */}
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

          {/* Mean / True Nodes */}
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

          {/* XML I/O */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".xml"
            style={{ display: 'none' }}
            onChange={handleXmlUpload}
          />
          <button
            type="button"
            className="av-tool-btn"
            onClick={() => fileInputRef.current?.click()}
            title="Import GeoVision .xml Chart"
          >
            <Upload size={11} />
          </button>
          <button
            type="button"
            className="av-tool-btn"
            onClick={handleXmlExport}
            title="Export Active Chart to .xml"
          >
            <Download size={11} />
          </button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* ROW 3: Unified Interactive Worksheets Tabs (F1–F9)              */}
      {/* ============================================================== */}
      <div className="av-worksheet-tabs" role="tablist" aria-label="Unified Worksheets">
        {WORKSHEET_TABS.map((ws) => {
          const isActive = currentView === 'workstation' && activeWorksheet === ws.id;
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

      {/* ============================================================== */}
      {/* ROW 4: Global Live Metrics Bar                                  */}
      {/* ============================================================== */}
      <div className="av-strip-row" style={{ padding: '3px 10px', fontSize: '11px', background: 'var(--bg-subtle)' }}>
        <div className="av-strip-metrics">
          <span>
            <strong>{activeInput.name}</strong> · {formatDateDmy(activeInput.date)} · {activeInput.time} · {activeInput.city}
          </span>
          <span>
            <strong>Asc:</strong> {trSign(chart.ascendant.signIndex, lang)} {chart.ascendant.shortDms}
          </span>
          <span>
            <strong>Moon:</strong> {moon ? `${trSign(moon.signIndex, lang)} · ${moon.nakshatraName}-${moon.pada}` : '-'}
          </span>
          <span>
            <strong>Ayanamsa:</strong> {chart.ayanamsaDms || '23°42\'52"'}
          </span>
          <span className="av-dasha-path-pill">
            <Clock size={11} />
            <strong>Dasha:</strong>{' '}
            {activePath.map((p) => trPlanet(p.lord as string, lang)).join(' → ') || 'N/A'}
          </span>
        </div>
      </div>

      {/* Parashara Classical References & 1001 Yogas Library Modal */}
      <ParasharaClassicalTextsModal
        isOpen={classicalModalOpen}
        onClose={() => setClassicalModalOpen(false)}
        initialTab={classicalModalTab}
        initialCategory={classicalModalCat}
        chart={chart}
      />

      {/* Native's Complete Astrological Data Sheet Modal */}
      <NativeFullDetailsSheet
        chart={chart}
        activeInput={activeInput}
        isOpen={nativeSheetOpen}
        onClose={() => setNativeSheetOpen(false)}
      />
    </div>
  );
};
