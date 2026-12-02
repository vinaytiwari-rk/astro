import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  BookOpen,
  Calendar,
  Compass,
  Database,
  Download,
  Globe,
  History,
  Landmark,
  Layers,
  MapPin,
  Moon,
  Printer,
  Sprout,
  Sun,
  TrendingUp,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { LANGUAGE_LABELS, type AppLanguage } from '../i18n/translations';
import { AppUpdateModal } from '../components/common/AppUpdateModal';
import { checkForAppUpdate, type UpdateCheckResult } from '../utils/appUpdater';
import { MediniChartConsole } from './components/MediniChartConsole';
import { MediniClassicalLibraryView } from './pages/MediniClassicalLibraryView';
import { MediniCountryChartsView } from './pages/MediniCountryChartsView';
import { MediniEclipsesEventsView } from './pages/MediniEclipsesEventsView';
import { MediniEconomyComparisonView } from './pages/MediniEconomyComparisonView';
import { MediniForecastsView } from './pages/MediniForecastsView';
import { MediniGeographyExplorer } from './pages/MediniGeographyExplorer';
import { MediniHistoricalEventsView } from './pages/MediniHistoricalEventsView';
import { MediniPlanetaryCyclesView } from './pages/MediniPlanetaryCyclesView';
import { MediniRuleAnalysisView } from './pages/MediniRuleAnalysisView';
import { MediniSettingsPanel } from './pages/MediniSettingsPanel';
import { MediniVerificationCenterView } from './pages/MediniVerificationCenterView';
import { MediniWeatherAgriComparisonView } from './pages/MediniWeatherAgriComparisonView';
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
  phaseTarget: string;
  icon: React.ReactNode;
}

export const MEDINI_MENUS: MediniNavItem[] = [
  { id: 'world-dashboard', labelEn: 'World Dashboard', labelHi: 'विश्व डैशबोर्ड', scopeSummary: 'Global & India overview, interactive map hierarchy, candidate charts & Samhita stats', phaseTarget: 'Active (Phase 3–5)', icon: <Globe size={15} /> },
  { id: 'global-events', labelEn: 'Global Events Analysis', labelHi: 'वैश्विक घटना विश्लेषण', scopeSummary: 'Classical rule audit over planetary cycles, eclipses & global regions', phaseTarget: 'Active (Phase 5 Rule Audit)', icon: <Layers size={15} /> },
  { id: 'india-analysis', labelEn: 'India Analysis', labelHi: 'भारत विश्लेषण', scopeSummary: 'India Independence (1947) & Republic (1950) candidate chart registry', phaseTarget: 'Active (Phase 3–4)', icon: <Landmark size={15} /> },
  { id: 'country-analysis', labelEn: 'Country-wise Analysis', labelHi: 'देश-वार विश्लेषण', scopeSummary: 'Global countries & multi-candidate foundation/constitution charts', phaseTarget: 'Active (Phase 3–4)', icon: <MapPin size={15} /> },
  { id: 'geopolitical', labelEn: 'Geopolitical Analysis', labelHi: 'भू-राजनीतिक विश्लेषण', scopeSummary: 'Classical Samhita indications audit alongside transparent contradictions', phaseTarget: 'Active (Phase 5 Rule Audit)', icon: <Compass size={15} /> },
  { id: 'economy-financial', labelEn: 'Economy & Financial Analysis', labelHi: 'अर्थव्यवस्था व वित्तीय विश्लेषण', scopeSummary: 'Commodities (Argha-Kanda) & official macroeconomic comparison', phaseTarget: 'Active (Phase 7)', icon: <TrendingUp size={15} /> },
  { id: 'weather-agriculture', labelEn: 'Weather & Agriculture', labelHi: 'मौसम व कृषि', scopeSummary: 'Samhita rainfall/crop rules compared vs IMD/NOAA datasets', phaseTarget: 'Active (Phase 7)', icon: <Sprout size={15} /> },
  { id: 'eclipse-planetary-events', labelEn: 'Eclipse & Planetary Events', labelHi: 'ग्रहण व खगोलीय घटनाएँ', scopeSummary: 'Solar/Lunar eclipses, Graha Yuddha, planetary rise/set & comets', phaseTarget: 'Active (Phase 4)', icon: <Sun size={15} /> },
  { id: 'planetary-cycles', labelEn: 'Planetary Cycles', labelHi: 'ग्रह चक्र', scopeSummary: 'Jupiter/Saturn cycles, Mesha & Monthly Sankranti, Samvatsara cycles', phaseTarget: 'Active (Phase 4)', icon: <Calendar size={15} /> },
  { id: 'regional-analysis', labelEn: 'Regional Analysis', labelHi: 'क्षेत्रीय विश्लेषण', scopeSummary: 'Continent, State/Province, District/County & Coastal/Border zones', phaseTarget: 'Active (Phase 3)', icon: <MapPin size={15} /> },
  { id: 'annual-monthly-forecast', labelEn: 'Annual & Monthly Forecast', labelHi: 'वार्षिक व मासिक पूर्वानुमान', scopeSummary: 'Structured immutable forecast snapshots & versioned revisions', phaseTarget: 'Active (Phase 8)', icon: <Calendar size={15} /> },
  { id: 'classical-library', labelEn: 'Classical Research Library', labelHi: 'शास्त्रीय ग्रंथ पुस्तकालय', scopeSummary: 'Verified Brihat Samhita & classical Samhita rule registry', phaseTarget: 'Active (Phase 3)', icon: <BookOpen size={15} /> },
  { id: 'historical-events', labelEn: 'Historical Event Research', labelHi: 'ऐतिहासिक घटना शोध', scopeSummary: 'Deduplicated historical event records & official scientific data feeds', phaseTarget: 'Active (Phase 6)', icon: <History size={15} /> },
  { id: 'prediction-verification', labelEn: 'Prediction Verification', labelHi: 'भविष्यवाणी सत्यापन केंद्र', scopeSummary: 'Immutable snapshots, outcomes (Match/Partial/Miss/False Positive) & backtests', phaseTarget: 'Active (Phase 9)', icon: <BarChart3 size={15} /> },
  { id: 'data-sources-settings', labelEn: 'Data Sources & Settings', labelHi: 'डेटा स्रोत व सेटिंग्स', scopeSummary: 'Medini ayanamsa/ephemeris config, official providers & schema status', phaseTarget: 'Active (Phase 3)', icon: <Database size={15} /> },
];

export interface MediniAppProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSwitchMode: (target: 'personal' | 'selector') => void;
}

/**
 * Independent AV Medini – World Astrology Application (Phase 3 Foundation).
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
    return () => window.clearTimeout(timer);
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

      {/* Body Layout: 15-Menu Sidebar + Active Module Canvas */}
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
        </main>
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
