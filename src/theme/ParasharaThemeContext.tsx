import React, { createContext, useContext, useEffect } from 'react';

export type ParasharaPaletteId = 'parchment';

export interface ParasharaPaletteMeta {
  id: ParasharaPaletteId;
  nameEn: string;
  nameHi: string;
  previewBg: string;
  previewAccent: string;
  isDark: false;
}

export const PARASHARA_PALETTES: ParasharaPaletteMeta[] = [
  {
    id: 'parchment',
    nameEn: 'Drik Saffron & Cream (Unified Theme)',
    nameHi: 'दृक् केसरिया व शुभ्र स्वर्ण (एकल शैली)',
    previewBg: '#fcf6ec',
    previewAccent: '#d9530f',
    isDark: false,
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
  theme?: 'light' | 'dark';
  onThemeChange?: (next: 'light' | 'dark') => void;
}> = ({ children }) => {
  const parentCtx = useContext(ParasharaThemeContext);

  useEffect(() => {
    if (parentCtx || typeof document === 'undefined') return;
    if (document.documentElement.getAttribute('data-theme') !== 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    }
    if (document.documentElement.getAttribute('data-pl-palette') !== 'parchment') {
      document.documentElement.setAttribute('data-pl-palette', 'parchment');
    }
  }, [parentCtx]);

  if (parentCtx) {
    return <>{children}</>;
  }

  return (
    <ParasharaThemeContext.Provider
      value={{
        palette: 'parchment',
        setPalette: () => {},
        palettes: PARASHARA_PALETTES,
        currentPaletteMeta: PARASHARA_PALETTES[0],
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
