import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { calculateChart } from './astro/calculator';
import type { BirthInput, CalcSettings, ChartStyle } from './astro/types';
import { shiftBirthInputTime } from './astro/workstationUtils';
import { OnlineJyotishHomePortal } from './components/OnlineJyotishHomePortal';
import { GlobalCommandPaletteModal } from './components/GlobalCommandPaletteModal';
import type { MarriageSubTab } from './components/marriage/AdvanceMarriageMatchingView';
import type { MuhurtaSectionId } from './components/onlinejyotish/MuhurtaPrashnaView';
import type { MuhurtaCategoryGroup, MuhurtaPurpose } from './astro/muhurtaFinder';
import type { AstroToolCategory } from './components/onlinejyotish/OnlineJyotishToolsView';
import type { SpecificCalculatorId } from './components/onlinejyotish/FortuneCalculatorsView';
import type { WorksheetId } from './components/workstation/workstationTypes';
import { AvDesktopWorkstationHeader } from './components/layout/AvDesktopWorkstationHeader';
import { AvMobileAppShell } from './components/layout/AvMobileAppShell';
import { useIsMobile } from './hooks/useIsMobile';
import { MobileAppHome } from './components/mobile/MobileAppHome';
import { MobileKundliScreen } from './components/mobile/MobileKundliScreen';
import { MobileSplashOverlay } from './components/mobile/MobileSplashOverlay';
import { ParasharaThemeProvider } from './theme/ParasharaThemeContext';
import { ProSidebarRail } from './components/layout/ProSidebarRail';
import { ViewErrorBoundary, type ErrorBoundaryDiagnostics } from './components/common/ViewErrorBoundary';
import { CosmicAliveBackdrop } from './components/common/CosmicAliveBackdrop';
import { useScrollReveal } from './hooks/useScrollReveal';
import { BugReportModal } from './components/common/BugReportModal';
import { AppUpdateModal } from './components/common/AppUpdateModal';
import { resolveAppBackAction } from './utils/androidBackHandler';
import { checkForAppUpdate, type UpdateCheckResult } from './utils/appUpdater';
import { notifyOtaBundleReady } from './utils/otaUpdater';
import { ParasharaExplorerModal } from './components/workstation/ParasharaExplorerModal';
import { ParasharaClassicalTextsModal } from './components/workstation/ParasharaClassicalTextsModal';
import { lazyWithRetry } from './utils/lazyWithRetry';

// Modals lazy-loaded on demand
const BirthEditorModal = lazyWithRetry(() => import('./components/BirthEditorModal').then(m => ({ default: m.BirthEditorModal })));
const KundaliBookletModal = lazyWithRetry(() => import('./components/KundaliBookletModal').then(m => ({ default: m.KundaliBookletModal })));
const SettingsModal = lazyWithRetry(() => import('./components/SettingsModal').then(m => ({ default: m.SettingsModal })));

// Asynchronously code-split all heavy views for lightning-fast initial load
const OnlineJyotishVedicHoroscopeView = lazyWithRetry(() => import('./components/onlinejyotish/OnlineJyotishVedicHoroscopeView').then(m => ({ default: m.OnlineJyotishVedicHoroscopeView })));
const OnlineJyotishKpView = lazyWithRetry(() => import('./components/onlinejyotish/OnlineJyotishKpView').then(m => ({ default: m.OnlineJyotishKpView })));
const AdvanceMarriageMatchingView = lazyWithRetry(() => import('./components/marriage/AdvanceMarriageMatchingView').then(m => ({ default: m.AdvanceMarriageMatchingView })));
const OnlineJyotishPanchangView = lazyWithRetry(() => import('./components/onlinejyotish/OnlineJyotishPanchangView').then(m => ({ default: m.OnlineJyotishPanchangView })));
const OnlineJyotishFestivalsView = lazyWithRetry(() => import('./components/onlinejyotish/OnlineJyotishFestivalsView').then(m => ({ default: m.OnlineJyotishFestivalsView })));
const OnlineJyotishToolsView = lazyWithRetry(() => import('./components/onlinejyotish/OnlineJyotishToolsView').then(m => ({ default: m.OnlineJyotishToolsView })));
const SadeSatiView = lazyWithRetry(() => import('./components/onlinejyotish/SadeSatiView'));
const JaiminiView = lazyWithRetry(() => import('./components/onlinejyotish/JaiminiView').then(m => ({ default: m.JaiminiView })));
const KPEnterpriseView = lazyWithRetry(() => import('./components/onlinejyotish/KPEnterpriseView').then(m => ({ default: m.KPEnterpriseView })));
const ProJyotishEnterpriseView = lazyWithRetry(() => import('./components/onlinejyotish/ProJyotishEnterpriseView').then(m => ({ default: m.ProJyotishEnterpriseView })));
const PremiumPredictiveSuiteView = lazyWithRetry(() => import('./components/predictions/PremiumPredictiveSuiteView').then(m => ({ default: m.PremiumPredictiveSuiteView })));
const ProgenyMuhurtaView = lazyWithRetry(() => import('./components/onlinejyotish/ProgenyMuhurtaView').then(m => ({ default: m.ProgenyMuhurtaView })));
const Enterprise22PredictorsView = lazyWithRetry(() => import('./components/predictions/Enterprise22PredictorsView').then(m => ({ default: m.Enterprise22PredictorsView })));
const PremiumProSuite2View = lazyWithRetry(() => import('./components/onlinejyotish/PremiumProSuite2View').then(m => ({ default: m.PremiumProSuite2View })));
const UnifiedProStudioView = lazyWithRetry(() => import('./components/onlinejyotish/UnifiedProStudioView').then(m => ({ default: m.UnifiedProStudioView })));
const MedicalAstrologyView = lazyWithRetry(() => import('./components/onlinejyotish/MedicalAstrologyView').then(m => ({ default: m.MedicalAstrologyView })));
const SynastryBTRView = lazyWithRetry(() => import('./components/onlinejyotish/SynastryBTRView').then(m => ({ default: m.SynastryBTRView })));
const MuhurtaPrashnaView = lazyWithRetry(() => import('./components/onlinejyotish/MuhurtaPrashnaView').then(m => ({ default: m.MuhurtaPrashnaView })));
const HolisticRemediesView = lazyWithRetry(() => import('./components/onlinejyotish/HolisticRemediesView').then(m => ({ default: m.HolisticRemediesView })));
const DualTransitWheelView = lazyWithRetry(() => import('./components/onlinejyotish/DualTransitWheelView').then(m => ({ default: m.DualTransitWheelView })));
const SarvatobhadraChakraView = lazyWithRetry(() => import('./components/onlinejyotish/SarvatobhadraChakraView').then(m => ({ default: m.SarvatobhadraChakraView })));
const LalKitabView = lazyWithRetry(() => import('./components/onlinejyotish/LalKitabView').then(m => ({ default: m.LalKitabView })));
const SplitStudioWorkstationView = lazyWithRetry(() => import('./components/onlinejyotish/SplitStudioWorkstationView').then(m => ({ default: m.SplitStudioWorkstationView })));
const MultiDashaMatrixView = lazyWithRetry(() => import('./components/onlinejyotish/MultiDashaMatrixView').then(m => ({ default: m.MultiDashaMatrixView })));
const SudarshanaChakraView = lazyWithRetry(() => import('./components/onlinejyotish/SudarshanaChakraView').then(m => ({ default: m.SudarshanaChakraView })));
const ClientConsultationDiaryView = lazyWithRetry(() => import('./components/onlinejyotish/ClientConsultationDiaryView').then(m => ({ default: m.ClientConsultationDiaryView })));
const ActualLifeEventsDiary = lazyWithRetry(() => import('./components/mobile/ActualLifeEventsDiary').then(m => ({ default: m.ActualLifeEventsDiary })));
const TransitCalendar365View = lazyWithRetry(() => import('./components/onlinejyotish/TransitCalendar365View').then(m => ({ default: m.TransitCalendar365View })));
const FinancialAstrologyView = lazyWithRetry(() => import('./components/onlinejyotish/FinancialAstrologyView').then(m => ({ default: m.FinancialAstrologyView })));
const SamudrikaShastraView = lazyWithRetry(() => import('./components/onlinejyotish/SamudrikaShastraView').then(m => ({ default: m.SamudrikaShastraView })));
const AstrocartographyView = lazyWithRetry(() => import('./components/onlinejyotish/AstrocartographyView').then(m => ({ default: m.AstrocartographyView })));
const AstroVastuApp = lazyWithRetry(() => import('./vastu/AstroVastuApp').then(m => ({ default: m.AstroVastuApp })));
const MediniApp = lazyWithRetry(() => import('./medini/MediniApp').then(m => ({ default: m.MediniApp })));
const CelebrityTwinView = lazyWithRetry(() => import('./components/onlinejyotish/CelebrityTwinView').then(m => ({ default: m.CelebrityTwinView })));
const EasternAndPrashnaView = lazyWithRetry(() => import('./components/onlinejyotish/EasternAndPrashnaView').then(m => ({ default: m.EasternAndPrashnaView })));
const HumanDesignView = lazyWithRetry(() => import('./components/onlinejyotish/HumanDesignView').then(m => ({ default: m.HumanDesignView })));
const VarshaphalaView = lazyWithRetry(() => import('./components/onlinejyotish/VarshaphalaView').then(m => ({ default: m.VarshaphalaView })));
const WesternAstrologyView = lazyWithRetry(() => import('./components/WesternAstrologyView').then(m => ({ default: m.WesternAstrologyView })));
const AstroSeekSuiteView = lazyWithRetry(() => import('./components/AstroSeekSuiteView').then(m => ({ default: m.AstroSeekSuiteView })));
const VargasView = lazyWithRetry(() => import('./components/VargasView').then(m => ({ default: m.VargasView })));
const LifeDossierView = lazyWithRetry(() => import('./components/LifeDossierView').then(m => ({ default: m.LifeDossierView })));
const PredictionsView = lazyWithRetry(() => import('./components/PredictionsView').then(m => ({ default: m.PredictionsView })));
const LifeEventTimingView = lazyWithRetry(() => import('./components/predictions/LifeEventTimingView').then(m => ({ default: m.LifeEventTimingView })));
const ClassicalDoshasView = lazyWithRetry(() => import('./components/predictions/ClassicalDoshasView').then(m => ({ default: m.ClassicalDoshasView })));
const DashaMatrix81View = lazyWithRetry(() => import('./components/predictions/DashaMatrix81View').then(m => ({ default: m.DashaMatrix81View })));
const KotaAndAyurdayaView = lazyWithRetry(() => import('./components/predictions/KotaAndAyurdayaView').then(m => ({ default: m.KotaAndAyurdayaView })));
const FortuneCalculatorsView = lazyWithRetry(() => import('./components/onlinejyotish/FortuneCalculatorsView').then(m => ({ default: m.FortuneCalculatorsView })));
const InteractivePalmistryView = lazyWithRetry(() => import('./components/onlinejyotish/InteractivePalmistryView').then(m => ({ default: m.InteractivePalmistryView })));
const GraphologyView = lazyWithRetry(() => import('./components/onlinejyotish/GraphologyView').then(m => ({ default: m.GraphologyView })));
const NumerologyView = lazyWithRetry(() => import('./components/onlinejyotish/NumerologyView').then(m => ({ default: m.NumerologyView })));
const AstroSageToolsView = lazyWithRetry(() => import('./components/AstroSageToolsView').then(m => ({ default: m.AstroSageToolsView })));
const CalculationsDossierView = lazyWithRetry(() => import('./components/CalculationsDossierView').then(m => ({ default: m.CalculationsDossierView })));
const PrasnaMargaWorkstationPanel = lazyWithRetry(() => import('./components/predictions/PrasnaMargaWorkstationPanel').then(m => ({ default: m.PrasnaMargaWorkstationPanel })));
const ParasharaKalaWorkstationPanel = lazyWithRetry(() => import('./components/predictions/ParasharaKalaWorkstationPanel').then(m => ({ default: m.ParasharaKalaWorkstationPanel })));
const AvAstroVibeWorkstation = lazyWithRetry(() => import('./components/workstation/AvAstroVibeWorkstation').then(m => ({ default: m.AvAstroVibeWorkstation })));
const PlanetaryRelationshipExplorerView = lazyWithRetry(() => import('./components/research/PlanetaryRelationshipExplorerView').then(m => ({ default: m.PlanetaryRelationshipExplorerView })));
const CombinedEventPredictionView = lazyWithRetry(() => import('./components/research/CombinedEventPredictionView').then(m => ({ default: m.CombinedEventPredictionView })));
const LifeEventsResearchLabView = lazyWithRetry(() => import('./components/research/LifeEventsResearchLabView').then(m => ({ default: m.LifeEventsResearchLabView })));
const ClassicalTextLibraryView = lazyWithRetry(() => import('./components/research/ClassicalTextLibraryView').then(m => ({ default: m.ClassicalTextLibraryView })));
const RuleTestingCentreView = lazyWithRetry(() => import('./components/research/RuleTestingCentreView').then(m => ({ default: m.RuleTestingCentreView })));
const DashaTransitLabView = lazyWithRetry(() => import('./components/research/DashaTransitLabView').then(m => ({ default: m.DashaTransitLabView })));
const MuhurtaResearchCentreView = lazyWithRetry(() => import('./components/research/MuhurtaResearchCentreView').then(m => ({ default: m.MuhurtaResearchCentreView })));
const MatchingResearchLabView = lazyWithRetry(() => import('./components/research/MatchingResearchLabView').then(m => ({ default: m.MatchingResearchLabView })));
const KundliComparisonView = lazyWithRetry(() => import('./components/research/KundliComparisonView').then(m => ({ default: m.KundliComparisonView })));
const CalculationAuditView = lazyWithRetry(() => import('./components/research/CalculationAuditView').then(m => ({ default: m.CalculationAuditView })));
const BackupRestoreModal = lazyWithRetry(() => import('./components/BackupRestoreModal').then(m => ({ default: m.BackupRestoreModal })));
import { MobileNavDrawer } from './components/layout/MobileNavDrawer';
import {
  createNewNativeDraft,
  DEFAULT_SETTINGS,
} from './data/cities';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { type AppLanguage, LANGUAGE_LABELS } from './i18n/translations';

const STORAGE_PROFILES_KEY = 'jyotish_hora_profiles_v1';
const STORAGE_ACTIVE_KEY = 'jyotish_hora_active_v1';
const STORAGE_SETTINGS_KEY = 'jyotish_hora_settings_v1';
const STORAGE_THEME_KEY = 'jyotish_hora_theme_v1';
const STORAGE_LANG_KEY = 'jyotish_hora_lang_v1';

export const DEFAULT_USER_PROFILE: BirthInput = {
  id: 'user-profile-default',
  name: 'जातक',
  gender: 'male',
  date: '2000-01-01',
  time: '12:00:00',
  city: 'New Delhi',
  country: 'India',
  latitude: 28.6139,
  longitude: 77.209,
  timezone: 'Asia/Kolkata',
  notes: 'Default native profile',
};

const DISALLOWED_PROFILE_PATTERNS = [
  'einstein',
  'vivekanand',
  'tagore',
  'aarav sharma',
  'sample native',
  'sample-vivekananda',
  'sample-einstein',
  'sample-tagore',
  'sample-partner-1998',
  'sample-new-delhi-modern',
];

export function filterOutDisallowedProfiles(list: BirthInput[]): BirthInput[] {
  return list.filter((p) => {
    if (!p) return false;
    const idLower = (p.id || '').toLowerCase();
    const nameLower = (p.name || '').toLowerCase();
    return !DISALLOWED_PROFILE_PATTERNS.some(
      (pattern) => idLower.includes(pattern) || nameLower.includes(pattern)
    );
  });
}

function loadStoredProfiles(): BirthInput[] {
  try {
    const raw = localStorage.getItem(STORAGE_PROFILES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const clean = filterOutDisallowedProfiles(parsed);
        if (clean.length > 0) {
          try {
            localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(clean));
          } catch {
            // ignore
          }
          return clean;
        }
      }
    }
  } catch {
    // ignore storage errors
  }
  const fallback = [DEFAULT_USER_PROFILE];
  try {
    localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(fallback));
  } catch {
    // ignore
  }
  return fallback;
}

function loadStoredSettings(): CalcSettings {
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return DEFAULT_SETTINGS;
}

const ViewLoadingFallback: React.FC = () => {
  const { t, lang } = useLanguage();
  return (
    <div className="av-drik-inline-loader" role="status" aria-live="polite">
      <div className="av-drik-loader-card">
        <div className="av-splash-emblem-wrap is-compact">
          <div className="av-splash-orbit-ring" />
          <div className="av-splash-logo-halo is-compact">
            <img src="/logo.png" alt="AV Astro Vibe" className="av-splash-logo" />
          </div>
        </div>
        <div className="av-loader-label">{t.loadingModule}</div>
        <div className="av-splash-loader-track is-compact">
          <div className="av-splash-loader-bar" />
        </div>
        <span className="av-loader-sub">
          {lang === 'hi' ? 'सटीक पंचांग व ग्रह गणना तैयार हो रही है…' : 'Calculating Live Planetary & Panchang Data…'}
        </span>
      </div>
    </div>
  );
};

export interface AppProps {
  onSwitchMode?: (target: 'world' | 'vastu' | 'selector') => void;
  externalTheme?: 'light' | 'dark';
  onExternalThemeChange?: (next: 'light' | 'dark') => void;
  externalLanguage?: AppLanguage;
  onExternalLanguageChange?: (next: AppLanguage) => void;
}

export function App({
  onSwitchMode,
  externalTheme,
  onExternalThemeChange,
  externalLanguage,
  onExternalLanguageChange,
}: AppProps = {}) {
  const [profiles, setProfiles] = useState<BirthInput[]>(loadStoredProfiles);
  const [activeId, setActiveId] = useState<string>(() => {
    const stored = localStorage.getItem(STORAGE_ACTIVE_KEY);
    const list = loadStoredProfiles();
    if (stored && list.some((p) => p.id === stored)) return stored;
    return list[0]?.id || DEFAULT_USER_PROFILE.id;
  });
  const [settings, setSettings] = useState<CalcSettings>(loadStoredSettings);
  const theme = 'light' as const;

  const isMobile = useIsMobile();

  // Unified entry: both desktop and mobile start cleanly on the flagship Home portal unless hash overrides
  const [currentView, setCurrentView] = useState<string>('home');
  const [activeWorksheet, setActiveWorksheet] = useState<WorksheetId>('main');
  const viewHistoryRef = useRef<string[]>([]);
  useScrollReveal(`${currentView}-${activeWorksheet}`);
  const [rectifySeconds, setRectifySeconds] = useState<number>(0);
  const [workstationSubTab, setWorkstationSubTab] = useState<string>('1');
  const [predictionsSubTab, setPredictionsSubTab] = useState<string>('parashara_interpretations');
  const [marriageSubTab, setMarriageSubTab] = useState<MarriageSubTab>('ashtakoota');
  const [muhurtaSubTab, setMuhurtaSubTab] = useState<MuhurtaSectionId>('vivah');
  const [muhurtaCategory, setMuhurtaCategory] = useState<MuhurtaCategoryGroup>('sanskaras');
  const [muhurtaPurpose, setMuhurtaPurpose] = useState<MuhurtaPurpose>('namkaran');
  const [fortuneCalcSubTab, setFortuneCalcSubTab] = useState<SpecificCalculatorId>('overview');
  const [requestedVarga, setRequestedVarga] = useState<{ id?: string; nonce: number } | undefined>(undefined);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [updateModalOpen, setUpdateModalOpen] = useState(false);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateState, setUpdateState] = useState<UpdateCheckResult | null>(null);
  const [bugReportOpen, setBugReportOpen] = useState(false);
  const [bugDiagnostics, setBugDiagnostics] = useState<ErrorBoundaryDiagnostics | null>(null);
  const [backupRestoreOpen, setBackupRestoreOpen] = useState(false);

  const lastUpdateCheckRef = useRef<number>(0);

  const runUpdateCheck = async (openModal = false) => {
    if (openModal) setUpdateModalOpen(true);
    setCheckingUpdate(true);
    lastUpdateCheckRef.current = Date.now();
    const res = await checkForAppUpdate();
    setUpdateState(res);
    setCheckingUpdate(false);
    if (res.hasUpdate) {
      setUpdateModalOpen(true);
    }
  };

  useEffect(() => {
    void notifyOtaBundleReady();
    const timer = window.setTimeout(() => {
      void runUpdateCheck(false);
    }, 1500);

    const checkOnResume = () => {
      if (document.visibilityState === 'visible') {
        const elapsed = Date.now() - lastUpdateCheckRef.current;
        if (elapsed >= 10 * 60 * 1000) {
          void runUpdateCheck(false);
        }
      }
    };

    document.addEventListener('visibilitychange', checkOnResume);
    window.addEventListener('focus', checkOnResume);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', checkOnResume);
      window.removeEventListener('focus', checkOnResume);
    };
  }, []);

  const [internalLanguage, setInternalLanguage] = useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      if (saved && saved in LANGUAGE_LABELS) {
        return saved as AppLanguage;
      }
      return 'en';
    } catch {
      return 'en';
    }
  });
  const language: AppLanguage = externalLanguage ?? internalLanguage;

  const handleSetLanguage = useCallback(
    (next: AppLanguage) => {
      try {
        localStorage.setItem(STORAGE_LANG_KEY, next);
      } catch {
        // ignore
      }
      setInternalLanguage(next);
      onExternalLanguageChange?.(next);
    },
    [onExternalLanguageChange]
  );

  const [editorOpen, setEditorOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [bookletOpen, setBookletOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [classicalModalOpen, setClassicalModalOpen] = useState(false);
  const [explorerModal, setExplorerModal] = useState<{ open: boolean; tab: 'graha' | 'bhava' }>({
    open: false,
    tab: 'graha',
  });

  useEffect(() => {
    if (document.documentElement.getAttribute('data-theme') !== 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    }
    if (document.documentElement.getAttribute('data-pl-palette') !== 'parchment') {
      document.documentElement.setAttribute('data-pl-palette', 'parchment');
    }
    try { localStorage.setItem(STORAGE_THEME_KEY, 'light'); } catch { /* ignore */ }
  }, []);

  // Global Ctrl + K and F1..F8 Worksheet Shortcuts
  useEffect(() => {
    const fKeyMap: Record<string, WorksheetId> = {
      F1: 'main',
      F2: 'vargas',
      F3: 'strengths',
      F4: 'dashas',
      F5: 'transits',
      F6: 'yogas_research',
      F7: 'matchmaking',
      F8: 'oracle',
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
        return;
      }
      if (fKeyMap[e.key]) {
        e.preventDefault();
        setCurrentView('workstation');
        setActiveWorksheet(fKeyMap[e.key]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(profiles));
      localStorage.setItem(STORAGE_ACTIVE_KEY, activeId);
    } catch {
      // ignore
    }
  }, [profiles, activeId]);

  useEffect(() => {
    try {
      const existingRaw = localStorage.getItem(STORAGE_SETTINGS_KEY);
      const existing = existingRaw ? (JSON.parse(existingRaw) as Record<string, unknown>) : {};
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify({ ...existing, ...settings }));
    } catch {
      // ignore
    }
  }, [settings]);

  useEffect(() => {
    const onOpenBooklet = () => setBookletOpen(true);
    window.addEventListener('jyotish:open-booklet', onOpenBooklet);
    return () => window.removeEventListener('jyotish:open-booklet', onOpenBooklet);
  }, []);

  const activeInput = useMemo(
    () => profiles.find((p) => p.id === activeId) || profiles[0],
    [profiles, activeId]
  );

  useEffect(() => {
    setRectifySeconds(0);
  }, [activeInput.id, activeInput.date, activeInput.time]);

  const liveInput = useMemo(
    () => (rectifySeconds === 0 ? activeInput : shiftBirthInputTime(activeInput, rectifySeconds)),
    [activeInput, rectifySeconds]
  );

  const chart = useMemo(
    () => calculateChart(liveInput, settings),
    [liveInput, settings]
  );

  const handleGoBack = useCallback(() => {
    setDrawerOpen(false);
    const prev = viewHistoryRef.current.pop();
    const target = prev && prev !== currentView ? prev : 'home';
    setCurrentView(target);
    try {
      window.scrollTo({ top: 0, behavior: 'auto' });
      if (window.location.hash !== `#${target}`) {
        window.location.hash = target;
      }
    } catch {
      // ignore
    }
  }, [currentView]);

  // Central Navigation Dispatcher
  const navigateTo = (view: string, sub?: string) => {
    setDrawerOpen(false);
    if (isMobile && view === 'split-studio') {
      view = 'vedic-horoscope';
    }
    const pushHistory = (nextView: string) => {
      if (nextView && nextView !== currentView) {
        const stack = viewHistoryRef.current;
        if (stack[stack.length - 1] !== currentView) {
          stack.push(currentView);
          if (stack.length > 25) stack.shift();
        }
      }
    };
    if (view === 'free-pdf' || view === 'booklet' || view === 'pdf') {
      setBookletOpen(true);
      return;
    }
    if (view === 'classical-texts' || (view === 'workstation' && sub === 'classical_texts')) {
      setClassicalModalOpen(true);
      return;
    }
    if (view === 'vargas') {
      pushHistory('vargas');
      setCurrentView('vargas');
      setRequestedVarga({ id: sub || 'D9', nonce: Date.now() });
      try {
        window.scrollTo({ top: 0, behavior: 'auto' });
        const nextHash = sub ? `vargas/${sub}` : 'vargas';
        if (window.location.hash !== `#${nextHash}`) window.location.hash = nextHash;
      } catch {
        // ignore
      }
      return;
    }

    if (view === 'workstation') {
      pushHistory('workstation');
      setCurrentView('workstation');
      if (sub) {
        const wsIds: WorksheetId[] = [
          'main', 'vargas', 'strengths', 'dashas', 'transits',
          'yogas_research', 'matchmaking', 'oracle',
        ];
        if (wsIds.includes(sub as WorksheetId)) {
          setActiveWorksheet(sub as WorksheetId);
        }
      }
      try {
        window.scrollTo({ top: 0, behavior: 'auto' });
        const nextHash = sub ? `workstation/${sub}` : 'workstation';
        if (window.location.hash !== `#${nextHash}`) {
          window.location.hash = nextHash;
        }
      } catch {
        // ignore
      }
      return;
    }

    let target = view;
    if (
      view === 'predictions' ||
      view === 'general-prediction' ||
      view === 'planet-wise-prediction' ||
      view === 'planets-prediction' ||
      view === 'ascendant-wise-prediction' ||
      view === 'house-wise-prediction' ||
      view === 'bhava-wise-prediction' ||
      view === 'sambhavit' ||
      view === 'sambhavit-falkathan' ||
      view === 'falkathan' ||
      view === 'dasha-predictions'
    ) {
      target = 'predictions';
      const legacySub =
        view === 'planet-wise-prediction' || view === 'planets-prediction' || view === 'ascendant-wise-prediction'
          ? 'ascendantWise'
          : view === 'house-wise-prediction' || view === 'bhava-wise-prediction'
            ? 'houseWise'
            : view === 'dasha-predictions'
              ? 'dashaWise'
              : view === 'general-prediction' || view === 'sambhavit' || view === 'sambhavit-falkathan' || view === 'falkathan'
                ? 'deep_life'
                : undefined;
      const resolvedSub = sub || legacySub;
      if (resolvedSub) {
        setPredictionsSubTab(resolvedSub);
      }
    } else if (view === 'tools') {
      target = sub && ['ashtakavarga', 'shadbala', 'transit-today', 'baby-names', 'gemstones', 'choghadiya'].includes(sub)
        ? sub
        : 'ashtakavarga';
    } else if (view === 'dasha' || view === 'dashas') {
      target = 'multi-dasha';
    } else if (view === 'daily-rashifal') {
      target = 'rashifal';
    } else if (view === 'kp' || view === 'kp-horoscope') {
      target = 'kp-horoscope';
    } else if (view === 'matching' || view === 'marriage-matching' || view === 'kundali-milan' || view === 'match') {
      target = 'marriage-matching';
      if (sub && ['ashtakoota', 'dashakoota', 'dosha-parihara', 'tribala-pooja', 'muhurta', 'synastry-d9'].includes(sub)) {
        setMarriageSubTab(sub as MarriageSubTab);
      }
    } else if (view === 'panchang' || view === 'daily-panchanga' || view === 'daily-panchang') {
      target = 'daily-panchanga';
    } else if (
      view === 'muhurta' ||
      view === 'astrosage-tools' ||
      view === 'vivah' ||
      view === 'griha-pravesh' ||
      view === 'vahan' ||
      view === 'vehicle-purchase' ||
      view === 'property-purchase' ||
      view === 'abhijit' ||
      view === 'do-ghati' ||
      view === 'lagna-table' ||
      view === 'hora' ||
      view === 'shubha-horai' ||
      view === 'panchaka-rahita' ||
      view === 'jain-pachchakkhan' ||
      view === 'pancha-pakshi'
    ) {
      if (sub === 'calendars') {
        target = 'festivals';
      } else {
        target = 'muhurta';
        const secMap: Record<string, MuhurtaSectionId> = {
          vivah: 'vivah',
          marriage: 'vivah',
          'griha-pravesh': 'griha_pravesh',
          griha_pravesh: 'griha_pravesh',
          vahan: 'vehicle',
          vehicle: 'vehicle',
          'vehicle-purchase': 'vehicle',
          property: 'property',
          'property-purchase': 'property',
          abhijit: 'abhijit',
          choghadiya: 'choghadiya',
          'do-ghati': 'do_ghati',
          do_ghati: 'do_ghati',
          lagna: 'lagna',
          'lagna-table': 'lagna',
          hora: 'hora',
          'shubha-horai': 'hora',
          'panchaka-rahita': 'panchaka_rahita',
          panchaka_rahita: 'panchaka_rahita',
          'jain-pachchakkhan': 'jain_pachchakkhan',
          jain_pachchakkhan: 'jain_pachchakkhan',
          'pancha-pakshi': 'pancha_pakshi',
          pancha_pakshi: 'pancha_pakshi',
          all_spheres: 'all_spheres',
          'all-spheres': 'all_spheres',
        };
        const catMap: Record<string, { cat: MuhurtaCategoryGroup; purpose: MuhurtaPurpose }> = {
          sanskaras: { cat: 'sanskaras', purpose: 'namkaran' },
          politics: { cat: 'politics_governance', purpose: 'election_nomination' },
          election: { cat: 'politics_governance', purpose: 'election_nomination' },
          oath: { cat: 'politics_governance', purpose: 'oath_taking' },
          media: { cat: 'cinema_media_tech', purpose: 'film_mahurat' },
          cinema: { cat: 'cinema_media_tech', purpose: 'film_mahurat' },
          tech: { cat: 'cinema_media_tech', purpose: 'media_tech_launch' },
          business: { cat: 'business_assets', purpose: 'business' },
          debt: { cat: 'business_assets', purpose: 'karz_mukti' },
          karz_mukti: { cat: 'business_assets', purpose: 'karz_mukti' },
          vastu: { cat: 'vastu_construction', purpose: 'bhoomi_pujan' },
          agriculture: { cat: 'agriculture_health', purpose: 'agriculture_plowing' },
          health: { cat: 'agriculture_health', purpose: 'surgery' },
          surgery: { cat: 'agriculture_health', purpose: 'surgery' },
          education: { cat: 'education_career_travel', purpose: 'job_joining' },
          travel: { cat: 'education_career_travel', purpose: 'travel' },
        };
        if (sub && catMap[sub]) {
          setMuhurtaCategory(catMap[sub].cat);
          setMuhurtaPurpose(catMap[sub].purpose);
          setMuhurtaSubTab('all_spheres');
        } else {
          const resolved = (sub && secMap[sub]) || secMap[view] || 'vivah';
          setMuhurtaSubTab(resolved);
        }
      }
    } else if (view === 'sbc') {
      target = 'sarvatobhadra';
    } else if (view === 'kota-chakra') {
      target = 'kota-ayurdaya';
    } else if (view === 'doshas') {
      target = 'classical-doshas';
    } else if (view === 'compatibility') {
      target = 'synastry';
    } else if (view === 'diary') {
      target = 'client-diary';
    } else if (view === 'ephemeris') {
      target = 'calculations';
    } else if (view === 'strength') {
      target = 'shadbala';
    } else if (view === 'transits') {
      target = 'transit-today';
    } else if (view === 'vargas') {
      setCurrentView('workstation');
      setActiveWorksheet('vargas');
      return;
    } else if (view === 'branches') {
      setCurrentView('workstation');
      return;
    } else if (view === 'basics' || view === 'hub') {
      target = 'home';
    } else if (view === 'vedic' || view === 'vedic-horoscope' || view === 'janam-kundli' || view === 'kundli') {
      target = 'vedic-horoscope';
    } else if (view === 'calculations' || view === 'astrological-calculations') {
      target = 'calculations';
    } else if (view === 'eastern-prashna' || view === 'bazi' || view === 'ziwei' || view === 'iching' || view === 'flying-star' || view === 'ashtamangala') {
      target = view;
    } else if (view === 'beeja-kshetra') {
      target = 'beeja-kshetra';
    } else if (view === 'festivals' || view === 'festival-calendar') {
      target = 'festivals';
    } else if (view === 'vastu' || view === 'vaastu' || view === 'vastu-shastra' || view === 'vastu-chakra' || view === 'astro-vastu') {
      target = 'astro-vastu';
    } else if (view === 'world' || view === 'mundane' || view === 'medini') {
      target = 'medini';
    } else if (view === 'love-calculator' || view === 'love-percentage') {
      target = 'fortune-calculators';
      setFortuneCalcSubTab('love_calculator');
    } else if (view === 'marriage-calculator' || view === 'marriage-timing') {
      target = 'fortune-calculators';
      setFortuneCalcSubTab('marriage_timing');
    } else if (view === 'partner-initials' || view === 'spouse-initials') {
      target = 'fortune-calculators';
      setFortuneCalcSubTab('partner_initials');
    } else if (view === 'soulmate-calculator' || view === 'karmic-bond') {
      target = 'fortune-calculators';
      setFortuneCalcSubTab('karmic_soul_bond');
    } else if (view === 'ayurdaya-calculator' || view === 'longevity-calculator') {
      target = 'fortune-calculators';
      setFortuneCalcSubTab('ayurdaya_class');
    } else if (view === 'fortune-calculators') {
      target = 'fortune-calculators';
      if (sub) {
        setFortuneCalcSubTab(sub as SpecificCalculatorId);
      }
    }

    const validRenderedViews = new Set([
      'home', 'vedic-horoscope', 'calculations', 'kp-horoscope', 'marriage-matching',
      'daily-panchanga', 'predictions', 'dossier', 'life-dossier', 'festivals',
      'ashtakavarga', 'shadbala', 'transit-today', 'baby-names', 'gemstones', 'choghadiya',
      'sade-sati', 'jaimini', 'varshaphala', 'kp-enterprise', 'medical-astrology',
      'beeja-kshetra', 'synastry', 'btr', 'muhurta', 'nadi',
      'holistic-remedies', 'remedies', 'dual-transit', 'transit-wheel', 'sarvatobhadra',
      'lal-kitab', 'split-studio', 'multi-chart', 'multi-dasha', 'dasha', 'dashas',
      'sudarshana', 'client-diary', 'actual-life-diary', 'transit-calendar', 'financial-astrology',
      'samudrika-shastra', 'astrocartography', 'celebrity-twins', 'human-design',
      'western-astrology', 'astro-seek-suite', 'global-pro-suite', 'vargas', 'life-event-timing', 'classical-doshas', 'dasha-matrix-81',
      'kota-ayurdaya', 'fortune-calculators', 'interactive-palmistry', 'graphology', 'numerology',
      'rashifal', 'astro_tools', 'parashara-workstation', 'software-suite', 'workstation',
      'relationship-explorer', 'event-intelligence', 'timing-research-lab', 'classical-library', 'rule-testing-centre',
      'dasha-transit-lab', 'muhurta-research-centre', 'matching-research-lab',
      'kundli-comparison', 'calculation-audit',
      'eastern-prashna', 'bazi', 'ziwei', 'iching', 'flying-star', 'ashtamangala', 'pro-enterprise', 'premium-predictive', 'progeny-muhurta', 'pro-22-predictors', 'premium-pro-suite-2', 'pro-studio', 'astro-vastu', 'medini',
    ]);
    if (!validRenderedViews.has(target)) {
      target = 'home';
    }

    pushHistory(target);
    setCurrentView(target);
    if (sub) setWorkstationSubTab(sub);
    try {
      window.scrollTo({ top: 0, behavior: 'auto' });
      const nextHash = sub ? `${target}/${sub}` : target;
      if (window.location.hash !== `#${nextHash}`) {
        window.location.hash = nextHash;
      }
    } catch {
      // ignore
    }
  };

  const navigateToRef = useRef(navigateTo);
  useEffect(() => {
    navigateToRef.current = navigateTo;
  });

  useEffect(() => {
    const applyHash = () => {
      const raw = window.location.hash.replace(/^#\/?/, '').trim();
      const low = raw.toLowerCase();
      if (!raw || low === 'mode-selector' || low === 'select-mode') {
        return;
      }
      if (low === 'medini' || low.startsWith('medini/')) {
        setCurrentView('medini');
        return;
      }
      if (low === 'vastu' || low.startsWith('vastu/') || low === 'astro-vastu') {
        setCurrentView('astro-vastu');
        return;
      }
      const [viewPart, subPart] = raw.split(/[?/]/);
      const subParam = subPart ? subPart.replace(/^sub=/, '') : undefined;
      navigateToRef.current(viewPart, subParam);
    };
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, []);

  const androidBackRef = useRef<() => 'handled' | 'exit'>(() => 'exit');
  useEffect(() => {
    androidBackRef.current = () => {
      const hasOpenModal =
        isCommandPaletteOpen ||
        updateModalOpen ||
        bugReportOpen ||
        backupRestoreOpen ||
        editorOpen ||
        settingsOpen ||
        bookletOpen ||
        classicalModalOpen ||
        drawerOpen;

      return resolveAppBackAction({
        hasOpenModal,
        hasDomDialog: Boolean(document.querySelector('[role="dialog"], .av-modal-backdrop')),
        hasHistory: viewHistoryRef.current.length > 0,
        currentView,
        closeTopModal: () => {
          if (isCommandPaletteOpen) setIsCommandPaletteOpen(false);
          else if (updateModalOpen) setUpdateModalOpen(false);
          else if (bugReportOpen) setBugReportOpen(false);
          else if (backupRestoreOpen) setBackupRestoreOpen(false);
          else if (editorOpen) setEditorOpen(false);
          else if (settingsOpen) setSettingsOpen(false);
          else if (bookletOpen) setBookletOpen(false);
          else if (classicalModalOpen) setClassicalModalOpen(false);
          else if (drawerOpen) setDrawerOpen(false);
        },
        closeDomDialog: () => {
          window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        },
        goBack: handleGoBack,
      });
    };
  });

  useEffect(() => {
    const win = window as Window & { __avHandleAndroidBack?: () => 'handled' | 'exit' };
    win.__avHandleAndroidBack = () => androidBackRef.current();
    return () => {
      delete win.__avHandleAndroidBack;
    };
  }, []);

  const handleApplyBirth = (updated: BirthInput, saveAsNew: boolean) => {
    if (saveAsNew) {
      setProfiles((prev) => [updated, ...prev]);
      setActiveId(updated.id);
    } else {
      setProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    }
  };

  const handleDeleteProfile = (targetId?: string) => {
    const idToDelete = targetId ?? activeInput.id;
    const remaining = profiles.filter((p) => p.id !== idToDelete);
    const nextList = remaining.length > 0 ? remaining : [DEFAULT_USER_PROFILE];
    setProfiles(nextList);
    if (activeInput.id === idToDelete || !nextList.some((p) => p.id === activeId)) {
      setActiveId(nextList[0].id);
    }
  };

  return (
    <LanguageProvider lang={language} setLang={handleSetLanguage}>
      <ParasharaThemeProvider theme={theme}>
        <MobileSplashOverlay enabled />
        <div className={bookletOpen ? 'app-shell has-booklet-open' : 'app-shell'}>
          <CosmicAliveBackdrop />
          {/* Desktop Workstation Header (Visible on Desktop >= 1024px) */}
          <AvDesktopWorkstationHeader
            currentView={currentView}
            onNavigate={navigateTo}
            chart={chart}
            activeInput={liveInput}
            profiles={profiles}
            onSelectProfile={(id) => setActiveId(id)}
            onOpenEditor={() => setEditorOpen(true)}
            onNewKundli={() => {
              const newChart = createNewNativeDraft();
              newChart.id = `kundli-${Date.now()}`;
              newChart.name = language !== 'en' ? 'नवीन जातक' : 'New Native';
              setProfiles((prev) => [newChart, ...prev]);
              setActiveId(newChart.id);
              setEditorOpen(true);
            }}
            onOpenBooklet={() => setBookletOpen(true)}
            onOpenSettings={() => setSettingsOpen(true)}
            onCheckUpdates={() => {
              void runUpdateCheck(true);
            }}
            onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
            onOpenExplorer={(tab) => setExplorerModal({ open: true, tab })}
            settings={settings}
            onUpdateSettings={(next) => setSettings(next)}
            onChangeChartStyle={(st) => setSettings({ ...settings, chartStyle: st })}
            theme={theme}
            onToggleTheme={() => {}}
            activeWorksheet={activeWorksheet}
            onSelectWorksheet={(ws) => {
              setCurrentView('workstation');
              setActiveWorksheet(ws);
            }}
            rectifySeconds={rectifySeconds}
            onStepBirthSeconds={(sec) => setRectifySeconds((prev) => prev + sec)}
            onResetRectify={() => setRectifySeconds(0)}
            onCommitRectify={() => {
              handleApplyBirth(liveInput, false);
              setRectifySeconds(0);
            }}
            onImportXmlChart={(imported) => {
              setProfiles((prev) => [imported, ...prev]);
              setActiveId(imported.id);
              setCurrentView('workstation');
              setActiveWorksheet('main');
            }}
            onSwitchMode={onSwitchMode}
          />

          {/* Dedicated Android / Mobile App Shell (Visible on Mobile < 1024px) */}
          <AvMobileAppShell
            currentView={currentView}
            onNavigate={navigateTo}
            onGoBack={handleGoBack}
            chart={chart}
            activeInput={liveInput}
            profiles={profiles}
            onSelectProfile={(id) => setActiveId(id)}
            onOpenEditor={() => setEditorOpen(true)}
            onNewKundli={() => {
              const newChart = createNewNativeDraft();
              newChart.id = `kundli-${Date.now()}`;
              newChart.name = language !== 'en' ? 'नवीन जातक' : 'New Native';
              setProfiles((prev) => [newChart, ...prev]);
              setActiveId(newChart.id);
              setEditorOpen(true);
            }}
            onOpenBooklet={() => setBookletOpen(true)}
            onOpenSettings={() => setSettingsOpen(true)}
            onCheckUpdates={() => {
              void runUpdateCheck(true);
            }}
            onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
            onOpenExplorer={(tab) => setExplorerModal({ open: true, tab })}
            onOpenDrawer={() => setDrawerOpen(true)}
            onSwitchMode={onSwitchMode}
            rectifySeconds={rectifySeconds}
            onStepBirthSeconds={(sec) => setRectifySeconds((prev) => prev + sec)}
            onResetRectify={() => setRectifySeconds(0)}
            onCommitRectify={() => {
              handleApplyBirth(liveInput, false);
              setRectifySeconds(0);
            }}
          />

        {/* Mobile Navigation Drawer */}
        <MobileNavDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          currentView={currentView}
          onNavigate={navigateTo}
          activeInput={activeInput}
          profiles={profiles}
          onSelectProfile={(id) => setActiveId(id)}
          onOpenEditor={() => setEditorOpen(true)}
          onNewKundli={() => {
            const newChart = createNewNativeDraft();
            newChart.id = `kundli-${Date.now()}`;
            newChart.name = language !== 'en' ? 'नवीन जातक' : 'New Native';
            setProfiles((prev) => [newChart, ...prev]);
            setActiveId(newChart.id);
            setEditorOpen(true);
          }}
          onOpenSettings={() => setSettingsOpen(true)}
          onCheckUpdates={() => {
            void runUpdateCheck(true);
          }}
          onOpenBackupRestore={() => setBackupRestoreOpen(true)}
          onOpenBugReport={() => {
            setBugDiagnostics(null);
            setBugReportOpen(true);
          }}
          onOpenBooklet={() => setBookletOpen(true)}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onSwitchMode={onSwitchMode}
          settings={settings}
          onChangeChartStyle={(st) => setSettings({ ...settings, chartStyle: st })}
          theme={theme}
          onToggleTheme={() => {}}
        />

        {/* View Router Shell */}
        <div className="av-pro-workspace-frame">
          {!['home', 'astro-vastu', 'medini'].includes(currentView) && (
            <ProSidebarRail
              currentView={currentView}
              onNavigate={navigateTo}
              onOpenBooklet={() => setBookletOpen(true)}
              onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
              onSwitchMode={onSwitchMode}
            />
          )}
          <div className={`workspace-shell ${['home', 'astro-vastu', 'medini'].includes(currentView) ? 'is-full-bleed-view' : ''}`}>
          {updateState?.hasUpdate && !updateModalOpen && (
            <div
              role="status"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                padding: '8px 14px',
                background: 'linear-gradient(90deg, #fff2d6, #f7dfb0)',
                color: '#5b3213',
                fontSize: '12.5px',
                fontWeight: 600,
                borderBottom: '1px solid #d9a441',
              }}
            >
              <span>
                {language !== 'en'
                  ? `नया ऐप अपडेट उपलब्ध: v${updateState.remote?.version || ''} — बिना अनइंस्टॉल किए अपडेट करें`
                  : `New App Update Available: v${updateState.remote?.version || ''} — Tap to install in place`}
              </span>
              <button
                type="button"
                onClick={() => setUpdateModalOpen(true)}
                style={{
                  background: '#9a5a16',
                  color: '#fffaf0',
                  border: 'none',
                  borderRadius: '999px',
                  padding: '4px 12px',
                  fontSize: '11.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                {language !== 'en' ? 'अपडेट करें' : 'Update Now'}
              </button>
            </div>
          )}
          <main
            key={currentView}
            className={
              currentView === 'workstation'
                ? 'main-content is-av-desktop av-cinema-view'
                : currentView === 'medini' || currentView === 'astro-vastu' || currentView === 'home'
                  ? 'main-content is-edge-to-edge av-cinema-view'
                  : 'main-content av-cinema-view'
            }
          >
            <ViewErrorBoundary
              viewKey={currentView}
              onResetHome={() => navigateTo('home')}
              onReportBug={(diag) => {
                setBugDiagnostics(diag);
                setBugReportOpen(true);
              }}
            >
            <React.Suspense fallback={<ViewLoadingFallback />}>
            {currentView === 'home' && (
              isMobile ? (
                <MobileAppHome
                  chart={chart}
                  activeInput={activeInput}
                  profiles={profiles}
                  settings={settings}
                  onSelectProfile={(id) => setActiveId(id)}
                  onNavigate={navigateTo}
                  onOpenEditor={() => setEditorOpen(true)}
                  onOpenBooklet={() => setBookletOpen(true)}
                  onApplyBirthInput={(input) => handleApplyBirth(input, false)}
                  onCreateNewProfile={(input) => {
                    handleApplyBirth(input, true);
                  }}
                />
              ) : (
                <OnlineJyotishHomePortal
                  chart={chart}
                  activeInput={activeInput}
                  profiles={profiles}
                  settings={settings}
                  onSelectProfile={(id) => setActiveId(id)}
                  onNavigate={navigateTo}
                  onOpenEditor={() => setEditorOpen(true)}
                  onOpenBooklet={() => setBookletOpen(true)}
                  onApplyBirthInput={(input) => handleApplyBirth(input, false)}
                />
              )
            )}

            {currentView === 'vedic-horoscope' && (
              isMobile ? (
                <MobileKundliScreen
                  chart={chart}
                  activeInput={activeInput}
                  settings={settings}
                  onChangeChartStyle={(st) => setSettings({ ...settings, chartStyle: st })}
                  onOpenEditor={() => setEditorOpen(true)}
                  onOpenBooklet={() => setBookletOpen(true)}
                  onNavigate={navigateTo}
                />
              ) : (
                <OnlineJyotishVedicHoroscopeView
                  chart={chart}
                  activeInput={activeInput}
                  settings={settings}
                  onChangeChartStyle={(st) => setSettings({ ...settings, chartStyle: st })}
                  onApplyBirthInput={(input) => handleApplyBirth(input, false)}
                  onOpenBooklet={() => setBookletOpen(true)}
                  onNavigate={navigateTo}
                />
              )
            )}

            {currentView === 'calculations' && (
              <CalculationsDossierView
                chart={chart}
                activeInput={activeInput}
                settings={settings}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'kp-horoscope' && (
              <OnlineJyotishKpView
                chart={chart}
                activeInput={activeInput}
                settings={settings}
                onNavigate={navigateTo}
                onOpenBooklet={() => setBookletOpen(true)}
              />
            )}

            {currentView === 'marriage-matching' && (
              <AdvanceMarriageMatchingView
                settings={settings}
                profiles={profiles}
                activeProfileId={activeId}
                initialSubTab={marriageSubTab}
                onChangeChartStyle={(st) => setSettings({ ...settings, chartStyle: st })}
                onNavigate={navigateTo}
                onSaveProfile={(newProf) => {
                  setProfiles((prev) => [newProf, ...prev]);
                  setActiveId(newProf.id);
                }}
              />
            )}

            {currentView === 'daily-panchanga' && (
              <OnlineJyotishPanchangView
                activeInput={activeInput}
                settings={settings}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'predictions' && (
              <PredictionsView
                chart={chart}
                chartStyle={settings.chartStyle}
                activeSubTab={predictionsSubTab}
                onSelectSubTab={setPredictionsSubTab}
              />
            )}

            {(currentView === 'dossier' || currentView === 'life-dossier') && (
              <LifeDossierView
                chart={chart}
                chartStyle={settings.chartStyle}
                onChangeChartStyle={(st) => setSettings({ ...settings, chartStyle: st })}
                onOpenMatchMaking={() => navigateTo('marriage-matching')}
                onOpenBooklet={() => setBookletOpen(true)}
                onOpenEditor={() => setEditorOpen(true)}
              />
            )}

            {currentView === 'festivals' && (
              <OnlineJyotishFestivalsView
                onNavigate={navigateTo}
              />
            )}

            {(['ashtakavarga', 'shadbala', 'transit-today', 'baby-names', 'gemstones', 'choghadiya'] as const).includes(currentView as any) && (
              <OnlineJyotishToolsView
                tool={currentView as AstroToolCategory}
                chart={chart}
                activeInput={activeInput}
                settings={settings}
                onNavigate={navigateTo}
                onOpenBooklet={() => setBookletOpen(true)}
              />
            )}

            {currentView === 'sade-sati' && (
              <SadeSatiView
                chart={chart}
              />
            )}

            {currentView === 'jaimini' && (
              <JaiminiView
                chart={chart}
                activeInput={activeInput}
                settings={settings}
                onNavigate={navigateTo}
                onOpenBooklet={() => setBookletOpen(true)}
              />
            )}

            {currentView === 'varshaphala' && (
              <VarshaphalaView
                chart={chart}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'kp-enterprise' && (
              <KPEnterpriseView
                chart={chart}
                initialTab="fourfold"
              />
            )}

            {currentView === 'pro-enterprise' && (
              <ProJyotishEnterpriseView
                chart={chart}
              />
            )}

            {currentView === 'premium-predictive' && (
              <PremiumPredictiveSuiteView
                chart={chart}
              />
            )}

            {currentView === 'progeny-muhurta' && (
              <ProgenyMuhurtaView
                chart={chart}
                profiles={profiles}
                settings={settings}
              />
            )}

            {currentView === 'pro-22-predictors' && (
              <Enterprise22PredictorsView
                chart={chart}
                profiles={profiles}
                settings={settings}
              />
            )}

            {currentView === 'premium-pro-suite-2' && (
              <PremiumProSuite2View
                chart={chart}
                profiles={profiles}
                settings={settings}
                onImportProfile={(input) => {
                  setProfiles((prev) => [input, ...prev]);
                  setActiveId(input.id);
                }}
              />
            )}

            {currentView === 'pro-studio' && (
              <UnifiedProStudioView
                chart={chart}
                profiles={profiles}
                settings={settings}
                onImportProfile={(input) => {
                  setProfiles((prev) => [input, ...prev]);
                  setActiveId(input.id);
                }}
              />
            )}

            {currentView === 'medical-astrology' && (
              <MedicalAstrologyView
                chart={chart}
              />
            )}

            {(currentView === 'eastern-prashna' || currentView === 'bazi' || currentView === 'ziwei' || currentView === 'iching' || currentView === 'flying-star' || currentView === 'ashtamangala') && (
              <EasternAndPrashnaView
                chart={chart}
                initialTab={
                  currentView === 'ziwei'
                    ? 'ziwei'
                    : currentView === 'iching'
                      ? 'iching'
                      : currentView === 'flying-star'
                        ? 'flying_star'
                        : currentView === 'ashtamangala'
                          ? 'prashna'
                          : 'bazi'
                }
              />
            )}

            {currentView === 'beeja-kshetra' && (
              <PrasnaMargaWorkstationPanel
                chart={chart}
                initialSubTab="progeny"
              />
            )}

            {(currentView === 'synastry' || currentView === 'btr') && (
              <SynastryBTRView
                chart={chart}
                profiles={profiles}
                settings={settings}
                initialTab={currentView === 'btr' ? 'btr' : 'synastry'}
                onApplyBirthTime={(newTime) => {
                  setProfiles((prev) => prev.map((p) => (p.id === activeInput.id ? { ...p, time: newTime } : p)));
                }}
                onOpenEditor={() => setEditorOpen(true)}
                onNewKundli={() => {
                  const newChart = createNewNativeDraft();
                  newChart.id = `kundli-${Date.now()}`;
                  newChart.name = language !== 'en' ? 'नवीन जातक' : 'New Native';
                  setProfiles((prev) => [newChart, ...prev]);
                  setActiveId(newChart.id);
                  setEditorOpen(true);
                }}
                onSelectProfile={(id) => setActiveId(id)}
              />
            )}

            {(currentView === 'muhurta' || currentView === 'nadi') && (
              <MuhurtaPrashnaView
                chart={chart}
                settings={settings}
                initialTab={currentView as 'muhurta' | 'nadi'}
                initialSection={muhurtaSubTab}
                initialCategory={muhurtaCategory}
                initialPurpose={muhurtaPurpose}
              />
            )}

            {(currentView === 'holistic-remedies' || currentView === 'remedies') && (
              <HolisticRemediesView
                chart={chart}
                settings={settings}
                onNavigate={navigateTo}
                onOpenBooklet={() => setBookletOpen(true)}
              />
            )}

            {(currentView === 'dual-transit' || currentView === 'transit-wheel') && (
              <DualTransitWheelView
                chart={chart}
                settings={settings}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'sarvatobhadra' && (
              <SarvatobhadraChakraView
                chart={chart}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'lal-kitab' && (
              <LalKitabView
                chart={chart}
                onNavigate={navigateTo}
              />
            )}

            {(currentView === 'split-studio' || currentView === 'multi-chart') && (
              <SplitStudioWorkstationView
                chart={chart}
                settings={settings}
                onChangeChartStyle={(st) => setSettings({ ...settings, chartStyle: st })}
                onNavigate={navigateTo}
                onOpenBooklet={() => setBookletOpen(true)}
              />
            )}

            {(currentView === 'multi-dasha' || currentView === 'dasha' || currentView === 'dashas') && (
              <MultiDashaMatrixView
                chart={chart}
                settings={settings}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'sudarshana' && (
              <SudarshanaChakraView
                chart={chart}
                settings={settings}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'client-diary' && (
              <ClientConsultationDiaryView
                chart={chart}
                activeInput={activeInput}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'actual-life-diary' && (
              <ActualLifeEventsDiary activeInput={activeInput} />
            )}

            {currentView === 'transit-calendar' && (
              <TransitCalendar365View
                chart={chart}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'financial-astrology' && (
              <FinancialAstrologyView
                chart={chart}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'samudrika-shastra' && (
              <SamudrikaShastraView
                chart={chart}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'astrocartography' && (
              <AstrocartographyView
                chart={chart}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'celebrity-twins' && (
              <CelebrityTwinView
                chart={chart}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'human-design' && (
              <HumanDesignView
                chart={chart}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'western-astrology' && (
              <WesternAstrologyView
                chart={chart}
              />
            )}

            {(currentView === 'astro-seek-suite' || currentView === 'global-pro-suite') && (
              <AstroSeekSuiteView
                chart={chart}
                allProfiles={profiles}
              />
            )}

            {currentView === 'vargas' && (
              <VargasView
                chart={chart}
                chartStyle={settings.chartStyle}
                requestedVarga={requestedVarga}
              />
            )}

            {currentView === 'life-event-timing' && (
              <LifeEventTimingView
                chart={chart}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'classical-doshas' && (
              <ClassicalDoshasView
                chart={chart}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'dasha-matrix-81' && (
              <DashaMatrix81View
                chart={chart}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'kota-ayurdaya' && (
              <KotaAndAyurdayaView
                chart={chart}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'fortune-calculators' && (
              <FortuneCalculatorsView
                chart={chart}
                profiles={profiles}
                onSaveProfile={(newProf) => {
                  setProfiles((prev) => [newProf, ...prev]);
                  setActiveId(newProf.id);
                }}
                onNavigate={navigateTo}
                initialTab={fortuneCalcSubTab}
              />
            )}

            {currentView === 'interactive-palmistry' && (
              <InteractivePalmistryView
                chart={chart}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'graphology' && (
              <GraphologyView chart={chart} />
            )}

            {currentView === 'numerology' && (
              <NumerologyView
                chart={chart}
                onNavigate={navigateTo}
              />
            )}

            {(currentView === 'rashifal' || currentView === 'astro_tools') && (
              <AstroSageToolsView
                chart={chart}
                requestedMode={{ id: 'rashifal', nonce: Date.now() }}
              />
            )}

            {currentView === 'relationship-explorer' && (
              <PlanetaryRelationshipExplorerView
                chart={chart}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'event-intelligence' && (
              <CombinedEventPredictionView
                chart={chart}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'timing-research-lab' && (
              <LifeEventsResearchLabView
                chart={chart}
                activeInput={activeInput}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'classical-library' && (
              <ClassicalTextLibraryView
                chart={chart}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'rule-testing-centre' && (
              <RuleTestingCentreView
                chart={chart}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'dasha-transit-lab' && (
              <DashaTransitLabView
                chart={chart}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'muhurta-research-centre' && (
              <MuhurtaResearchCentreView
                chart={chart}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'matching-research-lab' && (
              <MatchingResearchLabView
                chart={chart}
                activeInput={activeInput}
                profiles={profiles}
                settings={settings}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'kundli-comparison' && (
              <KundliComparisonView
                chart={chart}
                activeInput={activeInput}
                profiles={profiles}
                settings={settings}
                onNavigate={navigateTo}
              />
            )}

            {currentView === 'calculation-audit' && (
              <CalculationAuditView
                chart={chart}
                onNavigate={navigateTo}
              />
            )}

            {(currentView === 'parashara-workstation' || currentView === 'software-suite') && (
              <ParasharaKalaWorkstationPanel
                natalChart={chart}
                onLoadBenchmarkChart={(bInput) => {
                  setProfiles((prev) => {
                    const exists = prev.find((p) => p.id === bInput.id);
                    if (exists) return prev;
                    return [bInput, ...prev];
                  });
                  setActiveId(bInput.id);
                }}
              />
            )}


            {currentView === 'workstation' && (
              <AvAstroVibeWorkstation
                chart={chart}
                profiles={profiles}
                settings={settings}
                lang={language}
                activeWorksheet={activeWorksheet}
                onSelectWorksheet={setActiveWorksheet}
                onAddAndLoadProfile={(input) => {
                  setProfiles((prev) => (prev.some((p) => p.id === input.id) ? prev : [input, ...prev]));
                  setActiveId(input.id);
                }}
              />
            )}

            {currentView === 'astro-vastu' && (
              <AstroVastuApp
                embedded
                externalChart={chart}
                theme={theme}
                onToggleTheme={() => {}}
                onSwitchMode={(target) => {
                  if (target === 'world') navigateTo('medini');
                  else navigateTo('home');
                }}
              />
            )}

            {currentView === 'medini' && (
              <MediniApp
                embedded
                theme={theme}
                onToggleTheme={() => {}}
                onSwitchMode={(target) => {
                  if (target === 'vastu') navigateTo('astro-vastu');
                  else navigateTo('home');
                }}
              />
            )}
            </React.Suspense>
            </ViewErrorBoundary>
          </main>
        </div>
        </div>

        {/* Modals */}
        <React.Suspense fallback={null}>
          {editorOpen && (
            <BirthEditorModal
              open={editorOpen}
              initial={activeInput}
              profiles={profiles}
              onClose={() => setEditorOpen(false)}
              onApply={handleApplyBirth}
              onSelectProfile={(id) => setActiveId(id)}
              onDeleteProfile={(id) => handleDeleteProfile(id)}
            />
          )}

          {settingsOpen && (
            <SettingsModal
              open={settingsOpen}
              onClose={() => setSettingsOpen(false)}
              settings={settings}
              onChange={setSettings}
              onCheckUpdates={() => {
                setSettingsOpen(false);
                void runUpdateCheck(true);
              }}
              onReportBug={() => {
                setSettingsOpen(false);
                setBugDiagnostics(null);
                setBugReportOpen(true);
              }}
              onOpenBackupRestore={() => {
                setSettingsOpen(false);
                setBackupRestoreOpen(true);
              }}
            />
          )}

          {backupRestoreOpen && (
            <BackupRestoreModal
              open={backupRestoreOpen}
              onClose={() => setBackupRestoreOpen(false)}
              profiles={profiles}
              activeProfileId={activeId}
              settings={settings}
              theme={theme}
              onRestoreComplete={(restored) => {
                setProfiles(restored.profiles);
                setActiveId(restored.activeId);
                setSettings(restored.settings);
                handleSetLanguage(restored.language);
              }}
            />
          )}

          <BugReportModal
            open={bugReportOpen}
            onClose={() => {
              setBugReportOpen(false);
              setBugDiagnostics(null);
            }}
            currentView={currentView}
            settings={settings}
            initialDiagnostics={bugDiagnostics}
          />

          <AppUpdateModal
            open={updateModalOpen}
            onClose={() => setUpdateModalOpen(false)}
            updateState={updateState}
            checking={checkingUpdate}
            onRecheck={() => {
              void runUpdateCheck(true);
            }}
          />

          {bookletOpen && (
            <KundaliBookletModal
              open={bookletOpen}
              onClose={() => setBookletOpen(false)}
              chart={chart}
              chartStyle={settings.chartStyle}
              language={language}
            />
          )}
        </React.Suspense>

        {/* Parashara Explorer Modal (Graha & Bhava Explorer) */}
        <ParasharaExplorerModal
          open={explorerModal.open}
          onClose={() => setExplorerModal((prev) => ({ ...prev, open: false }))}
          chart={chart}
          lang={language}
          initialTab={explorerModal.tab}
        />

        {/* Classical Shastras & 1,001 Yogas Modal (accessible from Mobile Drawer & Commands) */}
        <ParasharaClassicalTextsModal
          isOpen={classicalModalOpen}
          onClose={() => setClassicalModalOpen(false)}
          chart={chart}
        />

        {/* Global Command Palette & Quick Search Modal (Ctrl + K) */}
        <GlobalCommandPaletteModal
          isOpen={isCommandPaletteOpen}
          onClose={() => setIsCommandPaletteOpen(false)}
          onNavigate={(targetView, subTab) => {
            navigateTo(targetView, subTab);
          }}
        />
      </div>
      </ParasharaThemeProvider>
    </LanguageProvider>
  );
}
