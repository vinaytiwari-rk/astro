import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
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
import type { AyanamsaId, BirthInput, CalcSettings, ChartData, ChartStyle } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { LANGUAGE_LABELS, trPlanet, trSign, type AppLanguage } from '../../i18n/translations';
import { useParasharaTheme } from '../../theme/ParasharaThemeContext';
import { WORKSHEET_TABS, type WorksheetId } from '../workstation/workstationTypes';
import { ParasharaClassicalTextsModal } from '../workstation/ParasharaClassicalTextsModal';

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
  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);
  const [palettePickerOpen, setPalettePickerOpen] = useState(false);

  // Classical references modal state
  const [classicalModalOpen, setClassicalModalOpen] = useState(false);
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
          <span className="av-brand-edition">Pro Workstation</span>
        </div>

        {/* The Exact 8 Menus (Windows and Help removed) */}
        <nav className="av-menubar" aria-label="Desktop Workstation Menu">
          {/* 1. File */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-menu-trigger ${openMenu === 'file' ? 'is-open' : ''}`}
              onClick={() => toggleMenu('file')}
            >
              <span><u>F</u>ile</span>
            </button>
            {openMenu === 'file' && (
              <div className="av-menu-dropdown">
                <button type="button" className="av-menu-item" onClick={() => handleAction(onNewKundli)}>
                  <span className="av-menu-item-title">New</span>
                  <kbd className="av-kbd">Ctrl+N</kbd>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenEditor)}>
                  <span className="av-menu-item-title">Open...</span>
                  <kbd className="av-kbd">Ctrl+O</kbd>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('history'))}>
                  <span className="av-menu-item-title">File Manager...</span>
                  <kbd className="av-kbd">Ctrl+M</kbd>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(handleXmlExport)}>
                  <span className="av-menu-item-title">Save</span>
                  <kbd className="av-kbd">Ctrl+S</kbd>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(handleXmlExport)}>
                  <span className="av-menu-item-title">Save As...</span>
                </button>

                {/* Submenu: Save To */}
                <div
                  className={`av-menu-item-with-submenu ${activeSubmenu === 'save_to' ? 'is-active' : ''}`}
                  onMouseEnter={() => setActiveSubmenu('save_to')}
                >
                  <button type="button" className="av-menu-item">
                    <span className="av-menu-item-title">Save To</span>
                    <span className="av-menu-arrow">▶</span>
                  </button>
                  <div className="av-submenu-dropdown">
                    <button type="button" className="av-menu-item" onClick={() => handleAction(handleXmlExport)}>
                      <span className="av-menu-item-title">GeoVision XML (*.xml)</span>
                    </button>
                    <button
                      type="button"
                      className="av-menu-item"
                      onClick={() =>
                        handleAction(() => {
                          const json = JSON.stringify(activeInput, null, 2);
                          const blob = new Blob([json], { type: 'application/json' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `${activeInput.name || 'chart'}.json`;
                          a.click();
                          URL.revokeObjectURL(url);
                        })
                      }
                    >
                      <span className="av-menu-item-title">JSON Chart Data (*.json)</span>
                    </button>
                  </div>
                </div>

                <button type="button" className="av-menu-item" onClick={() => handleAction(onNewKundli)}>
                  <span className="av-menu-item-title">Close</span>
                  <kbd className="av-kbd">Ctrl+W</kbd>
                </button>
                <div className="av-menu-sep" />
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenBooklet)}>
                  <span className="av-menu-item-title">Model Printing</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => window.print())}>
                  <span className="av-menu-item-title">Print screen...</span>
                  <kbd className="av-kbd">Ctrl+P</kbd>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenBooklet)}>
                  <span className="av-menu-item-title">Printer Setup</span>
                </button>
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() =>
                    handleAction(() => {
                      navigator.clipboard?.writeText(
                        `${activeInput.name}: ${activeInput.date} ${activeInput.time}, ${activeInput.city}`
                      );
                    })
                  }
                >
                  <span className="av-menu-item-title">Copy screen to Clipboard</span>
                  <kbd className="av-kbd">Ctrl+C</kbd>
                </button>
                <div className="av-menu-sep" />

                {/* Submenu: Language */}
                <div
                  className={`av-menu-item-with-submenu ${activeSubmenu === 'lang' ? 'is-active' : ''}`}
                  onMouseEnter={() => setActiveSubmenu('lang')}
                >
                  <button type="button" className="av-menu-item">
                    <span className="av-menu-item-title">Language</span>
                    <span className="av-menu-arrow">▶</span>
                  </button>
                  <div className="av-submenu-dropdown">
                    {Object.entries(LANGUAGE_LABELS).map(([k, v]) => (
                      <button
                        key={k}
                        type="button"
                        className="av-menu-item"
                        onClick={() => handleAction(() => setLang(k as AppLanguage))}
                      >
                        <span className="av-menu-item-title">{v}</span>
                        {lang === k && <Check size={11} className="text-amber-500" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="av-menu-sep" />
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => window.close())}>
                  <span className="av-menu-item-title">Exit</span>
                  <kbd className="av-kbd">Ctrl+Q</kbd>
                </button>
              </div>
            )}
          </div>

          {/* 2. Edit */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-menu-trigger ${openMenu === 'edit' ? 'is-open' : ''}`}
              onClick={() => toggleMenu('edit')}
            >
              <span><u>E</u>dit</span>
            </button>
            {openMenu === 'edit' && (
              <div className="av-menu-dropdown">
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenEditor)}>
                  <span className="av-menu-item-title">Birth data</span>
                  <kbd className="av-kbd">Ctrl+B</kbd>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('numerology'))}>
                  <span className="av-menu-item-title">Anka value</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('notes'))}>
                  <span className="av-menu-item-title">Notes</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('predictions'))}>
                  <span className="av-menu-item-title">Events</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenEditor)}>
                  <span className="av-menu-item-title">Native's current location</span>
                </button>
                <div className="av-menu-sep" />
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenSettings)}>
                  <span className="av-menu-item-title">Astrologer's location</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenSettings)}>
                  <span className="av-menu-item-title">Astrologer specific settings</span>
                </button>
                <div className="av-menu-sep" />
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenBooklet)}>
                  <span className="av-menu-item-title">Cover page text</span>
                </button>
              </div>
            )}
          </div>

          {/* 3. Charts */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-menu-trigger ${openMenu === 'charts' ? 'is-open' : ''}`}
              onClick={() => toggleMenu('charts')}
            >
              <span><u>C</u>harts</span>
            </button>
            {openMenu === 'charts' && (
              <div className="av-menu-dropdown has-scroll">
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => { onNavigate('workstation'); onSelectWorksheet('main'); })}>
                  <span className="av-menu-item-title">Birth chart I</span>
                  <kbd className="av-kbd">F1</kbd>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => { onNavigate('workstation'); onSelectWorksheet('vargas'); })}>
                  <span className="av-menu-item-title">Vargas I</span>
                  <kbd className="av-kbd">F2</kbd>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('sudarshana'))}>
                  <span className="av-menu-item-title">Sudarshan Chakra</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('calculations'))}>
                  <span className="av-menu-item-title">Lordships</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => onOpenExplorer?.('graha'))}>
                  <span className="av-menu-item-title">Interpreting Grahas</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('calculations'))}>
                  <span className="av-menu-item-title">Planetary deities</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('calculations'))}>
                  <span className="av-menu-item-title">Aspects on planets</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => { onNavigate('workstation'); onSelectWorksheet('dashas'); })}>
                  <span className="av-menu-item-title">Dashas - Nakshatra based</span>
                  <kbd className="av-kbd">F4</kbd>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => { onNavigate('workstation'); onSelectWorksheet('ephemeris_panchang'); })}>
                  <span className="av-menu-item-title">Calendar</span>
                  <kbd className="av-kbd">F8</kbd>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('vargas'))}>
                  <span className="av-menu-item-title">Navamsha ages</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => { onNavigate('workstation'); onSelectWorksheet('transits'); })}>
                  <span className="av-menu-item-title">Animated transits I</span>
                  <kbd className="av-kbd">F5</kbd>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('compatibility'))}>
                  <span className="av-menu-item-title">Animated Transits - Partner</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('calculations'))}>
                  <span className="av-menu-item-title">Graphical Ephemeris</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => { onNavigate('workstation'); onSelectWorksheet('strengths'); }}>
                  <span className="av-menu-item-title">Ashtakavarga - Samudaya</span>
                  <kbd className="av-kbd">F3</kbd>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('predictions'))}>
                  <span className="av-menu-item-title">Events 1-10</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('predictions'))}>
                  <span className="av-menu-item-title">Events 11-20</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('muhurta'))}>
                  <span className="av-menu-item-title">Muhurta</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('muhurta'))}>
                  <span className="av-menu-item-title">Muhurta - dashas _balas</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('varshaphala'))}>
                  <span className="av-menu-item-title">Varshaphala I</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => { onNavigate('workstation'); onSelectWorksheet('matchmaking'); })}>
                  <span className="av-menu-item-title">Compatibility - Composite</span>
                  <kbd className="av-kbd">F7</kbd>
                </button>
                <div className="av-menu-sep" />
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('btr'))}>
                  <span className="av-menu-item-title">Rectification</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => openClassicalReader('bphs'))}>
                  <span className="av-menu-item-title">Chart tutor</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('multi-dasha'))}>
                  <span className="av-menu-item-title">Dasha effects</span>
                </button>
              </div>
            )}
          </div>

          {/* 4. Reports (With Complete Flyout Submenus!) */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-menu-trigger ${openMenu === 'reports' ? 'is-open' : ''}`}
              onClick={() => toggleMenu('reports')}
            >
              <span><u>R</u>eports</span>
            </button>
            {openMenu === 'reports' && (
              <div className="av-menu-dropdown">
                {/* Horoscope Submenu */}
                <div
                  className={`av-menu-item-with-submenu ${activeSubmenu === 'rep_horo' ? 'is-active' : ''}`}
                  onMouseEnter={() => setActiveSubmenu('rep_horo')}
                >
                  <button type="button" className="av-menu-item">
                    <span className="av-menu-item-title">Horoscope</span>
                    <span className="av-menu-arrow">▶</span>
                  </button>
                  <div className="av-submenu-dropdown">
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => { onNavigate('workstation'); onSelectWorksheet('main'); })}>
                      <span className="av-menu-item-title">Birth Chart & Planets Table</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => { onNavigate('workstation'); onSelectWorksheet('vargas'); })}>
                      <span className="av-menu-item-title">Shodashvarga Summary (D1-D60)</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('calculations'))}>
                      <span className="av-menu-item-title">Bhava Chalit & Cusps</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onOpenExplorer?.('graha'))}>
                      <span className="av-menu-item-title">Basic Astrological Details</span>
                    </button>
                  </div>
                </div>

                {/* Calculations Submenu */}
                <div
                  className={`av-menu-item-with-submenu ${activeSubmenu === 'rep_calc' ? 'is-active' : ''}`}
                  onMouseEnter={() => setActiveSubmenu('rep_calc')}
                >
                  <button type="button" className="av-menu-item">
                    <span className="av-menu-item-title">Calculations</span>
                    <span className="av-menu-arrow">▶</span>
                  </button>
                  <div className="av-submenu-dropdown">
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => { onNavigate('workstation'); onSelectWorksheet('strengths'); })}>
                      <span className="av-menu-item-title">Shadbala Breakdown (6-fold)</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('ashtakavarga'))}>
                      <span className="av-menu-item-title">Ashtakavarga Matrix (SAV 337)</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('calculations'))}>
                      <span className="av-menu-item-title">Bhavabala Strengths</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('calculations'))}>
                      <span className="av-menu-item-title">Upagrahas & Special Lagnas</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('calculations'))}>
                      <span className="av-menu-item-title">Vimsopaka Bala</span>
                    </button>
                  </div>
                </div>

                {/* Interpretations Submenu */}
                <div
                  className={`av-menu-item-with-submenu ${activeSubmenu === 'rep_interp' ? 'is-active' : ''}`}
                  onMouseEnter={() => setActiveSubmenu('rep_interp')}
                >
                  <button type="button" className="av-menu-item">
                    <span className="av-menu-item-title">Interpretations</span>
                    <span className="av-menu-arrow">▶</span>
                  </button>
                  <div className="av-submenu-dropdown">
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('predictions'))}>
                      <span className="av-menu-item-title">Comprehensive Life Dossier</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => openClassicalReader('significations', 'Bhava'))}>
                      <span className="av-menu-item-title">Planets in Houses (Bhava Phala)</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => openClassicalReader('significations', 'Rashi'))}>
                      <span className="av-menu-item-title">Planets in Signs (Rashi Phala)</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => openClassicalReader('significations', 'Graha'))}>
                      <span className="av-menu-item-title">House Lords in Houses</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => openClassicalReader('significations', 'Nakshatra'))}>
                      <span className="av-menu-item-title">Nakshatra & Pada Predictions</span>
                    </button>
                  </div>
                </div>

                {/* Dashas Submenu */}
                <div
                  className={`av-menu-item-with-submenu ${activeSubmenu === 'rep_dasha' ? 'is-active' : ''}`}
                  onMouseEnter={() => setActiveSubmenu('rep_dasha')}
                >
                  <button type="button" className="av-menu-item">
                    <span className="av-menu-item-title">Dashas</span>
                    <span className="av-menu-arrow">▶</span>
                  </button>
                  <div className="av-submenu-dropdown">
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => { onNavigate('workstation'); onSelectWorksheet('dashas'); })}>
                      <span className="av-menu-item-title">Vimshottari 5-Tier (Prana Dasha)</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('multi-dasha'))}>
                      <span className="av-menu-item-title">Yogini Dasha (36-Year)</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('multi-dasha'))}>
                      <span className="av-menu-item-title">Char Dasha (Jaimini)</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('multi-dasha'))}>
                      <span className="av-menu-item-title">Tribhagi Dasha (80-Year)</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('multi-dasha'))}>
                      <span className="av-menu-item-title">Ashtottari Dasha (108-Year)</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('multi-dasha'))}>
                      <span className="av-menu-item-title">Kalachakra Dasha</span>
                    </button>
                  </div>
                </div>

                {/* Varshaphala Submenu */}
                <div
                  className={`av-menu-item-with-submenu ${activeSubmenu === 'rep_varsha' ? 'is-active' : ''}`}
                  onMouseEnter={() => setActiveSubmenu('rep_varsha')}
                >
                  <button type="button" className="av-menu-item">
                    <span className="av-menu-item-title">Varshaphala</span>
                    <span className="av-menu-arrow">▶</span>
                  </button>
                  <div className="av-submenu-dropdown">
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('varshaphala'))}>
                      <span className="av-menu-item-title">Varshaphala Annual Chart</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('varshaphala'))}>
                      <span className="av-menu-item-title">Muntha & Varsha Lord</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('varshaphala'))}>
                      <span className="av-menu-item-title">16 Tajik Yogas</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('varshaphala'))}>
                      <span className="av-menu-item-title">Patyayini & Mudda Dasha</span>
                    </button>
                  </div>
                </div>

                {/* Compatibility Submenu */}
                <div
                  className={`av-menu-item-with-submenu ${activeSubmenu === 'rep_compat' ? 'is-active' : ''}`}
                  onMouseEnter={() => setActiveSubmenu('rep_compat')}
                >
                  <button type="button" className="av-menu-item">
                    <span className="av-menu-item-title">Compatibility</span>
                    <span className="av-menu-arrow">▶</span>
                  </button>
                  <div className="av-submenu-dropdown">
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('compatibility'))}>
                      <span className="av-menu-item-title">Ashtakoota 36-Guna Milan</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('compatibility'))}>
                      <span className="av-menu-item-title">Dashakoota 10-Porutham</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('compatibility'))}>
                      <span className="av-menu-item-title">Nadi & Manglik Dosha Analysis</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('compatibility'))}>
                      <span className="av-menu-item-title">Composite Partner Chart</span>
                    </button>
                  </div>
                </div>

                {/* Astronomy Submenu */}
                <div
                  className={`av-menu-item-with-submenu ${activeSubmenu === 'rep_astro' ? 'is-active' : ''}`}
                  onMouseEnter={() => setActiveSubmenu('rep_astro')}
                >
                  <button type="button" className="av-menu-item">
                    <span className="av-menu-item-title">Astronomy</span>
                    <span className="av-menu-arrow">▶</span>
                  </button>
                  <div className="av-submenu-dropdown">
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('calculations'))}>
                      <span className="av-menu-item-title">Planetary Longitudes & Speeds</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('calculations'))}>
                      <span className="av-menu-item-title">Astronomical Ephemeris</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('calculations'))}>
                      <span className="av-menu-item-title">Declinations & Kranti</span>
                    </button>
                  </div>
                </div>

                {/* Remedies Submenu */}
                <div
                  className={`av-menu-item-with-submenu ${activeSubmenu === 'rep_rem' ? 'is-active' : ''}`}
                  onMouseEnter={() => setActiveSubmenu('rep_rem')}
                >
                  <button type="button" className="av-menu-item">
                    <span className="av-menu-item-title">Remedies</span>
                    <span className="av-menu-arrow">▶</span>
                  </button>
                  <div className="av-submenu-dropdown">
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('remedies'))}>
                      <span className="av-menu-item-title">Gemstone Recommendations (Ratna)</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('remedies'))}>
                      <span className="av-menu-item-title">Rudraksha Prescription</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('remedies'))}>
                      <span className="av-menu-item-title">Yantra & Mantra Sadhana</span>
                    </button>
                  </div>
                </div>

                {/* Astrology Lessons Submenu */}
                <div
                  className={`av-menu-item-with-submenu ${activeSubmenu === 'rep_less' ? 'is-active' : ''}`}
                  onMouseEnter={() => setActiveSubmenu('rep_less')}
                >
                  <button type="button" className="av-menu-item">
                    <span className="av-menu-item-title">Astrology Lessons</span>
                    <span className="av-menu-arrow">▶</span>
                  </button>
                  <div className="av-submenu-dropdown">
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => openClassicalReader('bphs'))}>
                      <span className="av-menu-item-title">12 Houses Significator Guide</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => openClassicalReader('significations', 'Graha'))}>
                      <span className="av-menu-item-title">9 Grahas Karakatvas</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => openClassicalReader('significations', 'Nakshatra'))}>
                      <span className="av-menu-item-title">27 Nakshatras Astronomical Guide</span>
                    </button>
                  </div>
                </div>

                {/* Miscellaneous Submenu */}
                <div
                  className={`av-menu-item-with-submenu ${activeSubmenu === 'rep_misc' ? 'is-active' : ''}`}
                  onMouseEnter={() => setActiveSubmenu('rep_misc')}
                >
                  <button type="button" className="av-menu-item">
                    <span className="av-menu-item-title">Miscellaneous</span>
                    <span className="av-menu-arrow">▶</span>
                  </button>
                  <div className="av-submenu-dropdown">
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('prashna'))}>
                      <span className="av-menu-item-title">Prashna Horary Tool</span>
                    </button>
                    <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('btr'))}>
                      <span className="av-menu-item-title">BTR Rectification Engine</span>
                    </button>
                  </div>
                </div>

                <div className="av-menu-sep" />
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenBooklet)}>
                  <span className="av-menu-item-title">Reports overview</span>
                </button>
              </div>
            )}
          </div>

          {/* 5. Classical references (Connected to BPHS, Saravali, Hora Sara, Garga Hora, 1001 Yogas!) */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-menu-trigger ${openMenu === 'classical' ? 'is-open' : ''}`}
              onClick={() => toggleMenu('classical')}
            >
              <span><u>C</u>lassical references</span>
            </button>
            {openMenu === 'classical' && (
              <div className="av-menu-dropdown has-scroll">
                <button type="button" className="av-menu-item" onClick={() => openClassicalReader('bphs')}>
                  <span className="av-menu-item-title">Brihat Parashara Hora Shastra</span>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">101 Ch</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => openClassicalReader('bphs')}>
                  <span className="av-menu-item-title">BPHS Sanskrit</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => openClassicalReader('saravali')}>
                  <span className="av-menu-item-title">Saravali</span>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">56 Ch</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => openClassicalReader('horasara')}>
                  <span className="av-menu-item-title">Hora Sara</span>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">32 Ch</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => openClassicalReader('gargahora')}>
                  <span className="av-menu-item-title">Garga Hora</span>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">6 Ch</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => openClassicalReader('yogas')}>
                  <span className="av-menu-item-title">1001 Yogas</span>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">1,001 Yogas</span>
                </button>
                <div className="av-menu-sep" />
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('predictions'))}>
                  <span className="av-menu-item-title">Horoscope Interpretation</span>
                </button>
                <div className="av-menu-sep" />
                <button type="button" className="av-menu-item" onClick={() => openClassicalReader('significations', 'Graha')}>
                  <span className="av-menu-item-title">Planetary Significations (Karakas)</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => openClassicalReader('significations', 'Lagna')}>
                  <span className="av-menu-item-title">Ascendant effects</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => openClassicalReader('significations', 'Rashi')}>
                  <span className="av-menu-item-title">Significations of signs</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => openClassicalReader('significations', 'Bhava')}>
                  <span className="av-menu-item-title">Signification of houses</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => openClassicalReader('significations', 'Nakshatra')}>
                  <span className="av-menu-item-title">Nakshatra descriptions</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => openClassicalReader('significations', 'Drekkana')}>
                  <span className="av-menu-item-title">Drekkana descriptions</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => openClassicalReader('significations', 'Bhava')}>
                  <span className="av-menu-item-title">Lordship effects</span>
                </button>
              </div>
            )}
          </div>

          {/* 6. Options */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-menu-trigger ${openMenu === 'options' ? 'is-open' : ''}`}
              onClick={() => toggleMenu('options')}
            >
              <span><u>O</u>ptions</span>
            </button>
            {openMenu === 'options' && (
              <div className="av-menu-dropdown has-scroll">
                <button
                  type="button"
                  className="av-menu-item"
                  onClick={() =>
                    handleAction(() => {
                      const next = settings.chartStyle === 'north' ? 'south' : settings.chartStyle === 'south' ? 'east' : 'north';
                      onChangeChartStyle(next);
                    })
                  }
                >
                  <span className="av-menu-item-title">Chart style</span>
                  <span className="text-[10px] text-stone-500 capitalize">{settings.chartStyle}</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenSettings)}>
                  <span className="av-menu-item-title">Display options</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenSettings)}>
                  <span className="av-menu-item-title">Fonts</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => { setOpenMenu(null); setPalettePickerOpen(true); }}>
                  <span className="av-menu-item-title">Color Coding</span>
                  <span className="text-[10px] text-amber-600 font-semibold">{isHi ? currentPaletteMeta.nameHi : currentPaletteMeta.nameEn}</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenBooklet)}>
                  <span className="av-menu-item-title">Printing options</span>
                </button>
                <div className="av-menu-sep" />
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenSettings)}>
                  <span className="av-menu-item-title">Calculation options</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenSettings)}>
                  <span className="av-menu-item-title">Dasha options</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenSettings)}>
                  <span className="av-menu-item-title">Nature of Planets</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenSettings)}>
                  <span className="av-menu-item-title">Yoga options</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenSettings)}>
                  <span className="av-menu-item-title">Panchang options</span>
                </button>
                <div className="av-menu-sep" />
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenSettings)}>
                  <span className="av-menu-item-title">System options</span>
                </button>
                <div className="av-menu-sep" />
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenEditor)}>
                  <span className="av-menu-item-title">Change Location Tool</span>
                  <kbd className="av-kbd">F8</kbd>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => onStepBirthSeconds(60))}>
                  <span className="av-menu-item-title">Change-time Tool</span>
                  <kbd className="av-kbd">F9</kbd>
                </button>
                <div className="av-menu-sep" />
                <button type="button" className="av-menu-item" onClick={() => handleAction(onResetRectify)}>
                  <span className="av-menu-item-title">Reset all options settings now</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenSettings)}>
                  <span className="av-menu-item-title">Accounting</span>
                </button>
              </div>
            )}
          </div>

          {/* 7. Print */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-menu-trigger ${openMenu === 'print' ? 'is-open' : ''}`}
              onClick={() => toggleMenu('print')}
            >
              <span><u>P</u>rint</span>
            </button>
            {openMenu === 'print' && (
              <div className="av-menu-dropdown">
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => window.print())}>
                  <span className="av-menu-item-title">Print screen...</span>
                  <kbd className="av-kbd">Ctrl+P</kbd>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenBooklet)}>
                  <span className="av-menu-item-title">Model Printing</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenBooklet)}>
                  <span className="av-menu-item-title">Brihat Kundli PDF Booklet</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(onOpenBooklet)}>
                  <span className="av-menu-item-title">Complete Astrological Dossier</span>
                </button>
              </div>
            )}
          </div>

          {/* 8. Research */}
          <div className="av-menu-wrap">
            <button
              type="button"
              className={`av-menu-trigger ${openMenu === 'research' ? 'is-open' : ''}`}
              onClick={() => toggleMenu('research')}
            >
              <span><u>R</u>esearch</span>
            </button>
            {openMenu === 'research' && (
              <div className="av-menu-dropdown">
                <button type="button" className="av-menu-item" onClick={() => openClassicalReader('yogas')}>
                  <span className="av-menu-item-title">1001 Yogas Statistical Audit</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('matching'))}>
                  <span className="av-menu-item-title">Twin Matchmaking Verification</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => handleAction(() => onNavigate('calculations'))}>
                  <span className="av-menu-item-title">Celebrity Charts Backtesting</span>
                </button>
                <button type="button" className="av-menu-item" onClick={() => openClassicalReader('bphs')}>
                  <span className="av-menu-item-title">Classical Sutras Concordance</span>
                </button>
              </div>
            )}
          </div>
        </nav>

        {/* Global Toolbar & Utility Icons */}
        <div className="av-toolbar-quick" style={{ flexShrink: 0 }}>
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

          {/* Portal View */}
          <button
            type="button"
            className="av-portal-btn"
            onClick={() => onNavigate('home')}
            title={isHi ? 'पोर्टल व्यू पर लौटें' : 'Portal View'}
          >
            <Home size={12} />
            <span>{isHi ? 'पोर्टल व्यू' : 'Portal'}</span>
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
                  {p.name} ({p.date}, {p.time} · {p.city})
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

      {/* Parashara Classical References & 1001 Yogas Library Modal */}
      <ParasharaClassicalTextsModal
        isOpen={classicalModalOpen}
        onClose={() => setClassicalModalOpen(false)}
        initialTab={classicalModalTab}
        initialCategory={classicalModalCat}
        chart={chart}
      />
    </div>
  );
};
