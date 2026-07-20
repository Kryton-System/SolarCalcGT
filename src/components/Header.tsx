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
    <header className="bg-gradient-to-r from-green-600 via-green-500 to-green-600 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
        {/* Logo and Title */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="text-3xl sm:text-4xl md:text-5xl">☀️</div>
          <div>
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold tracking-wide">
              {t('app.title')}
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-green-100 hidden sm:block">
              {t('app.tagline')}
            </p>
          </div>
        </div>

        {/* Language Toggle */}
        <button
          onClick={toggleLanguage}
          className={`
            flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full font-semibold text-sm sm:text-base
            transition-all duration-200 cursor-pointer
            ${language === 'en'
              ? 'bg-white text-green-700 hover:bg-green-50'
              : 'bg-green-800 text-green-100 hover:bg-green-700'
            }
            shadow-md hover:shadow-lg
          `}
          aria-label="Toggle language"
        >
          <span className="text-lg sm:text-xl">🌐</span>
          <span>{language === 'en' ? 'বাংলা' : 'English'}</span>
        </button>
      </div>
    </header>
  );
}
