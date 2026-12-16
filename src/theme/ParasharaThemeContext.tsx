import React, { createContext, useContext, useEffect, useState } from 'react';

export type ParasharaPaletteId = 'parchment' | 'indigo' | 'emerald' | 'obsidian';

export interface ParasharaPaletteMeta {
  id: ParasharaPaletteId;
  nameEn: string;
  nameHi: string;
  previewBg: string;
  previewAccent: string;
  isDark: boolean;
}

export const PARASHARA_PALETTES: ParasharaPaletteMeta[] = [
  {
    id: 'parchment',
    nameEn: 'Golden Sand / Royal Parchment (Default)',
    nameHi: 'स्वर्ण बालू / प्राचीन भोजपत्र (मूल)',
    previewBg: '#fcf8ef',
    previewAccent: '#c59b27',
    isDark: false,
  },
  {
    id: 'indigo',
    nameEn: 'Royal Indigo & Gold',
    nameHi: 'राजकीय नील व स्वर्ण',
    previewBg: '#090e1a',
    previewAccent: '#f59e0b',
    isDark: true,
  },
  {
    id: 'emerald',
    nameEn: 'Emerald Velvet',
    nameHi: 'मरकत मखमल (पन्ना हरित)',
    previewBg: '#031c15',
    previewAccent: '#fbbf24',
    isDark: true,
  },
  {
    id: 'obsidian',
    nameEn: 'Dark Obsidian Velvet',
    nameHi: 'गहन ऑब्सिडियन कृष्ण',
    previewBg: '#0f0f12',
    previewAccent: '#f59e0b',
    isDark: true,
  },
];

interface ParasharaThemeContextValue {
  palette: ParasharaPaletteId;
  setPalette: (p: ParasharaPaletteId) => void;
  palettes: ParasharaPaletteMeta[];
  currentPaletteMeta: ParasharaPaletteMeta;
}

const ParasharaThemeContext = createContext<ParasharaThemeContextValue | undefined>(undefined);

export const ParasharaThemeProvider: React.FC<{
  children: React.ReactNode;
  theme: 'light' | 'dark';
  onThemeChange?: (next: 'light' | 'dark') => void;
}> = ({ children, theme, onThemeChange }) => {
  const parentCtx = useContext(ParasharaThemeContext);
  const [palette, setPaletteState] = useState<ParasharaPaletteId>(() => {
    try {
      const saved = localStorage.getItem('av_parashara_palette') as ParasharaPaletteId | null;
      if (saved && PARASHARA_PALETTES.some((p) => p.id === saved)) {
        const meta = PARASHARA_PALETTES.find((p) => p.id === saved);
        if (meta && meta.isDark === (theme === 'dark')) {
          return saved;
        }
      }
    } catch {
      // ignore
    }
    return theme === 'dark' ? 'indigo' : 'parchment';
  });

  useEffect(() => {
    if (parentCtx) return;
    const meta = PARASHARA_PALETTES.find((p) => p.id === palette);
    if (theme === 'dark' && !meta?.isDark) {
      setPaletteState('indigo');
    } else if (theme === 'light' && meta?.isDark) {
      setPaletteState('parchment');
    }
  }, [theme, palette, parentCtx]);

  const setPalette = (p: ParasharaPaletteId) => {
    setPaletteState(p);
    try { localStorage.setItem('av_parashara_palette', p); } catch { /* ignore */ }
    if (document.documentElement.getAttribute('data-pl-palette') !== p) {
      document.documentElement.setAttribute('data-pl-palette', p);
    }
    const meta = PARASHARA_PALETTES.find((x) => x.id === p);
    if (meta && onThemeChange) {
      onThemeChange(meta.isDark ? 'dark' : 'light');
    }
  };

  useEffect(() => {
    if (parentCtx) return;
    if (document.documentElement.getAttribute('data-pl-palette') !== palette) {
      document.documentElement.setAttribute('data-pl-palette', palette);
    }
  }, [palette, parentCtx]);

  // If a parent ParasharaThemeProvider already exists (e.g. ModeRouter -> App), reuse it to prevent double-provider flicker.
  if (parentCtx) {
    return <>{children}</>;
  }

  const currentPaletteMeta = PARASHARA_PALETTES.find((p) => p.id === palette) || PARASHARA_PALETTES[0];

  return (
    <ParasharaThemeContext.Provider
      value={{
        palette,
        setPalette,
        palettes: PARASHARA_PALETTES,
        currentPaletteMeta,
      }}
    >
      {children}
    </ParasharaThemeContext.Provider>
  );
};

export const useParasharaTheme = (): ParasharaThemeContextValue => {
  const ctx = useContext(ParasharaThemeContext);
  if (!ctx) {
    return {
      palette: 'parchment',
      setPalette: () => {},
      palettes: PARASHARA_PALETTES,
      currentPaletteMeta: PARASHARA_PALETTES[0],
    };
  }
  return ctx;
};
