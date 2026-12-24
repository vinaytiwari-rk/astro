import React, { useCallback, useEffect, useState } from 'react';
import { LanguageProvider } from '../i18n/LanguageContext';
import { type AppLanguage, LANGUAGE_LABELS } from '../i18n/translations';
import { ParasharaThemeProvider } from '../theme/ParasharaThemeContext';
import { ViewErrorBoundary } from '../components/common/ViewErrorBoundary';
import { resolveModeRouterBackAction } from '../utils/androidBackHandler';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { AstrologyModeSelector } from './AstrologyModeSelector';
import {
  loadModeRouteHash,
  loadPreferredMode,
  resolveInitialScreenState,
  saveModeRouteHash,
  savePreferredMode,
  type AstrologyMode,
  type DualModeScreenState,
} from './ModePreferenceService';

const STORAGE_THEME_KEY = 'jyotish_hora_theme_v1';
const STORAGE_LANG_KEY = 'jyotish_hora_lang_v1';

const PersonalApp = lazyWithRetry(() =>
  import('../App').then((m) => ({ default: m.App }))
);

const MediniApp = lazyWithRetry(() =>
  import('../medini/MediniApp').then((m) => ({ default: m.MediniApp }))
);

const AstroVastuApp = lazyWithRetry(() =>
  import('../vastu/AstroVastuApp').then((m) => ({ default: m.AstroVastuApp }))
);

const ModeLoadingFallback: React.FC = () => (
  <div
    className="av-drik-loader-screen"
    role="status"
    aria-label="Loading AV Astro Vibe"
  >
    <div className="av-splash-card">
      <div className="av-splash-emblem-wrap">
        <div className="av-splash-orbit-ring" />
        <img src="/logo.png" alt="AV Astro Vibe" className="av-splash-logo" />
      </div>
      <div className="av-splash-brand">AV ASTRO VIBE</div>
      <div className="av-splash-tagline">Vedic Kundli · Drik Muhurat · Vastu · Medini</div>
      <div className="av-splash-loader-track">
        <div className="av-splash-loader-bar" />
      </div>
    </div>
  </div>
);

export const ModeRouter: React.FC = () => {
  const [screenState, setScreenState] = useState<DualModeScreenState>(resolveInitialScreenState);
  const [savedMode, setSavedMode] = useState<AstrologyMode | null>(loadPreferredMode);

  const theme = 'light' as const;

  const [language, setLanguage] = useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      if (saved && saved in LANGUAGE_LABELS) {
        return saved as AppLanguage;
      }
    } catch {
      // ignore
    }
    return 'en';
  });

  useEffect(() => {
    try {
      document.documentElement.setAttribute('data-theme', 'light');
      document.documentElement.setAttribute('data-pl-palette', 'parchment');
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LANG_KEY, language);
    } catch {
      // ignore
    }
  }, [language]);

  const handleToggleTheme = useCallback(() => {}, []);

  const switchScreen = useCallback(
    (target: DualModeScreenState) => {
      try {
        const currentHash = window.location.hash || '';
        if (screenState === 'personal' || screenState === 'world') {
          saveModeRouteHash(screenState, currentHash);
        }

        if (target === 'selector') {
          window.location.hash = 'mode-selector';
        } else {
          savePreferredMode(target);
          setSavedMode(target);
          const restoredHash = loadModeRouteHash(target);
          if (target === 'world') {
            window.location.hash = restoredHash || 'medini/world-dashboard';
          } else if (target === 'vastu') {
            window.location.hash = 'vastu';
          } else if (restoredHash && !restoredHash.startsWith('medini')) {
            window.location.hash = restoredHash;
          } else if (currentHash.startsWith('#medini') || currentHash.startsWith('#vastu') || currentHash === '#mode-selector') {
            window.location.hash = 'workstation';
          }
        }
      } catch {
        // ignore hash errors
      }
      setScreenState(target);
    },
    [screenState]
  );

  // Sync external hash changes (#mode-selector, #medini/...) cleanly
  useEffect(() => {
    const onHash = () => {
      const h = (window.location.hash || '').replace(/^#\/?/, '').trim().toLowerCase();
      if (h === 'mode-selector' || h === 'select-mode') {
        setScreenState('selector');
      } else if (h === 'medini' || h.startsWith('medini/')) {
        savePreferredMode('world');
        setSavedMode('world');
        setScreenState('world');
      } else if (h === 'vastu' || h.startsWith('vastu/')) {
        savePreferredMode('vastu');
        setSavedMode('vastu');
        setScreenState('vastu');
      } else if (h) {
        savePreferredMode('personal');
        setSavedMode('personal');
        setScreenState('personal');
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const win = window as Window & { __avHandleAndroidBack?: () => 'handled' | 'exit' };
    if (screenState === 'personal') return;
    win.__avHandleAndroidBack = () =>
      resolveModeRouterBackAction({
        screenState,
        hasDomDialog: Boolean(document.querySelector('[role="dialog"], .av-modal-backdrop')),
        closeDomDialog: () => {
          window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        },
        goToSelector: () => switchScreen('selector'),
      });
    return () => {
      delete win.__avHandleAndroidBack;
    };
  }, [screenState, switchScreen]);

  return (
    <LanguageProvider lang={language} setLang={setLanguage}>
      <ParasharaThemeProvider theme={theme}>
        <ViewErrorBoundary viewKey={`mode-${screenState}`}>
          <React.Suspense fallback={<ModeLoadingFallback />}>
            {screenState === 'selector' ? (
              <AstrologyModeSelector
                currentSavedMode={savedMode}
                theme={theme}
                onToggleTheme={handleToggleTheme}
                onSelectMode={(mode) => switchScreen(mode)}
              />
            ) : screenState === 'world' ? (
              <MediniApp
                theme={theme}
                onToggleTheme={handleToggleTheme}
                onSwitchMode={(target) => switchScreen(target)}
              />
            ) : screenState === 'vastu' ? (
              <AstroVastuApp
                theme={theme}
                onToggleTheme={handleToggleTheme}
                onSwitchMode={(target) => switchScreen(target)}
              />
            ) : (
              <PersonalApp
                externalTheme={theme}
                externalLanguage={language}
                onExternalLanguageChange={setLanguage}
                onSwitchMode={switchScreen}
              />
            )}
          </React.Suspense>
        </ViewErrorBoundary>
      </ParasharaThemeProvider>
    </LanguageProvider>
  );
};
