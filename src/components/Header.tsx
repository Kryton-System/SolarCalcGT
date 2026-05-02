/**
 * SolarCalcGT - Header Component
 * Displays app logo, title, and language toggle button
 * Language preference persists during the session
 */

import { useLanguage } from '../LanguageContext';

export default function Header() {
  const { language, setLanguage, t } = useLanguage();

  // Toggle between English and Bangla
  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'bn' : 'en');
  };

  return (
    <header className="bg-gradient-to-r from-amber-600 via-orange-500 to-amber-600 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo and Title */}
        <div className="flex items-center gap-3">
          <div className="text-3xl sm:text-4xl">☀️</div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold tracking-wide">
              {t('app.title')}
            </h1>
            <p className="text-xs sm:text-sm text-amber-100 hidden sm:block">
              {t('app.tagline')}
            </p>
          </div>
        </div>

        {/* Language Toggle */}
        <button
          onClick={toggleLanguage}
          className={`
            flex items-center gap-2 px-4 py-2 rounded-full font-semibold text-sm
            transition-all duration-200 cursor-pointer
            ${language === 'en'
              ? 'bg-white text-amber-700 hover:bg-amber-50'
              : 'bg-amber-800 text-amber-100 hover:bg-amber-700'
            }
            shadow-md hover:shadow-lg
          `}
          aria-label="Toggle language"
        >
          <span className="text-lg">🌐</span>
          <span>{language === 'en' ? 'বাংলা' : 'English'}</span>
        </button>
      </div>
    </header>
  );
}
