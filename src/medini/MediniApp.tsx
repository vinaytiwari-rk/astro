import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  Compass,
  Crown,
  Database,
  Download,
  Globe,
  History,
  Home,
  Landmark,
  Layers,
  MapPin,
  Menu,
  Printer,
  Sprout,
  Sun,
  TrendingUp,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { LANGUAGE_LABELS, type AppLanguage } from '../i18n/translations';
import { AppUpdateModal } from '../components/common/AppUpdateModal';
import { checkForAppUpdate, type UpdateCheckResult } from '../utils/appUpdater';
import { CartoonAstroIcon } from '../components/icons/CartoonAstroIcons';
import { MediniChartConsole } from './components/MediniChartConsole';
import { UniversalCommandBar } from './components/UniversalCommandBar';
import { MediniClassicalLibraryView } from './pages/MediniClassicalLibraryView';
import { MediniCountryChartsView } from './pages/MediniCountryChartsView';
import { MediniEclipsesEventsView } from './pages/MediniEclipsesEventsView';
import { MediniEconomyComparisonView } from './pages/MediniEconomyComparisonView';
import { MediniEventAnalyzerView } from './pages/MediniEventAnalyzerView';
import { MediniForecastsView } from './pages/MediniForecastsView';
import { MediniGeographyExplorer } from './pages/MediniGeographyExplorer';
import { MediniGlobalMonitorView } from './pages/MediniGlobalMonitorView';
import { MediniGlobalPredictionsHub } from './pages/MediniGlobalPredictionsHub';
import { MediniHistoricalEventsView } from './pages/MediniHistoricalEventsView';
import { MediniKoormaSudarshanaView } from './pages/MediniKoormaSudarshanaView';
import { MediniNavVarshView } from './pages/MediniNavVarshView';
import { MediniOathInaugurationView } from './pages/MediniOathInaugurationView';
import { MediniPlanetaryCyclesView } from './pages/MediniPlanetaryCyclesView';
import { MediniPoliticsView } from './pages/MediniPoliticsView';
import { MediniRuleAnalysisView } from './pages/MediniRuleAnalysisView';
import { MediniSettingsPanel } from './pages/MediniSettingsPanel';
import { MediniVerificationCenterView } from './pages/MediniVerificationCenterView';
import { MediniWeatherAgriComparisonView } from './pages/MediniWeatherAgriComparisonView';
import { MediniWesternAndSbcView } from './pages/MediniWesternAndSbcView';
import { printMediniPublicationReport } from './reports/mediniReportExporter';
import { MediniWorldDashboard } from './pages/MediniWorldDashboard';
import {
  addCustomCountryChart,
  addExperimentalRule,
  loadCustomCountryCharts,
  loadExperimentalRules,
  loadMediniSettings,
  probeMediniBackendHealth,
  saveMediniSettings,
} from './services/mediniRepository';
import type {
  ClassicalSamhitaRule,
  ContinentId,
  CountryChartCandidate,
  MediniBackendHealth,
  MediniSettings,
} from './types';

export type MediniMenuId =
  | 'world-dashboard'
  | 'country-predictions'
  | 'event-analyzer'
  | 'event-monitor'
  | 'regional-analysis'
  | 'annual-monthly-forecast'
  | 'eclipse-planetary-events'
  | 'planetary-cycles'
  | 'nav-varsh-cabinet'
  | 'koorma-sudarshana'
  | 'western-sbc'
  | 'india-analysis'
  | 'country-analysis'
  | 'geopolitical'
  | 'oath-inaugurations'
  | 'politics-hub'
  | 'global-events'
  | 'weather-agriculture'
  | 'accidents-intelligence'
  | 'economy-financial'
  | 'historical-events'
  | 'prediction-verification'
  | 'classical-library'
  | 'data-sources-settings';

export type MediniDepartmentGroup =
  | 'A_WORLD_INTELLIGENCE'
  | 'B_MEDINI_PREDICTIONS'
  | 'C_GOVERNMENT_GEOPOLITICS'
  | 'D_NATURAL_EVENTS'
  | 'E_ACCIDENTS_HUMAN'
  | 'F_ECONOMY_RESOURCES'
  | 'G_RESEARCH_VERIFICATION';

export const MEDINI_DEPARTMENT_GROUPS: ReadonlyArray<{
  id: MediniDepartmentGroup;
  labelEn: string;
  labelHi: string;
}> = [
  { id: 'A_WORLD_INTELLIGENCE', labelEn: 'A. WORLD INTELLIGENCE', labelHi: 'A. विश्व घटना इंटेलिजेंस' },
  { id: 'B_MEDINI_PREDICTIONS', labelEn: 'B. MEDINI PREDICTIONS', labelHi: 'B. मेदिनी भविष्यफल व नववर्ष' },
  { id: 'C_GOVERNMENT_GEOPOLITICS', labelEn: 'C. GOVERNMENT & GEOPOLITICS', labelHi: 'C. शासन व भू-राजनीति' },
  { id: 'D_NATURAL_EVENTS', labelEn: 'D. NATURAL EVENTS', labelHi: 'D. प्राकृतिक आपदा व मौसम' },
  { id: 'E_ACCIDENTS_HUMAN', labelEn: 'E. ACCIDENTS & HUMAN EVENTS', labelHi: 'E. दुर्घटनाएँ व मानवीय घटनाएँ' },
  { id: 'F_ECONOMY_RESOURCES', labelEn: 'F. ECONOMY & RESOURCES', labelHi: 'F. अर्थव्यवस्था व संसाधन' },
  { id: 'G_RESEARCH_VERIFICATION', labelEn: 'G. RESEARCH & VERIFICATION', labelHi: 'G. शोध व सत्यापन केंद्र' },
];

interface MediniNavItem {
  id: MediniMenuId;
  group: MediniDepartmentGroup;
  labelEn: string;
  labelHi: string;
  scopeSummary: string;
  phaseTarget: string;
  icon: React.ReactNode;
  visibleInNav?: boolean;
}

export const MEDINI_MENUS: MediniNavItem[] = [
  { id: 'world-dashboard', group: 'A_WORLD_INTELLIGENCE', labelEn: 'World Dashboard', labelHi: 'विश्व डैशबोर्ड', scopeSummary: 'Global & India overview, interactive map hierarchy, candidate charts & Samhita stats', phaseTarget: 'Active', icon: <CartoonAstroIcon name="earth_brown" size={20} /> },
  { id: 'country-predictions', group: 'A_WORLD_INTELLIGENCE', labelEn: 'Daily / Monthly / Annual Predictions', labelHi: 'दैनिक / मासिक / वार्षिक भविष्यफल', scopeSummary: 'Simple-language Daily, Monthly & Annual predictions for 10 main countries', phaseTarget: 'Active', icon: <CartoonAstroIcon name="predictions" size={20} /> },
  { id: 'event-analyzer', group: 'A_WORLD_INTELLIGENCE', labelEn: 'Event Chart & Medini Analyzer', labelHi: 'घटना कुंडली व मेदिनी विश्लेषक', scopeSummary: 'Personal-style event horoscope: Chart, House-wise, Sign-wise, Planet-wise & Medini Rules', phaseTarget: 'Active', icon: <CartoonAstroIcon name="kundli" size={20} /> },
  { id: 'event-monitor', group: 'A_WORLD_INTELLIGENCE', labelEn: 'Global Event Monitor (RSS)', labelHi: 'वैश्विक घटना व RSS निगरानी', scopeSummary: 'Live NDMA Sachet, PIB, USGS, NDTV, BBC RSS feeds with Medini Jyotish analysis', phaseTarget: 'Active (M1)', icon: <CartoonAstroIcon name="events_radar" size={20} /> },
  { id: 'regional-analysis', group: 'A_WORLD_INTELLIGENCE', labelEn: 'Regional & India Zones', labelHi: 'क्षेत्रीय व भारतीय ज़ोन', scopeSummary: 'Continent, State/Province, District/County & Coastal/Border zones', phaseTarget: 'Active', icon: <CartoonAstroIcon name="vastu" size={20} />, visibleInNav: false },

  { id: 'annual-monthly-forecast', group: 'B_MEDINI_PREDICTIONS', labelEn: 'Annual & Monthly Forecast', labelHi: 'वार्षिक व मासिक पूर्वानुमान', scopeSummary: 'Structured immutable forecast snapshots & versioned revisions', phaseTarget: 'Active', icon: <CartoonAstroIcon name="calendars" size={20} /> },
  { id: 'eclipse-planetary-events', group: 'B_MEDINI_PREDICTIONS', labelEn: 'Eclipse & Planetary Events', labelHi: 'ग्रहण व खगोलीय घटनाएँ', scopeSummary: 'Solar/Lunar eclipses, Graha Yuddha, planetary rise/set & comets', phaseTarget: 'Active', icon: <CartoonAstroIcon name="panchang" size={20} /> },
  { id: 'planetary-cycles', group: 'B_MEDINI_PREDICTIONS', labelEn: 'Planetary Cycles & Sankranti', labelHi: 'ग्रह चक्र व संक्रांति', scopeSummary: 'Jupiter/Saturn cycles, Mesha & Monthly Sankranti, Samvatsara cycles', phaseTarget: 'Active', icon: <CartoonAstroIcon name="btr" size={20} /> },
  { id: 'nav-varsh-cabinet', group: 'B_MEDINI_PREDICTIONS', labelEn: 'Hindu Nav Varsh (11 Adhikari)', labelHi: 'हिन्दू नववर्ष (11 अधिकारी)', scopeSummary: 'Full Chaitra Shukla Pratipada cabinet + K.N. Rao Diwali New Moon, Condensed Dasha & Sanghatta Chakra', phaseTarget: 'Active (M2)', icon: <CartoonAstroIcon name="politics_crown" size={20} /> },
  { id: 'koorma-sudarshana', group: 'B_MEDINI_PREDICTIONS', labelEn: 'Koorma Chakra & SC Dasha', labelHi: 'कूर्म चक्र व सुदर्शन दशा', scopeSummary: 'Brihat Samhita & PVNR Dynamic Koorma Chakra, D30/D40/D60 & Parashara Sudarshana Dasha', phaseTarget: 'Active (M2)', icon: <CartoonAstroIcon name="kp_system" size={20} /> },
  { id: 'western-sbc', group: 'B_MEDINI_PREDICTIONS', labelEn: 'Western Ingress + Sarvatobhadra', labelHi: 'वेस्टर्न Ingress + सर्वतोभद्र चक्र', scopeSummary: 'Aries/Cancer/Libra/Capricorn Ingress, Lunations, Great Conjunctions, Astrocartography & 28-Nakshatra SBC Vedha', phaseTarget: 'Active', icon: <CartoonAstroIcon name="workstation" size={20} /> },

  { id: 'india-analysis', group: 'C_GOVERNMENT_GEOPOLITICS', labelEn: 'India Analysis (1947/1950)', labelHi: 'भारत विश्लेषण', scopeSummary: 'India Independence (1947) & Republic (1950) candidate chart registry', phaseTarget: 'Active', icon: <CartoonAstroIcon name="election_badge" size={20} /> },
  { id: 'country-analysis', group: 'C_GOVERNMENT_GEOPOLITICS', labelEn: 'Country-wise Analysis', labelHi: 'देश-वार विश्लेषण', scopeSummary: '30 nations & multi-candidate foundation/constitution charts', phaseTarget: 'Active', icon: <CartoonAstroIcon name="earth_brown" size={20} /> },
  { id: 'geopolitical', group: 'C_GOVERNMENT_GEOPOLITICS', labelEn: 'Geopolitical & Conflict Audit', labelHi: 'भू-राजनीतिक विश्लेषण', scopeSummary: 'Classical Samhita indications audit alongside transparent contradictions', phaseTarget: 'Active', icon: <CartoonAstroIcon name="doshas" size={20} /> },
  { id: 'oath-inaugurations', group: 'C_GOVERNMENT_GEOPOLITICS', labelEn: 'Oath & Inauguration Charts', labelHi: 'शपथ ग्रहण व नेतृत्व विश्लेषण', scopeSummary: 'PM/President oath timing, cabinet strength, national overlay & Vimshottari Dasha', phaseTarget: 'Active (M2)', icon: <CartoonAstroIcon name="politics_crown" size={20} /> },
  { id: 'politics-hub', group: 'C_GOVERNMENT_GEOPOLITICS', labelEn: 'Politics, Parties & Leaders (RSS)', labelHi: 'राजनीति, दल व नेता (RSS)', scopeSummary: 'National & Regional Parties, Political Persons & live RSS decision correlation', phaseTarget: 'Active', icon: <CartoonAstroIcon name="media_broadcast" size={20} /> },

  { id: 'global-events', group: 'D_NATURAL_EVENTS', labelEn: 'Natural Disasters & Samhita Rules', labelHi: 'प्राकृतिक आपदा व संहिता नियम', scopeSummary: 'Quake, flood, tsunami & Pancha-Tatva classical rule audit', phaseTarget: 'Active', icon: <CartoonAstroIcon name="sade_sati" size={20} /> },
  { id: 'weather-agriculture', group: 'D_NATURAL_EVENTS', labelEn: 'Weather, Monsoon & Agriculture', labelHi: 'मौसम व कृषि', scopeSummary: 'Samhita rainfall/crop rules compared vs IMD/NOAA datasets', phaseTarget: 'Active', icon: <CartoonAstroIcon name="weather_cloud" size={20} /> },

  { id: 'accidents-intelligence', group: 'E_ACCIDENTS_HUMAN', labelEn: 'Air / Land / Water Accidents', labelHi: 'वायु / भूमि / जल दुर्घटनाएँ', scopeSummary: 'Aviation, Rail, Maritime, Industrial & Public Health event feed with sidereal chart audit', phaseTarget: 'Active (M1)', icon: <CartoonAstroIcon name="health_ayurveda" size={20} />, visibleInNav: false },

  { id: 'economy-financial', group: 'F_ECONOMY_RESOURCES', labelEn: 'Economy & Financial Analysis', labelHi: 'अर्थव्यवस्था व वित्तीय विश्लेषण', scopeSummary: 'Commodities (Argha-Kanda) & official macroeconomic comparison', phaseTarget: 'Active', icon: <CartoonAstroIcon name="economy_coin" size={20} /> },

  { id: 'historical-events', group: 'G_RESEARCH_VERIFICATION', labelEn: 'Historical Event Research', labelHi: 'ऐतिहासिक घटना शोध', scopeSummary: 'Deduplicated historical event records & official scientific data feeds', phaseTarget: 'Active', icon: <CartoonAstroIcon name="btr" size={20} />, visibleInNav: false },
  { id: 'prediction-verification', group: 'G_RESEARCH_VERIFICATION', labelEn: 'Prediction Verification', labelHi: 'भविष्यवाणी सत्यापन केंद्र', scopeSummary: 'Immutable snapshots, outcomes (Match/Partial/Miss/False Positive) & backtests', phaseTarget: 'Active', icon: <CartoonAstroIcon name="pro_rocket" size={20} />, visibleInNav: false },
  { id: 'classical-library', group: 'G_RESEARCH_VERIFICATION', labelEn: 'Classical Research Library', labelHi: 'शास्त्रीय ग्रंथ पुस्तकालय', scopeSummary: 'Verified Brihat Samhita & classical Samhita rule registry', phaseTarget: 'Active', icon: <CartoonAstroIcon name="library_book" size={20} /> },
  { id: 'data-sources-settings', group: 'G_RESEARCH_VERIFICATION', labelEn: 'Data Sources & Settings', labelHi: 'डेटा स्रोत व सेटिंग्स', scopeSummary: 'Medini ayanamsa/ephemeris config, official providers & schema status', phaseTarget: 'Active', icon: <CartoonAstroIcon name="settings" size={20} />, visibleInNav: false },
];

export interface MediniAppProps {
  embedded?: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSwitchMode: (target: 'personal' | 'vastu' | 'selector') => void;
}

/**
 * Unified AV Medini – World Astrology Module.
 * Renders standalone header in tests/isolated mode, or slim embedded bar inside the unified shell.
 */
export const MediniApp: React.FC<MediniAppProps> = ({
  embedded = false,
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

  const [mediniSettings, setMediniSettings] = useState<MediniSettings>(loadMediniSettings);
  const [selectedContinent, setSelectedContinent] = useState<ContinentId | 'all'>('all');
  const [customCharts, setCustomCharts] = useState<CountryChartCandidate[]>(loadCustomCountryCharts);
  const [experimentalRules, setExperimentalRules] = useState<ClassicalSamhitaRule[]>(loadExperimentalRules);
  const [backendHealth, setBackendHealth] = useState<MediniBackendHealth>({
    storageMode: 'fallback_offline',
    postgresConfigured: false,
    mediniSchemaReady: false,
    adminWritesEnabled: false,
    checkedAtIso: new Date().toISOString(),
    note: 'IndexedDB + localStorage offline store active.',
  });
  const [updateModalOpen, setUpdateModalOpen] = useState(false);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateState, setUpdateState] = useState<UpdateCheckResult | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const runUpdateCheck = (openModal = false) => {
    if (openModal) setUpdateModalOpen(true);
    setCheckingUpdate(true);
    void checkForAppUpdate().then((res) => {
      setUpdateState(res);
      setCheckingUpdate(false);
      if (res.hasUpdate) {
        setUpdateModalOpen(true);
      }
    });
  };

  useEffect(() => {
    void probeMediniBackendHealth().then(setBackendHealth);
    if (typeof window === 'undefined') return;
    const timer = window.setTimeout(() => {
      runUpdateCheck(false);
    }, 1200);
    const onVisibility = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        runUpdateCheck(false);
      }
    };
    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
      document.addEventListener('visibilitychange', onVisibility);
    }
    return () => {
      window.clearTimeout(timer);
      if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
        document.removeEventListener('visibilitychange', onVisibility);
      }
    };
  }, []);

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

  const handleUpdateSettings = (next: MediniSettings) => {
    setMediniSettings(next);
    saveMediniSettings(next);
  };

  const handleSelectCountry = (countryId: string) => {
    handleUpdateSettings({ ...mediniSettings, selectedCountryId: countryId });
  };

  const currentItem = MEDINI_MENUS.find((m) => m.id === activeMenu) || MEDINI_MENUS[0];

  return (
    <div className={`av-medini-shell ${embedded ? 'is-embedded' : ''}`}>
      {embedded ? (
        <div className="av-medini-embedded-bar">
          <div className="av-medini-brand-block">
            <button
              type="button"
              className="av-medini-mobile-menu-btn"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label={isHi ? 'मेदिनी मेनू खोलें' : 'Toggle Medini Menu'}
              aria-expanded={mobileNavOpen}
            >
              {mobileNavOpen ? <X size={16} /> : <Menu size={16} />}
              <span>{isHi ? 'विभाग' : 'Depts'}</span>
            </button>
            <span className="av-medini-emb-badge"><CartoonAstroIcon name="earth_brown" size={20} /> AV MEDINI</span>
            <span className="av-medini-emb-desc">
              {isHi
                ? 'विश्व व भारत मेदिनी ज्योतिष · संहिता, संक्रांति व लाइव घटना विश्लेषण'
                : 'World & India Mundane Astrology · Classical Samhita, Ingress Charts & Live Events'}
            </span>
          </div>
          <div className="av-medini-header-actions">
            <button
              type="button"
              className="av-medini-emb-btn"
              onClick={() => setActiveMenu('world-dashboard')}
            >
              <Home size={13} />
              <span>{isHi ? 'वर्ल्ड डैशबोर्ड' : 'World Radar'}</span>
            </button>
            <button
              type="button"
              className="av-medini-emb-btn"
              onClick={() => void printMediniPublicationReport(`AV Medini — ${currentItem.labelEn}`)}
            >
              <Printer size={13} />
              <span>{isHi ? 'प्रिंट / PDF' : 'Print / PDF'}</span>
            </button>
            <button
              type="button"
              className="av-medini-emb-btn"
              onClick={() => runUpdateCheck(true)}
            >
              <Download size={13} />
              <span>{isHi ? 'अपडेट' : 'Update'}</span>
            </button>
          </div>
        </div>
      ) : (
        <header className="av-medini-header">
          <div className="av-medini-brand-block">
            <button
              type="button"
              className="av-medini-mobile-menu-btn"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label={isHi ? 'मेदिनी मेनू खोलें' : 'Toggle Medini Menu'}
              aria-expanded={mobileNavOpen}
            >
              {mobileNavOpen ? <X size={16} /> : <Menu size={16} />}
              <span>{isHi ? 'मेनू' : 'Menu'}</span>
            </button>
            <button
              type="button"
              className="av-medini-logo"
              onClick={() => {
                setActiveMenu('world-dashboard');
                setMobileNavOpen(false);
              }}
              title={isHi ? 'मेदिनी होम (वर्ल्ड डैशबोर्ड)' : 'Medini Home (World Dashboard)'}
              aria-label={isHi ? 'मेदिनी होम' : 'Medini Home'}
              style={{ border: 'none', color: 'inherit', cursor: 'pointer' }}
            >
              <CartoonAstroIcon name="earth_brown" size={28} />
            </button>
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
              className={`av-medini-btn-secondary av-medini-home-btn ${activeMenu === 'world-dashboard' ? 'is-active' : ''}`}
              onClick={() => {
                setActiveMenu('world-dashboard');
                setMobileNavOpen(false);
              }}
              title={isHi ? 'मेदिनी होम स्क्रीन (वर्ल्ड डैशबोर्ड)' : 'Medini Home Screen (World Dashboard)'}
            >
              <Home size={15} />
              <span>{isHi ? 'होम' : 'Home'}</span>
            </button>

            <button
              type="button"
              className="av-medini-btn-secondary"
              onClick={() => onSwitchMode('personal')}
            >
              <Home size={14} />
              <span>{isHi ? 'व्यक्तिगत कुंडली' : 'Personal Kundli'}</span>
            </button>

            <button
              type="button"
              className="av-medini-btn-secondary"
              onClick={() => onSwitchMode('vastu')}
              title={isHi ? 'वास्तु शास्त्र खोलें' : 'Open Vastu Shastra'}
            >
              <Compass size={14} />
              <span>{isHi ? 'वास्तु शास्त्र' : 'Vastu Shastra'}</span>
            </button>

            <button
              type="button"
              className="av-medini-btn-secondary"
              onClick={() => void printMediniPublicationReport(`AV Medini — ${currentItem.labelEn}`)}
              title={isHi ? 'वर्तमान अनुभाग प्रिंट / PDF सहेजें' : 'Print / Save PDF of Active View'}
            >
              <Printer size={14} />
              <span>{isHi ? 'प्रिंट / PDF' : 'Print / PDF'}</span>
            </button>

            <button
              type="button"
              className="av-medini-btn-secondary"
              onClick={() => runUpdateCheck(true)}
              title={isHi ? 'ऐप अपडेट जांचें' : 'Check for App Updates'}
            >
              <Download size={14} />
              <span>{isHi ? 'अपडेट' : 'Update'}</span>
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
          </div>
        </header>
      )}

      {/* Body Layout: 7-Department Intelligence & Astrology Navigation + Active Canvas */}
      <div className="av-medini-body">
        {mobileNavOpen && (
          <div
            className="av-medini-drawer-backdrop"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
        )}
        <nav className={`av-medini-sidebar ${mobileNavOpen ? 'is-open' : ''}`} aria-label="AV Medini Navigation">
          <div className="av-medini-sidebar-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{isHi ? 'मेदिनी इंटेलिजेंस (7 विभाग)' : 'AV MEDINI PLATFORM (7 DEPTS)'}</span>
            {mobileNavOpen && (
              <button
                type="button"
                className="av-medini-pill"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close Menu"
              >
                <X size={12} />
              </button>
            )}
          </div>
          <div className="av-medini-nav-list">
            {MEDINI_DEPARTMENT_GROUPS.map((grp) => {
              const items = MEDINI_MENUS.filter((m) => m.group === grp.id && m.visibleInNav !== false);
              if (items.length === 0) return null;
              return (
                <div key={grp.id} className="av-medini-nav-group">
                  <div className="av-medini-nav-group-label">
                    {isHi ? grp.labelHi : grp.labelEn}
                  </div>
                  {items.map((item) => {
                    const isActive = item.id === activeMenu;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`av-medini-nav-item ${isActive ? 'is-active' : ''}`}
                        onClick={() => {
                          setActiveMenu(item.id);
                          setMobileNavOpen(false);
                        }}
                      >
                        {item.icon}
                        <span>{isHi ? item.labelHi : item.labelEn}</span>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </nav>

        <section className="av-medini-main" aria-label="AV Medini Workspace">
          {/* AstroFusion-style 5-Tab Core Navigation Bar */}
          <div
            className="av-medini-core-tabbar"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '6px',
              marginBottom: '12px',
              padding: '8px 10px',
              borderRadius: '10px',
              background: 'var(--bg-card, #ffffff)',
              border: '1px solid var(--border, #e2e8f0)',
            }}
          >
            {([
              { id: 'world-dashboard', en: '1. Map & Live Radar', hi: '1. मैप व लाइव रडार' },
              { id: 'country-analysis', en: '2. All Countries (114) & D1/D9', hi: '2. सभी देश (114) व कुंडली' },
              { id: 'country-predictions', en: '3. Daily / Monthly / Annual Predictions', hi: '3. दैनिक / मासिक / वार्षिक भविष्यफल' },
              { id: 'event-monitor', en: '4. Live News (RSS) & Event Charts', hi: '4. लाइव समाचार व घटना कुंडली' },
              { id: 'western-sbc', en: '5. Western Ingress + Sarvatobhadra', hi: '5. वेस्टर्न + सर्वतोभद्र चक्र' },
            ] as const).map((t) => (
              <button
                key={t.id}
                type="button"
                className={activeMenu === t.id ? 'av-medini-btn-primary' : 'av-medini-pill'}
                onClick={() => setActiveMenu(t.id)}
                style={{ fontSize: '12px' }}
              >
                {isHi ? t.hi : t.en}
              </button>
            ))}
          </div>

          {updateState?.hasUpdate && !updateModalOpen && (
            <div
              role="status"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                padding: '10px 14px',
                marginBottom: '12px',
                borderRadius: '10px',
                background: 'rgba(251, 191, 36, 0.16)',
                border: '1px solid rgba(251, 191, 36, 0.45)',
              }}
            >
              <span style={{ fontSize: '12.5px', fontWeight: 600 }}>
                {isHi
                  ? `नया ऐप अपडेट उपलब्ध: v${updateState.remote?.version} (Build ${updateState.remote?.buildCode})`
                  : `New app update available: v${updateState.remote?.version} (Build ${updateState.remote?.buildCode})`}
              </span>
              <button
                type="button"
                className="av-medini-pill is-active"
                onClick={() => setUpdateModalOpen(true)}
              >
                {isHi ? 'अभी अपडेट करें' : 'Update Now'}
              </button>
            </div>
          )}

          <UniversalCommandBar
            settings={mediniSettings}
            isHi={isHi}
            onNavigateMenu={(menuId) => setActiveMenu(menuId as MediniMenuId)}
            onSelectCountry={handleSelectCountry}
          />

          {(activeMenu === 'event-monitor' || activeMenu === 'accidents-intelligence') && (
            <MediniGlobalMonitorView
              settings={mediniSettings}
              isHi={isHi}
              initialFocusMode={activeMenu === 'accidents-intelligence' ? 'accidents_human' : 'all'}
            />
          )}

          {activeMenu === 'nav-varsh-cabinet' && (
            <MediniNavVarshView settings={mediniSettings} isHi={isHi} />
          )}

          {activeMenu === 'koorma-sudarshana' && (
            <MediniKoormaSudarshanaView settings={mediniSettings} isHi={isHi} />
          )}

          {activeMenu === 'country-predictions' && (
            <MediniGlobalPredictionsHub settings={mediniSettings} isHi={isHi} />
          )}

          {activeMenu === 'western-sbc' && (
            <MediniWesternAndSbcView settings={mediniSettings} isHi={isHi} />
          )}

          {activeMenu === 'oath-inaugurations' && (
            <MediniOathInaugurationView settings={mediniSettings} isHi={isHi} />
          )}

          {activeMenu === 'world-dashboard' && (
            <div className="av-medini-stack">
              <MediniWorldDashboard
                settings={mediniSettings}
                backendHealth={backendHealth}
                customCharts={customCharts}
                experimentalRules={experimentalRules}
                selectedContinent={selectedContinent}
                onSelectContinent={setSelectedContinent}
                onSelectCountry={handleSelectCountry}
                onNavigateMenu={(menuId) => setActiveMenu(menuId as MediniMenuId)}
                isHi={isHi}
              />
              <MediniChartConsole
                settings={mediniSettings}
                customCharts={customCharts}
                initialKind="mesha_sankranti"
                isHi={isHi}
              />
            </div>
          )}

          {(activeMenu === 'india-analysis' || activeMenu === 'country-analysis') && (
            <div className="av-medini-stack">
              <MediniCountryChartsView
                selectedCountryId={mediniSettings.selectedCountryId}
                customCharts={customCharts}
                onSelectCountry={handleSelectCountry}
                onAddCustomChart={(cand) => setCustomCharts(addCustomCountryChart(cand))}
                forceIndiaHeader={activeMenu === 'india-analysis'}
                isHi={isHi}
              />
              <MediniChartConsole
                settings={
                  activeMenu === 'india-analysis'
                    ? { ...mediniSettings, selectedCountryId: 'IN' }
                    : mediniSettings
                }
                customCharts={customCharts}
                initialKind="country_chart"
                isHi={isHi}
              />
            </div>
          )}

          {activeMenu === 'eclipse-planetary-events' && (
            <MediniEclipsesEventsView
              settings={mediniSettings}
              customCharts={customCharts}
              isHi={isHi}
            />
          )}

          {activeMenu === 'planetary-cycles' && (
            <MediniPlanetaryCyclesView
              settings={mediniSettings}
              customCharts={customCharts}
              isHi={isHi}
            />
          )}

          {activeMenu === 'regional-analysis' && (
            <div className="av-medini-stack">
              <MediniGeographyExplorer
                selectedCountryId={mediniSettings.selectedCountryId}
                onSelectCountry={handleSelectCountry}
                isHi={isHi}
              />
              <MediniChartConsole
                settings={mediniSettings}
                customCharts={customCharts}
                initialKind="regional_chart"
                isHi={isHi}
              />
            </div>
          )}

          {(activeMenu === 'global-events' || activeMenu === 'geopolitical') && (
            <MediniRuleAnalysisView
              mode={activeMenu}
              settings={mediniSettings}
              experimentalRules={experimentalRules}
              onSelectCountry={handleSelectCountry}
              isHi={isHi}
            />
          )}

          {activeMenu === 'classical-library' && (
            <MediniClassicalLibraryView
              experimentalRules={experimentalRules}
              onAddExperimentalRule={(rule) => setExperimentalRules(addExperimentalRule(rule))}
              isHi={isHi}
            />
          )}

          {activeMenu === 'economy-financial' && (
            <MediniEconomyComparisonView settings={mediniSettings} isHi={isHi} />
          )}

          {activeMenu === 'politics-hub' && (
            <MediniPoliticsView settings={mediniSettings} isHi={isHi} />
          )}

          {activeMenu === 'event-analyzer' && (
            <MediniEventAnalyzerView settings={mediniSettings} isHi={isHi} />
          )}

          {activeMenu === 'weather-agriculture' && (
            <MediniWeatherAgriComparisonView settings={mediniSettings} isHi={isHi} />
          )}

          {activeMenu === 'annual-monthly-forecast' && (
            <MediniForecastsView
              settings={mediniSettings}
              experimentalRules={experimentalRules}
              isHi={isHi}
            />
          )}

          {activeMenu === 'historical-events' && (
            <MediniHistoricalEventsView selectedCountryId={mediniSettings.selectedCountryId} isHi={isHi} />
          )}

          {activeMenu === 'prediction-verification' && (
            <MediniVerificationCenterView
              settings={mediniSettings}
              experimentalRules={experimentalRules}
              isHi={isHi}
            />
          )}

          {activeMenu === 'data-sources-settings' && (
            <MediniSettingsPanel
              settings={mediniSettings}
              backendHealth={backendHealth}
              onUpdateSettings={handleUpdateSettings}
              onReprobeBackend={() => {
                void probeMediniBackendHealth().then(setBackendHealth);
              }}
              isHi={isHi}
            />
          )}
        </section>
      </div>

      <AppUpdateModal
        open={updateModalOpen}
        onClose={() => setUpdateModalOpen(false)}
        updateState={updateState}
        checking={checkingUpdate}
        onRecheck={() => runUpdateCheck(true)}
      />
    </div>
  );
};

export default MediniApp;
