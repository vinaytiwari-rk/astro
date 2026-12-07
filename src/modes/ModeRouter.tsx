import React, { useCallback, useEffect, useState } from 'react';
import { LanguageProvider } from '../i18n/LanguageContext';
import { type AppLanguage, LANGUAGE_LABELS } from '../i18n/translations';
import { ParasharaThemeProvider } from '../theme/ParasharaThemeContext';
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
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      gap: '14px',
      background: 'var(--bg, #fdf6e7)',
      color: 'var(--text-muted, #64748b)',
    }}
  >
    <div
      style={{
        width: '38px',
        height: '38px',
        border: '3px solid rgba(197, 155, 39, 0.25)',
        borderTopColor: '#c59b27',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }}
    />
    <span style={{ fontSize: '13px', fontWeight: 700 }}>AV Astro Vibe…</span>
  </div>
);

export const ModeRouter: React.FC = () => {
  const [screenState, setScreenState] = useState<DualModeScreenState>(resolveInitialScreenState);
  const [savedMode, setSavedMode] = useState<AstrologyMode | null>(loadPreferredMode);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem(STORAGE_THEME_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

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
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LANG_KEY, language);
    } catch {
      // ignore
    }
  }, [language]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const switchScreen = useCallback(
    (target: DualModeScreenState, targetHash?: string) => {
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
          const restoredHash = targetHash || loadModeRouteHash(target);
          if (target === 'world') {
            window.location.hash = restoredHash || 'medini/world-dashboard';
          } else if (target === 'vastu') {
            window.location.hash = targetHash || 'vastu';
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
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return (
    <LanguageProvider lang={language} setLang={setLanguage}>
      <ParasharaThemeProvider theme={theme} onThemeChange={setTheme}>
        <React.Suspense fallback={<ModeLoadingFallback />}>
          {screenState === 'selector' && (
            <AstrologyModeSelector
              currentSavedMode={savedMode}
              theme={theme}
              onToggleTheme={handleToggleTheme}
              onSelectMode={(mode) => switchScreen(mode)}
            />
          )}

          {screenState === 'personal' && (
            <PersonalApp
              onSwitchMode={(target) => switchScreen(target)}
              externalTheme={theme}
              onExternalThemeChange={setTheme}
              externalLanguage={language}
              onExternalLanguageChange={setLanguage}
            />
          )}

          {screenState === 'world' && (
            <MediniApp
              theme={theme}
              onToggleTheme={handleToggleTheme}
              onSwitchMode={(target) => switchScreen(target)}
            />
          )}

          {screenState === 'vastu' && (
            <AstroVastuApp
              theme={theme}
              onToggleTheme={handleToggleTheme}
              onSwitchMode={(target) => switchScreen(target)}
            />
          )}
        </React.Suspense>
      </ParasharaThemeProvider>
    </LanguageProvider>
  );
};
