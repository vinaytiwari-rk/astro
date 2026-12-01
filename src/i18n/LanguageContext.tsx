import React, { createContext, useContext } from 'react';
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

export const LanguageProvider: React.FC<{
  lang?: AppLanguage;
  language?: AppLanguage;
  setLang?: (lang: AppLanguage) => void;
  children: React.ReactNode;
}> = ({ lang, language, setLang = () => {}, children }) => {
  const resolvedLang: AppLanguage = (lang || language || 'en') as AppLanguage;
  return (
    <LanguageContext.Provider value={{ lang: resolvedLang, setLang, t: UI_TEXT[resolvedLang] ?? UI_TEXT.en }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
