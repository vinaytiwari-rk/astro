import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  BookOpen,
  Calendar,
  Compass,
  Database,
  Globe,
  History,
  Landmark,
  Layers,
  MapPin,
  Moon,
  Settings,
  ShieldCheck,
  Sprout,
  Sun,
  TrendingUp,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { LANGUAGE_LABELS, type AppLanguage } from '../i18n/translations';

export type MediniMenuId =
  | 'world-dashboard'
  | 'global-events'
  | 'india-analysis'
  | 'country-analysis'
  | 'geopolitical'
  | 'economy-financial'
  | 'weather-agriculture'
  | 'eclipse-planetary-events'
  | 'planetary-cycles'
  | 'regional-analysis'
  | 'annual-monthly-forecast'
  | 'classical-library'
  | 'historical-events'
  | 'prediction-verification'
  | 'data-sources-settings';

interface MediniNavItem {
  id: MediniMenuId;
  labelEn: string;
  labelHi: string;
  scopeSummary: string;
  icon: React.ReactNode;
}

const MEDINI_MENUS: MediniNavItem[] = [
  { id: 'world-dashboard', labelEn: 'World Dashboard', labelHi: 'विश्व डैशबोर्ड', scopeSummary: 'Global & India overview, interactive map hierarchy, active Samvatsara & source status', icon: <Globe size={15} /> },
  { id: 'global-events', labelEn: 'Global Events Analysis', labelHi: 'वैश्विक घटना विश्लेषण', scopeSummary: 'Cross-border planetary alignments & global event tracking', icon: <Layers size={15} /> },
  { id: 'india-analysis', labelEn: 'India Analysis', labelHi: 'भारत विश्लेषण', scopeSummary: 'India candidate charts, regional states, monsoon & economic cycles', icon: <Landmark size={15} /> },
  { id: 'country-analysis', labelEn: 'Country-wise Analysis', labelHi: 'देश-वार विश्लेषण', scopeSummary: 'Global countries & multi-candidate foundation/constitution charts', icon: <MapPin size={15} /> },
  { id: 'geopolitical', labelEn: 'Geopolitical Analysis', labelHi: 'भू-राजनीतिक विश्लेषण', scopeSummary: 'Classical indications alongside historical diplomatic & election records', icon: <Compass size={15} /> },
  { id: 'economy-financial', labelEn: 'Economy & Financial Analysis', labelHi: 'अर्थव्यवस्था व वित्तीय विश्लेषण', scopeSummary: 'Commodities, sovereign macro trends & official data comparisons', icon: <TrendingUp size={15} /> },
  { id: 'weather-agriculture', labelEn: 'Weather & Agriculture', labelHi: 'मौसम व कृषि', scopeSummary: 'Traditional Samhita rainfall/crop rules vs IMD/NOAA datasets', icon: <Sprout size={15} /> },
  { id: 'eclipse-planetary-events', labelEn: 'Eclipse & Planetary Events', labelHi: 'ग्रहण व खगोलीय घटनाएँ', scopeSummary: 'Solar/Lunar eclipses, Graha Yuddha, planetary rise/set & comets', icon: <Sun size={15} /> },
  { id: 'planetary-cycles', labelEn: 'Planetary Cycles', labelHi: 'ग्रह चक्र', scopeSummary: 'Jupiter/Saturn cycles, Mesha & Monthly Sankranti, Samvatsara cycles', icon: <Calendar size={15} /> },
  { id: 'regional-analysis', labelEn: 'Regional Analysis', labelHi: 'क्षेत्रीय विश्लेषण', scopeSummary: 'Continent, State/Province, District/County & Coastal/Border zones', icon: <MapPin size={15} /> },
  { id: 'annual-monthly-forecast', labelEn: 'Annual & Monthly Forecast', labelHi: 'वार्षिक व मासिक पूर्वानुमान', scopeSummary: 'Structured immutable forecast snapshots & exportable reports', icon: <Calendar size={15} /> },
  { id: 'classical-library', labelEn: 'Classical Research Library', labelHi: 'शास्त्रीय ग्रंथ पुस्तकालय', scopeSummary: 'Verified Brihat Samhita & classical Samhita rule registry', icon: <BookOpen size={15} /> },
  { id: 'historical-events', labelEn: 'Historical Event Research', labelHi: 'ऐतिहासिक घटना शोध', scopeSummary: 'Deduplicated historical event records & baseline comparison', icon: <History size={15} /> },
  { id: 'prediction-verification', labelEn: 'Prediction Verification', labelHi: 'भविष्यवाणी सत्यापन केंद्र', scopeSummary: 'Immutable snapshots, outcomes (Match/Partial/Miss/False Positive) & backtests', icon: <BarChart3 size={15} /> },
  { id: 'data-sources-settings', labelEn: 'Data Sources & Settings', labelHi: 'डेटा स्रोत व सेटिंग्स', scopeSummary: 'Medini ayanamsa/ephemeris config, official providers & schema status', icon: <Database size={15} /> },
];

export interface MediniAppProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSwitchMode: (target: 'personal' | 'selector') => void;
}

/**
 * Independent AV Medini – World Astrology Shell (Phase 2 Foundation).
 * Completely isolated from Personal Astrology menus, state, and profiles.
 */
export const MediniApp: React.FC<MediniAppProps> = ({
  theme,
  onToggleTheme,
  onSwitchMode,
}) => {
  const { lang, setLang } = useLanguage();
  const isHi = lang === 'hi';

  const [activeMenu, setActiveMenu] = useState<MediniMenuId>(() => {
    if (typeof window !== 'undefined') {
      const raw = window.location.hash.replace(/^#\/?/, '').trim();
      if (raw.startsWith('medini/')) {
        const sub = raw.slice('medini/'.length) as MediniMenuId;
        if (MEDINI_MENUS.some((m) => m.id === sub)) {
          return sub;
        }
      }
    }
    return 'world-dashboard';
  });

  useEffect(() => {
    try {
      const expected = `#medini/${activeMenu}`;
      if (window.location.hash !== expected) {
        window.location.hash = expected;
      }
    } catch {
      // ignore hash errors
    }
  }, [activeMenu]);

  const currentItem = MEDINI_MENUS.find((m) => m.id === activeMenu) || MEDINI_MENUS[0];

  return (
    <div className="av-medini-shell">
      {/* Independent AV Medini Header */}
      <header className="av-medini-header">
        <div className="av-medini-brand-block">
          <div className="av-medini-logo">
            <Globe size={20} />
          </div>
          <div>
            <div className="av-medini-title">AV MEDINI – WORLD ASTROLOGY</div>
            <div className="av-medini-subtitle">
              {isHi
                ? 'मेदिनी ज्योतिष · भारत व विश्व का समग्र अध्ययन'
                : 'Mundane Astrology · India & World · Classical + Historical + Scientific Comparison'}
            </div>
          </div>
        </div>

        <div className="av-medini-header-actions">
          <button
            type="button"
            className="av-mode-switch-btn is-to-personal"
            onClick={() => onSwitchMode('personal')}
          >
            <ArrowLeftRight size={14} />
            <span>SWITCH TO PERSONAL ASTROLOGY</span>
          </button>

          <button
            type="button"
            className="av-medini-btn-secondary"
            onClick={() => onSwitchMode('selector')}
            title={isHi ? 'ज्योतिष चयन स्क्रीन पर लौटें' : 'Return to Astrology Selection Screen'}
          >
            <Compass size={14} />
            <span>{isHi ? 'मोड चयन' : 'Mode Screen'}</span>
          </button>

          <select
            aria-label="Medini Language"
            className="av-medini-select"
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
            className="av-medini-icon-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </div>
      </header>

      {/* Body Layout: 15-Menu Sidebar + Workspace Canvas */}
      <div className="av-medini-body">
        <nav className="av-medini-sidebar" aria-label="AV Medini Navigation">
          <div className="av-medini-sidebar-label">
            {isHi ? 'मेदिनी नेविगेशन (15 अनुभाग)' : 'MEDINI MODULES (15)'}
          </div>
          <div className="av-medini-nav-list">
            {MEDINI_MENUS.map((item) => {
              const isActive = item.id === activeMenu;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`av-medini-nav-item ${isActive ? 'is-active' : ''}`}
                  onClick={() => setActiveMenu(item.id)}
                >
                  {item.icon}
                  <span>{isHi ? item.labelHi : item.labelEn}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <main className="av-medini-main" role="main">
          <div className="av-medini-workspace-card">
            <div className="av-medini-workspace-badge">
              <ShieldCheck size={14} />
              <span>PHASE 2 FOUNDATION · INDEPENDENT WORLD SHELL ACTIVE</span>
            </div>

            <h1 className="av-medini-workspace-title">
              {isHi ? currentItem.labelHi : currentItem.labelEn}
            </h1>
            <p className="av-medini-workspace-desc">{currentItem.scopeSummary}</p>

            <div className="av-medini-status-grid">
              <div className="av-medini-info-box">
                <strong>{isHi ? 'अलगाव व सुरक्षा' : 'Complete Mode Isolation'}</strong>
                <p>
                  {isHi
                    ? 'यह कार्यक्षेत्र व्यक्तिगत कुंडली, प्रोफाइल, दशा व मेनू से पूर्णतः स्वतंत्र है। वापस जाने पर आपका व्यक्तिगत कार्य सुरक्षित रहेगा।'
                    : 'Zero Personal Astrology menus, natal profiles, or shortcuts are loaded here. Returning to Personal restores your individual chart context intact.'}
                </p>
              </div>
              <div className="av-medini-info-box">
                <strong>{isHi ? 'आगामी चरण (Phases 3–9)' : 'Architecture & Upcoming Phases (3–9)'}</strong>
                <p>
                  {isHi
                    ? 'PostgreSQL medini स्कीमा + ऑफलाइन फ़ॉलबैक, वैश्विक भूगोल डेटाबेस, बृहत् संहिता नियम पंजीकरण, खगोलीय गणना इंजन व सत्यापन केंद्र आगामी चरणों में क्रमिक रूप से जोड़े जाएंगे।'
                    : 'Interactive World Dashboard, PostgreSQL medini schema with offline fallback, Global Geography & Country Chart DB, Medini Ephemeris/Sankranti/Eclipse engine, Brihat Samhita Rule Registry, and Verification Centre roll out across Phases 3–9.'}
                </p>
              </div>
              <div className="av-medini-info-box">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                  <Settings size={14} />
                  <strong>{isHi ? 'वर्तमान स्थिति' : 'Workspace Status'}</strong>
                </div>
                <p>
                  {isHi
                    ? 'चरण 2 ड्यूल-मोड नींव सक्रिय। कोई कृत्रिम आंकड़े या काल्पनिक भविष्यवाणी प्रदर्शित नहीं की जा रही है।'
                    : 'Phase 2 shell active. No placeholder charts, fabricated confidence scores, or unverified classical rules are rendered.'}
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default MediniApp;
