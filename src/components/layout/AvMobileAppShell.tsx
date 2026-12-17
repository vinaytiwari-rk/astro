import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Compass,
  Edit3,
  Globe,
  Home,
  Menu,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { formatDateTimeDmyAmPm } from '../../astro/time';
import type { BirthInput, CalcSettings, ChartData } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { trSign } from '../../i18n/translations';
import { DecorativeGradientBadge } from '../icons/DecorativeGradientBadge';

export interface AvMobileAppShellProps {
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
  onOpenDrawer?: () => void;
  onSwitchMode?: (target: 'world' | 'vastu' | 'selector') => void;
  rectifySeconds: number;
  onStepBirthSeconds: (sec: number) => void;
  onResetRectify: () => void;
  onCommitRectify: () => void;
}

export const AvMobileAppShell: React.FC<AvMobileAppShellProps> = ({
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
  onOpenDrawer,
  onSwitchMode,
  rectifySeconds,
  onStepBirthSeconds,
  onResetRectify,
  onCommitRectify,
}) => {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [btrSheetOpen, setBtrSheetOpen] = useState(false);
  const [profileSheetOpen, setProfileSheetOpen] = useState(false);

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

  // Determine active bottom navigation item
  const getActiveTab = (): 'home' | 'kundli' | 'vastu' | 'medini' => {
    if (currentView === 'astro-vastu') return 'vastu';
    if (currentView === 'medini') return 'medini';
    if (currentView === 'vedic-horoscope' || currentView === 'workstation' || currentView === 'calculations') return 'kundli';
    return 'home';
  };

  const activeTab = getActiveTab();

  const handleTabClick = (tab: 'home' | 'kundli' | 'vastu' | 'medini') => {
    switch (tab) {
      case 'home':
        onNavigate('home');
        break;
      case 'kundli':
        onNavigate('vedic-horoscope');
        break;
      case 'vastu':
        onNavigate('astro-vastu');
        break;
      case 'medini':
        onNavigate('medini');
        break;
    }
  };

  const getMobileScreenTitle = (): string => {
    switch (currentView) {
      case 'home':
        return 'AV Astro Vibe';
      case 'vedic-horoscope':
        return isHi ? 'जन्म कुंडली' : 'Janam Kundli';
      case 'multi-dasha':
      case 'dasha':
      case 'dashas':
        return isHi ? 'दशा चक्र' : 'Dasha Matrix';
      case 'predictions':
        return isHi ? 'फलादेश' : 'Predictions';
      case 'marriage-matching':
      case 'kundali-milan':
        return isHi ? 'कुंडली मिलान' : 'Kundli Milan';
      case 'daily-panchanga':
        return isHi ? 'दैनिक पंचांग' : 'Daily Panchang';
      case 'muhurta':
        return isHi ? 'मुहूर्त व १६ संस्कार' : 'Muhurat & 16 Sanskaras';
      case 'nadi':
        return isHi ? 'भृगु नाड़ी व मुहूर्त' : 'Nadi & Muhurat';
      case 'workstation':
        return isHi ? 'ज्योतिष ओरेकल' : 'Workstation & Oracle';
      case 'calculations':
        return isHi ? 'गणना विवरण' : 'Calculations';
      case 'holistic-remedies':
        return isHi ? 'वैदिक उपाय' : 'Vedic Remedies';
      case 'relationship-explorer':
        return isHi ? 'ग्रह संबंध अन्वेषक' : 'Relationship Explorer';
      case 'event-intelligence':
        return isHi ? 'संयुक्त फलादेश' : 'Event Intelligence';
      case 'timing-research-lab':
        return isHi ? 'घटना शोध प्रयोगशाला' : 'Events Research Lab';
      case 'classical-library':
        return isHi ? 'शास्त्रीय नियम पुस्तकालय' : 'Classical Library';
      case 'rule-testing-centre':
        return isHi ? 'नियम परीक्षण केंद्र' : 'Rule Testing Lab';
      case 'dasha-transit-lab':
        return isHi ? 'दशा-गोचर शोध लैब' : 'Dasha & Transit Lab';
      case 'muhurta-research-centre':
        return isHi ? 'पंचांग व मुहूर्त केंद्र' : 'Muhurta Centre';
      case 'matching-research-lab':
        return isHi ? 'मिलान शोध केंद्र' : 'Matching Research';
      case 'kundli-comparison':
        return isHi ? 'कुंडली तुलना स्टूडियो' : 'Kundli Comparison';
      case 'calculation-audit':
        return isHi ? 'गणना ऑडिट केंद्र' : 'Calculation Audit';
      case 'astro-vastu':
        return isHi ? 'वास्तु शास्त्र' : 'Vastu Shastra';
      case 'medini':
        return isHi ? 'एवी मेदिनी' : 'AV Medini';
      default:
        return 'AV Astro Vibe';
    }
  };

  const isHome = currentView === 'home';

  return (
    <>
      {/* ============================================================== */}
      {/* NATIVE MOBILE TOP APP BAR (56px + Safe Area)                    */}
      {/* ============================================================== */}
      <header className="av-mobile-top-bar no-print" role="banner">
        <div className="av-mobile-top-left">
          {isHome ? (
            <button
              type="button"
              className="av-mobile-icon-btn av-mobile-icon-grad av-mobile-menu-trigger"
              onClick={onOpenDrawer}
              title={isHi ? 'मुख्य मेनू' : 'Main Menu'}
              aria-label="Open Navigation Menu"
            >
              <DecorativeGradientBadge tone="saffron" size={32} radius={10}>
                <Menu size={16} />
              </DecorativeGradientBadge>
            </button>
          ) : (
            <button
              type="button"
              className="av-mobile-icon-btn av-mobile-icon-grad"
              onClick={() => onNavigate('home')}
              title={isHi ? 'होम पर वापस जाएं' : 'Back to Home'}
              aria-label="Back to Home"
            >
              <DecorativeGradientBadge tone="crimson" size={32} radius={10}>
                <ArrowLeft size={16} />
              </DecorativeGradientBadge>
            </button>
          )}

          {/* Brand or Screen Title */}
          <div className="av-mobile-brand" onClick={() => onNavigate('home')}>
            {isHome && <img src="/logo.png" alt="AV" className="av-mobile-logo" />}
            <div className="av-mobile-title-block">
              <span className="av-mobile-brand-title">{getMobileScreenTitle()}</span>
            </div>
          </div>
        </div>

        {/* Right Compact Native Actions */}
        <div className="av-mobile-actions">
          <button
            type="button"
            className="av-mobile-profile-pill"
            onClick={() => setProfileSheetOpen(true)}
            title={isHi ? 'प्रोफ़ाइल बदलें' : 'Switch Profile'}
          >
            <User size={12} />
            <span>{activeInput.name}</span>
          </button>

          {/* Quick Rectify Button */}
          <button
            type="button"
            className={`av-mobile-icon-btn av-mobile-icon-grad ${rectifySeconds !== 0 ? 'is-rectified' : ''}`}
            onClick={() => setBtrSheetOpen(true)}
            title={isHi ? 'समय सुधार (BTR)' : 'Rectify Birth Time'}
            aria-label="Rectify Time"
          >
            <DecorativeGradientBadge tone="gold" size={30} radius={99}>
              <Clock size={15} />
            </DecorativeGradientBadge>
          </button>

          {/* Quick Search Palette */}
          <button
            type="button"
            className="av-mobile-icon-btn av-mobile-icon-grad"
            onClick={onOpenCommandPalette}
            title={isHi ? 'खोजें' : 'Search'}
            aria-label="Search"
          >
            <DecorativeGradientBadge tone="royal" size={30} radius={99}>
              <Search size={15} />
            </DecorativeGradientBadge>
          </button>

          {/* AV Medini (World Astrology) */}
          <button
            type="button"
            className="av-mobile-icon-btn av-mobile-icon-grad"
            onClick={() => onNavigate('medini')}
            title={isHi ? 'विश्व ज्योतिष (AV Medini)' : 'AV Medini (World Astrology)'}
            aria-label="Open AV Medini World Astrology"
          >
            <DecorativeGradientBadge tone="teal" size={30} radius={99}>
              <Globe size={15} />
            </DecorativeGradientBadge>
          </button>
        </div>
      </header>

      {/* ============================================================== */}
      {/* ANDROID BOTTOM NAVIGATION BAR (Fixed 64px Luminous Dock)        */}
      {/* ============================================================== */}
      <nav className="av-mobile-bottom-nav no-print" role="navigation" aria-label="Mobile Navigation">
        {/* 1. Home */}
        <button
          type="button"
          className={`av-mobile-nav-tab ${activeTab === 'home' ? 'is-active' : ''}`}
          onClick={() => handleTabClick('home')}
        >
          <DecorativeGradientBadge tone="saffron" size={30} radius={10} className="av-nav-orb">
            <Home size={15} />
          </DecorativeGradientBadge>
          <span>{isHi ? 'होम' : 'Home'}</span>
        </button>

        {/* 2. Kundli (Charts) */}
        <button
          type="button"
          className={`av-mobile-nav-tab ${activeTab === 'kundli' ? 'is-active' : ''}`}
          onClick={() => handleTabClick('kundli')}
        >
          <DecorativeGradientBadge tone="gold" size={30} radius={10} className="av-nav-orb">
            <Sparkles size={15} />
          </DecorativeGradientBadge>
          <span>{isHi ? 'कुंडली' : 'Kundli'}</span>
        </button>

        {/* 3. Vastu */}
        <button
          type="button"
          className={`av-mobile-nav-tab ${activeTab === 'vastu' ? 'is-active' : ''}`}
          onClick={() => handleTabClick('vastu')}
        >
          <DecorativeGradientBadge tone="emerald" size={30} radius={10} className="av-nav-orb">
            <Compass size={15} />
          </DecorativeGradientBadge>
          <span>{isHi ? 'वास्तु' : 'Vastu'}</span>
        </button>

        {/* 4. Medini */}
        <button
          type="button"
          className={`av-mobile-nav-tab ${activeTab === 'medini' ? 'is-active' : ''}`}
          onClick={() => handleTabClick('medini')}
        >
          <DecorativeGradientBadge tone="teal" size={30} radius={10} className="av-nav-orb">
            <Globe size={15} />
          </DecorativeGradientBadge>
          <span>{isHi ? 'मेदिनी' : 'Medini'}</span>
        </button>

        {/* 5. Menu Drawer */}
        <button
          type="button"
          className="av-mobile-nav-tab"
          onClick={onOpenDrawer}
          title={isHi ? 'मुख्य मेनू' : 'All Menus'}
        >
          <DecorativeGradientBadge tone="crimson" size={30} radius={10} className="av-nav-orb">
            <Menu size={15} />
          </DecorativeGradientBadge>
          <span>{isHi ? 'मेनू' : 'Menu'}</span>
        </button>
      </nav>

      {/* ============================================================== */}
      {/* TIME RECTIFICATION (समय सुधार) BOTTOM SHEET                    */}
      {/* ============================================================== */}
      {btrSheetOpen && (
        <div className="av-btr-backdrop" onClick={() => setBtrSheetOpen(false)}>
          <div className="av-btr-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="av-btr-handle" />
            <div className="av-btr-header">
              <div className="av-btr-title">
                <Clock size={18} style={{ color: 'var(--pl-accent-gold, #c59b27)' }} />
                <span>{isHi ? 'जन्म-समय सुधार (Rectify Time)' : 'Birth-Time Rectification'}</span>
              </div>
              <button
                type="button"
                className="icon-tool-btn"
                onClick={() => setBtrSheetOpen(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* Current Delta Offset Badge */}
            <div className="av-btr-delta-display">
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block' }}>
                {isHi ? 'वर्तमान समय परिवर्तन' : 'Current Time Shift'}
              </span>
              <span className="av-btr-delta-val">{formatDelta(rectifySeconds)}</span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginTop: '2px' }}>
                Asc: {trSign(chart.ascendant.signIndex, lang)} {chart.ascendant.shortDms}
              </span>
            </div>

            {/* Large 48px Touch Stepper Grid */}
            <div className="av-btr-grid">
              {[
                { lbl: '-1h', sec: -3600 },
                { lbl: '-10m', sec: -600 },
                { lbl: '-1m', sec: -60 },
                { lbl: '-10s', sec: -10 },
                { lbl: '+10s', sec: 10 },
                { lbl: '+1m', sec: 60 },
                { lbl: '+10m', sec: 600 },
                { lbl: '+1h', sec: 3600 },
              ].map((btn) => (
                <button
                  key={btn.lbl}
                  type="button"
                  className="av-btr-btn"
                  onClick={() => onStepBirthSeconds(btn.sec)}
                >
                  {btn.lbl}
                </button>
              ))}
            </div>

            {/* Actions: Save & Reset */}
            <div className="av-btr-actions">
              <button
                type="button"
                className="av-btr-commit-btn"
                onClick={() => {
                  onCommitRectify();
                  setBtrSheetOpen(false);
                }}
              >
                <Check size={16} />
                <span>{isHi ? 'लागू करें व सहेजें' : 'Save & Apply'}</span>
              </button>

              <button
                type="button"
                className="av-btr-reset-btn"
                onClick={() => {
                  onResetRectify();
                }}
              >
                <RotateCcw size={14} style={{ display: 'inline', marginRight: '4px' }} />
                <span>{isHi ? 'रीसेट' : 'Reset'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* PROFILE SWITCHER BOTTOM SHEET                                  */}
      {/* ============================================================== */}
      {profileSheetOpen && (
        <div className="av-btr-backdrop" onClick={() => setProfileSheetOpen(false)}>
          <div className="av-btr-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="av-btr-handle" />
            <div className="av-btr-header">
              <div className="av-btr-title">
                <User size={18} style={{ color: 'var(--pl-accent-gold, #c59b27)' }} />
                <span>{isHi ? 'जातक प्रोफ़ाइल चुनें' : 'Select Native Profile'}</span>
              </div>
              <button
                type="button"
                className="icon-tool-btn"
                onClick={() => setProfileSheetOpen(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* Profile List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '50vh', overflowY: 'auto', marginBottom: '12px' }}>
              {profiles.map((p) => {
                const isSel = p.id === activeInput.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelectProfile(p.id);
                      setProfileSheetOpen(false);
                    }}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      border: isSel ? '2px solid var(--pl-accent-gold, #c59b27)' : '1px solid var(--border)',
                      background: isSel ? 'rgba(197, 155, 39, 0.1)' : 'var(--bg-card)',
                      color: 'var(--text)',
                      textAlign: 'left',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: '13px', display: 'block' }}>{p.name}</strong>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {formatDateTimeDmyAmPm(p.date, p.time)} · {p.city}
                      </span>
                    </div>
                    {isSel && <Check size={16} style={{ color: 'var(--pl-accent-gold, #c59b27)' }} />}
                  </button>
                );
              })}
            </div>

            {/* Quick Actions: New Kundli & Edit Profile */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setProfileSheetOpen(false);
                  onNewKundli();
                }}
                style={{ flex: 1, height: '42px', fontWeight: 700 }}
              >
                <Plus size={14} />
                <span>{isHi ? 'नवीन जातक' : 'New Profile'}</span>
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setProfileSheetOpen(false);
                  onOpenEditor();
                }}
                style={{ flex: 1, height: '42px', fontWeight: 600 }}
              >
                <Edit3 size={14} />
                <span>{isHi ? 'संपादित करें' : 'Edit Active'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
