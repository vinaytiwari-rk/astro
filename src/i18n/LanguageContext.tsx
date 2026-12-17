import React, { createContext, useContext, useMemo } from 'react';
import { UI_TEXT, type AppLanguage, type UiTextBundle } from './translations';

interface LanguageContextValue {
  lang: AppLanguage;
  setLang: (lang: AppLanguage) => void;
  t: UiTextBundle;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  t: UI_TEXT.en,
});

const NOOP_SET_LANG = () => {};

export const LanguageProvider: React.FC<{
  lang?: AppLanguage;
  language?: AppLanguage;
  setLang?: (lang: AppLanguage) => void;
  children: React.ReactNode;
}> = ({ lang, language, setLang = NOOP_SET_LANG, children }) => {
  const resolvedLang: AppLanguage = (lang || language || 'en') as AppLanguage;
  const value = useMemo<LanguageContextValue>(
    () => ({
      lang: resolvedLang,
      setLang,
      t: UI_TEXT[resolvedLang] ?? UI_TEXT.en,
    }),
    [resolvedLang, setLang]
  );
  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
