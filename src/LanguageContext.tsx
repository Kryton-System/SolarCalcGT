/**
 * SolarCalcGT - Language Context
 * Provides bilingual (English/Bangla) support throughout the app
 * User can toggle language at any time; preference persists during session
 */

import { createContext, useContext, useState, ReactNode } from 'react';
import { Language } from './types';
import { translations } from './translations';

// Context shape: current language, setter, and translation function
interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'en',
  setLanguage: () => {},
  t: (key: string) => key,
});

/**
 * LanguageProvider wraps the app and provides translation capability
 * Uses React Context to avoid prop drilling
 */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('en');

  // Translation function: returns the string for the current language
  // Falls back to the key itself if translation is missing
  const t = (key: string): string => {
    return translations[language][key] || translations['en'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

/**
 * Custom hook to access language context from any component
 */
export function useLanguage() {
  return useContext(LanguageContext);
}
