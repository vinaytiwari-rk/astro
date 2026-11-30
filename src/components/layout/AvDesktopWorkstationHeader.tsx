import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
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
  Moon,
  Palette,
  Plus,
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
import { formatDateTimeDmyAmPm } from '../../astro/time';
import type { AyanamsaId, BirthInput, CalcSettings, ChartData, ChartStyle } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { LANGUAGE_LABELS, trPlanet, trSign, type AppLanguage } from '../../i18n/translations';
import { useParasharaTheme } from '../../theme/ParasharaThemeContext';
import { WORKSHEET_TABS, type WorksheetId } from '../workstation/workstationTypes';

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
}) => {
  const { lang, setLang } = useLanguage();
  const isHi = lang === 'hi';
  const { palette, setPalette, palettes, currentPaletteMeta } = useParasharaTheme();

  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [palettePickerOpen, setPalettePickerOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Close menus on outside click
  useEffect(() => {
    const handlePointerOutside = (e: MouseEvent) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setPalettePickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerOutside);
    return () => document.removeEventListener('mousedown', handlePointerOutside);
  }, []);

  const toggleMenu = (key: string) => {
    setPalettePickerOpen(false);
    setOpenMenu((prev) => (prev === key ? null : key));
  };

  const handleAction = (cb: () => void) => {
    setOpenMenu(null);
    cb();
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
      {/* ROW 1: Authentic Parashara Title Bar & Workstation Menu Strip   */}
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
          <span className="av-brand-edition">Pro Workstation</span>
        </div>

        {/* Parashara Classical Top Menus */}
        <nav className="av-menubar" aria-label="Desktop Workstation Menu">
          {/* 1. फ़ाइल (File) */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-menu-trigger ${openMenu === 'file' ? 'is-open' : ''}`}
              onClick={() => toggleMenu('file')}
            >
              <span>{isHi ? 'फ़ाइल (File)' : 'File'}</span>
              <ChevronDown size={11} />
            </button>
            {openMenu === 'file' && (
              <div className="av-menu-dropdown">
                <div className="av-menu-header">{isHi ? 'कुंडली प्रबंधन' : 'Chart Management'}</div>
                <button type="button" className="av-menu-item" onClick={() => handleAction(onNewKundli)}>
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'नवीन जातक (New Chart)' : 'New Native Chart'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'नया जन्म विवरण दर्ज करें' : 'Create new birth profile'}</span>
                  </div>
                  <kbd className="av-kbd">Ctrl+N</kbd>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenEditor)}>
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'संपादित करें (Edit Active Chart)' : 'Edit Active Profile'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'समय, दिनांक या स्थान बदलें' : 'Modify birth time/place'}</span>
                  </div>
                  <kbd className="av-kbd">Ctrl+E</kbd>
                </button>
                <div className="av-menu-sep" />
                <div className="av-menu-header">{isHi ? 'GeoVision I/O व प्रिंट' : 'GeoVision I/O & Print'}</div>
                <button type="button" className="av-menu-item" onClick={() => handleAction(handleXmlExport)}>
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'GeoVision XML निर्यात (Export XML)' : 'Export GeoVision .XML'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'Parashara संगत XML फ़ाइल सुरक्षित करें' : 'Save full Parashara-compatible chart'}</span>
                  </div>
                  <kbd className="av-kbd">Ctrl+S</kbd>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => fileInputRef.current?.click())}>
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'GeoVision XML आयात (Import XML)' : 'Import GeoVision .XML'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'PC या PL7 से चार्ट लोड करें' : 'Open .xml chart from disk'}</span>
                  </div>
                  <kbd className="av-kbd">Ctrl+O</kbd>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenBooklet)}>
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'बृहत् कुंडली PDF प्रिंट (Full Folios)' : 'Print Brihat Kundli PDF Booklet'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'A4 रंगीन शास्त्रसम्मत पत्रिका' : 'Complete multi-page astrological folio'}</span>
                  </div>
                  <kbd className="av-kbd">Ctrl+P</kbd>
                </button>
              </div>
            )}
          </div>

          {/* 2. कुंडली (Charts) */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-menu-trigger ${openMenu === 'charts' ? 'is-open' : ''}`}
              onClick={() => toggleMenu('charts')}
            >
              <span>{isHi ? 'कुंडली (Charts)' : 'Charts'}</span>
              <ChevronDown size={11} />
            </button>
            {openMenu === 'charts' && (
              <div className="av-menu-dropdown">
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => { onNavigate('workstation'); onSelectWorksheet('main'); })}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'D1 लग्न चक्र (Lagna Rasi Chart)' : 'D1 Rasi / Ascendant Chart'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'मुख्य जन्म चक्र व ग्रह स्थिति' : 'Primary birth horoscope'}</span>
                  </div>
                  <kbd className="av-kbd">F1</kbd>
                </button>
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => { onNavigate('workstation'); onSelectWorksheet('vargas'); })}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'समस्त षोडशवर्ग चक्र (Shodashavarga D1–D60)' : 'Shodashavarga Wall (D1-D60)'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'D9 नवांश, D10 दशमांश सहित 16 वर्ग' : 'All 16 divisional charts at a glance'}</span>
                  </div>
                  <kbd className="av-kbd">F2</kbd>
                </button>
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => onNavigate('calculations'))}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'भाव चलित व कस्प चक्र (Bhava Chalit)' : 'Bhava Chalit & Cuspal Chart'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'श्रीपति / प्लेसिडस भाव मध्य व आरंभ' : 'Bhava madhya and cuspal longitudes'}</span>
                  </div>
                </button>
                <div className="av-menu-sep" />
                <div className="av-menu-header">{isHi ? 'पाराशर शास्त्रीय अन्वेषक' : 'Parashara Explorers'}</div>
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => onOpenExplorer?.('graha'))}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'ग्रह अन्वेषक (Graha Explorer)' : 'Graha Explorer (Planets)'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'ग्रह बल, बालादि अवस्था, दृष्टि व कारक' : 'Planet dignities, avasthas & drishti'}</span>
                  </div>
                  <Eye size={13} />
                </button>
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => onOpenExplorer?.('bhava'))}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'भाव अन्वेषक (Bhava Explorer)' : 'Bhava Explorer (12 Houses)'}</span>
                    <span className="av-menu-item-sub">{isHi ? '12 भावों का मध्य, भावेश स्थिति व कारक' : '12 house madhyas, lords & significations'}</span>
                  </div>
                  <Compass size={13} />
                </button>
              </div>
            )}
          </div>

          {/* 3. बल व गणना (Strengths) */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-menu-trigger ${openMenu === 'strengths' ? 'is-open' : ''}`}
              onClick={() => toggleMenu('strengths')}
            >
              <span>{isHi ? 'बल व गणना (Strengths)' : 'Strengths'}</span>
              <ChevronDown size={11} />
            </button>
            {openMenu === 'strengths' && (
              <div className="av-menu-dropdown">
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => { onNavigate('workstation'); onSelectWorksheet('strengths'); })}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'षड्बल व रूप विश्लेषण (Shadbala)' : 'Shadbala Strengths in Rupas'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'स्थान, दिग्, काल, चेष्टा, नैसर्गिक व दृक् बल' : '6-fold classical planetary strengths'}</span>
                  </div>
                  <kbd className="av-kbd">F3</kbd>
                </button>
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => onNavigate('ashtakavarga'))}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'सर्वाष्टकवर्ग व भिन्नाष्टकवर्ग (SAV 337)' : 'Sarvashtakavarga & Bhinnashtakavarga'}</span>
                    <span className="av-menu-item-sub">{isHi ? '337 शास्त्रीय बिंदु, त्रिकोण व एकाधिपत्य शोधन' : 'Ashtakavarga bindus & sodhana reductions'}</span>
                  </div>
                </button>
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => onNavigate('calculations'))}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'विंशोपक बल सारणी (Vimsopaka Bala)' : 'Vimsopaka Bala (20-Point Scale)'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'षड्वर्ग, सप्तवर्ग, दशवर्ग व षोडशवर्ग विंशोपक' : 'Divisional dignity assessment'}</span>
                  </div>
                </button>
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => onNavigate('calculations'))}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'इष्ट फल व कष्ट फल (Ishta/Kashta)' : 'Ishta & Kashta Phala'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'उच्च बल व चेष्टा बल आधारित शुभ-अशुभ अनुपात' : 'Auspicious vs challenging planetary ratio'}</span>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* 4. दशा (Dashas) */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-menu-trigger ${openMenu === 'dashas' ? 'is-open' : ''}`}
              onClick={() => toggleMenu('dashas')}
            >
              <span>{isHi ? 'दशा (Dashas)' : 'Dashas'}</span>
              <ChevronDown size={11} />
            </button>
            {openMenu === 'dashas' && (
              <div className="av-menu-dropdown">
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => { onNavigate('workstation'); onSelectWorksheet('dashas'); })}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'विंशोत्तरी 5-स्तरीय (प्राण दशा)' : '5-Level Vimshottari (Prana Dasha)'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'महा → अंतर् → प्रत्यंतर → सूक्ष्म → प्राण' : 'Complete 120-year 5-tier predictive tree'}</span>
                  </div>
                  <kbd className="av-kbd">F4</kbd>
                </button>
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => onNavigate('multi-dasha'))}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'समस्त दशा प्रणालियां (8+ Systems)' : 'All Major Dasha Systems (8+)'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'त्रिभागी 80-वर्ष, योगिनी, चर, अष्टोत्तरी, कालचक्र' : 'Tribhagi, Yogini, Chara, Ashtottari & KCD'}</span>
                  </div>
                </button>
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => onNavigate('dasha-matrix-81'))}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? '81-बिंदु दशा व सुदर्शन मैट्रिक्स' : '81 Dasha Combinations Matrix'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'प्रत्येक महादशा-अंतर्दशा का सटीक फलित' : 'MD-AD predictive synthesis matrix'}</span>
                  </div>
                </button>
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => onNavigate('sudarshana'))}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'सुदर्शन चक्र दशा (Sudarshana Dasha)' : 'Sudarshana Chakra Dasha'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'लग्न, चंद्र व सूर्य त्रिविध चक्र दशा' : 'Triple-wheel life progression'}</span>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* 5. गोचर व वर्षफल (Transits & Varshaphala) */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-menu-trigger ${openMenu === 'transits' ? 'is-open' : ''}`}
              onClick={() => toggleMenu('transits')}
            >
              <span>{isHi ? 'गोचर व वर्षफल' : 'Transits & Varsha'}</span>
              <ChevronDown size={11} />
            </button>
            {openMenu === 'transits' && (
              <div className="av-menu-dropdown">
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => { onNavigate('workstation'); onSelectWorksheet('transits'); })}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'ताजिक वर्षफल व 12 मास प्रवेश' : 'Tajika Varshaphala & 12 Monthly Charts'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'मुन्था, वर्षेश, पंचवर्षीय व 16 ताजिक योग' : 'Annual solar return & monthly ingress'}</span>
                  </div>
                  <kbd className="av-kbd">F5</kbd>
                </button>
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => onNavigate('dual-transit'))}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'द्वि-चक्र गोचर सिम्युलेटर (Double Wheel)' : 'Live Double Transit Wheel Simulator'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'जन्म कुंडली + लाइव गोचर दृष्टि किरणें' : 'Natal + live transit aspect rays'}</span>
                  </div>
                </button>
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => onNavigate('sade-sati'))}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'शनि साढ़े साती एवं ढैया टाइमलाइन' : 'Sade Sati & Dhaiya Timeline'}</span>
                    <span className="av-menu-item-sub">{isHi ? '3 चरण, कंटक, अष्टम शनि व पाद निर्णय' : '3 phases, Kantaka & Ashtama Shani'}</span>
                  </div>
                </button>
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => onNavigate('transit-calendar'))}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? '365-दिवसीय व्यक्तिगत गोचर कैलेंडर' : 'Personal 365-Day Transit Calendar'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'दैनिक शुभता स्कोर (0-100), तारा बल व हीटमैप' : 'Daily auspiciousness heatmap'}</span>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* 6. पद्धतियां (Systems) */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-menu-trigger ${openMenu === 'systems' ? 'is-open' : ''}`}
              onClick={() => toggleMenu('systems')}
            >
              <span>{isHi ? 'पद्धतियां (Systems)' : 'Systems'}</span>
              <ChevronDown size={11} />
            </button>
            {openMenu === 'systems' && (
              <div className="av-menu-dropdown">
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => { onNavigate('workstation'); onSelectWorksheet('yogas_research'); })}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'पाराशरी योग व राजयोग (Parashari Yogas)' : 'Classical Parashari Yogas'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'राजयोग, धन योग, पंचमहापुरुष व अरिष्ट योग' : 'Major classical yoga catalog'}</span>
                  </div>
                  <kbd className="av-kbd">F6</kbd>
                </button>
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => onNavigate('kp-enterprise'))}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'के.पी. नक्षत्र व कस्प सब-लॉर्ड्स (KP Stellar)' : 'KP Stellar Cuspal Sub-Lords'}</span>
                    <span className="av-menu-item-sub">{isHi ? '12 कस्प उप-स्वामी, 4-स्टेप थ्योरी व फलित' : 'KP cuspal sub-lords & 4-step theory'}</span>
                  </div>
                </button>
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => onOpenKpQuickBox?.())}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'के.पी. प्रश्न १–२४९ बॉक्स (KP 1-249 Horary)' : 'KP 1-249 Horary Quick Box'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'तात्कालिक १ से २४९ अंक गणना' : 'Instant 1-249 sub-lord lookup'}</span>
                  </div>
                  <Zap size={13} style={{ color: 'var(--pl-accent-gold, #c59b27)' }} />
                </button>
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => onNavigate('jaimini'))}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'जैमिनी ज्योतिष (Jaimini Chara Karakas)' : 'Jaimini Astrology & Karakas'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'आत्मकारक, अमात्यकारक, आरूढ़ लग्न व चर दशा' : 'Chara Karakas, Arudhas & Chara Dasha'}</span>
                  </div>
                </button>
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => onNavigate('lal-kitab'))}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'लाल किताब ३५-वर्षीय दशा व फरमान' : 'Lal Kitab 35-Yr Dasha & Farman'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'सोया ग्रह, अंधा घर, मसनूई व अचूक उपाय' : 'Lal Kitab dasha & practical remedies'}</span>
                  </div>
                </button>
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => onNavigate('nadi'))}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'भृगु-नंदी नाड़ी ज्योतिष (Nadi System)' : 'Bhrigu-Nandi Nadi Astrology'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'जीव कारक गुरु, कर्म शनि व पूर्व जन्म ऋण' : 'Jeeva & Karma karaka yogas'}</span>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* 7. मिलान व टूल (Matching & Tools) */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-menu-trigger ${openMenu === 'matching' ? 'is-open' : ''}`}
              onClick={() => toggleMenu('matching')}
            >
              <span>{isHi ? 'मिलान व टूल' : 'Matching & Tools'}</span>
              <ChevronDown size={11} />
            </button>
            {openMenu === 'matching' && (
              <div className="av-menu-dropdown">
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => { onNavigate('workstation'); onSelectWorksheet('matchmaking'); })}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'विवाह मिलान कार्यशाला (Workstation Match)' : 'Marriage Matching Workstation'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'अष्टकूट 36 गुण + दक्षिण भारतीय 10 कूट' : 'Ashtakoota & Dashakoota synthesis'}</span>
                  </div>
                  <kbd className="av-kbd">F7</kbd>
                </button>
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => onNavigate('marriage-matching', 'dosha-parihara'))}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? '१६ मांगलिक परिहार व दोष निवारण' : '16 Manglik Bhangas & Dosha Pariharas'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'नाड़ी दोष, भकूट परिहार व शास्त्रीय नियम' : 'Authentic dosha cancellation rules'}</span>
                  </div>
                </button>
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => onNavigate('marriage-matching', 'muhurta'))}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'शास्त्रसम्मत विवाह व सगाई मुहूर्त' : 'Authentic Vivah & Sagai Muhurta'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'त्रिबल शुद्धि, खरमास मुक्ति व शुद्ध तिथियां' : 'Tribala shuddhi & verified dates'}</span>
                  </div>
                </button>
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() => handleAction(() => onNavigate('fortune-calculators'))}
                >
                  <div className="av-menu-item-info">
                    <span className="av-menu-item-title">{isHi ? 'दांपत्य, अंक व भाग्य कैलकुलेटर (15 Tools)' : 'Relationship & Fortune Calculators'}</span>
                    <span className="av-menu-item-sub">{isHi ? 'प्रेम vs पारंपरिक, नामाक्षर व अंक अनुकूलता' : 'Numerology & compatibility tools'}</span>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* 8. वर्कशीट (Screens F1–F9) */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-menu-trigger ${openMenu === 'screens' ? 'is-open' : ''}`}
              onClick={() => toggleMenu('screens')}
            >
              <span>{isHi ? 'वर्कशीट (Screens)' : 'Screens'}</span>
              <ChevronDown size={11} />
            </button>
            {openMenu === 'screens' && (
              <div className="av-menu-dropdown">
                {WORKSHEET_TABS.map((ws) => (
                  <button
                    key={ws.id}
                    type="button"
                    className="av-menu-item"
                    onClick={() => handleAction(() => { onNavigate('workstation'); onSelectWorksheet(ws.id); })}
                  >
                    <div className="av-menu-item-info">
                      <span className="av-menu-item-title">{isHi ? ws.labelHi : ws.labelEn}</span>
                    </div>
                    <kbd className="av-kbd">{ws.shortcut}</kbd>
                  </button>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Right Tools: Search, Palette Switcher, Language, Theme, Settings */}
        <div className="av-right-controls">
          {/* Quick Search (Ctrl+K) */}
          <button
            type="button"
            className="av-chip-btn"
            onClick={onOpenCommandPalette}
            title={isHi ? 'खोजें (Ctrl+K)' : 'Command Search'}
          >
            <Search size={12} />
            <span>{isHi ? 'खोजें' : 'Search'}</span>
            <kbd className="av-kbd hide-on-mobile">Ctrl+K</kbd>
          </button>

          {/* Parashara Authentic Palette Switcher */}
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              className="av-chip-btn"
              onClick={() => { setOpenMenu(null); setPalettePickerOpen((prev) => !prev); }}
              title={isHi ? 'पाराशर रंग योजना (Color Palette)' : 'Color Scheme'}
            >
              <Palette size={12} style={{ color: 'var(--pl-accent-gold, #c59b27)' }} />
              <span className="hide-on-mobile">{currentPaletteMeta.nameEn.split(' ')[0]}</span>
              <ChevronDown size={10} />
            </button>

            {palettePickerOpen && (
              <div className="av-palette-dropdown">
                <div className="av-menu-header">{isHi ? 'पाराशर रंग योजनाएं' : 'Parashara Color Schemes'}</div>
                {palettes.map((p) => {
                  const isActive = palette === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className={`av-palette-option ${isActive ? 'is-active' : ''}`}
                      onClick={() => { setPalette(p.id); setPalettePickerOpen(false); }}
                    >
                      <div
                        className="av-palette-swatch"
                        style={{
                          background: p.previewBg,
                          borderColor: p.previewAccent,
                        }}
                      />
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span>{isHi ? p.nameHi : p.nameEn}</span>
                      </div>
                      {isActive && <Check size={13} style={{ marginLeft: 'auto', color: 'var(--pl-accent-gold, #c59b27)' }} />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Language Selector */}
          <select
            aria-label="Language Selector"
            className="av-select-xs"
            value={lang}
            onChange={(e) => setLang(e.target.value as AppLanguage)}
          >
            {Object.entries(LANGUAGE_LABELS).map(([code, label]) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>

          {/* Dark / Light Theme Toggle */}
          <button
            type="button"
            className="av-icon-btn"
            onClick={onToggleTheme}
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            {theme === 'light' ? <Moon size={12} /> : <Sun size={12} />}
          </button>

          {/* Settings */}
          <button
            type="button"
            className="av-icon-btn"
            onClick={onOpenSettings}
            title={isHi ? 'सेटिंग्स' : 'Settings'}
          >
            <Settings size={12} />
          </button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* ROW 2: Sub-Toolbar: Profile Selector, BTR Stepper, Chart Style  */}
      {/* ============================================================== */}
      <div className="av-toolbar">
        <div className="av-tool-group">
          {/* Active Profile Selector */}
          <User size={13} style={{ opacity: 0.7 }} />
          <select
            aria-label="Select Native Profile"
            className="av-select-profile"
            value={activeInput.id}
            onChange={(e) => onSelectProfile(e.target.value)}
          >
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({formatDateTimeDmyAmPm(p.date, p.time)} · {p.city})
              </option>
            ))}
          </select>

          <button type="button" className="av-tool-btn" onClick={onNewKundli} title="New Profile">
            <Plus size={11} />
            <span>{isHi ? 'नया' : 'New'}</span>
          </button>

          <button type="button" className="av-tool-btn" onClick={onOpenEditor} title="Edit Profile">
            <Edit3 size={11} />
            <span>{isHi ? 'संपादित' : 'Edit'}</span>
          </button>

          <button
            type="button"
            className="av-tool-btn is-accent"
            onClick={onOpenBooklet}
            title="Print Brihat Kundli PDF"
          >
            <FileText size={11} />
            <span>{isHi ? 'प्रिंट / PDF' : 'Print PDF'}</span>
          </button>
        </div>

        {/* Global Live BTR Stepper */}
        <div className="av-tool-group">
          <div className="av-time-stepper" title={isHi ? 'तात्कालिक जन्म-समय सुधार' : 'Live Birth-Time Rectification'}>
            <Clock size={12} style={{ color: 'var(--pl-accent-gold, #c59b27)' }} />
            <span className="av-stepper-label">{isHi ? 'समय सुधार:' : 'Rectify:'}</span>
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
            <strong>{activeInput.name}</strong> · {activeInput.date} · {activeInput.time} · {activeInput.city}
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
    </div>
  );
};
