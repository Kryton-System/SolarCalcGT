/**
 * SolarCalcGT - Main Application Component
 * Orchestrates the entire flow:
 *   1. Hero section with introduction
 *   2. Appliance input form (Step 1 & 2)
 *   3. Results dashboard (shown after calculation)
 *   4. Footer with credits and disclaimers
 */

import { useState, useCallback, useEffect } from 'react';
import { LanguageProvider, useLanguage } from './LanguageContext';
import Header from './components/Header';
import ApplianceForm from './components/ApplianceForm';
import ResultsDashboard from './components/ResultsDashboard';
import AdminLogin from './components/AdminLogin';
import AdminPanel from './components/AdminPanel';
import { isAdminLoggedIn } from './adminService';
import { ApplianceInput } from './types';

type AppView = 'calculator' | 'admin-login' | 'admin-panel';

/**
 * Inner app component that uses language context
 * Wrapped by LanguageProvider in the exported App component
 */
function AppInner() {
  const { language, t } = useLanguage();

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // App state: controls which main view is shown
  const [currentView, setCurrentView] = useState<AppView>('calculator');
  const [showResults, setShowResults] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // Check auth status on mount
  useEffect(() => {
    setIsAdmin(isAdminLoggedIn());
  }, []);

  // Stored input data for passing to ResultsDashboard
  const [calculationData, setCalculationData] = useState<{
    applianceInputs: ApplianceInput[];
    loadSheddingHours: number;
    budget: number;
    houseType: string;
    district: string;
    monthlyBill: string;
  } | null>(null);

  /**
   * Handle form submission: convert raw form data to ApplianceInput[]
   * and transition to results view
   */
  const handleCalculate = useCallback((formData: {
    quantities: Record<string, number>;
    hours: Record<string, number>;
    loadSheddingHours: number;
    budget: string;
    houseType: string;
    district: string;
    monthlyBill: string;
  }) => {
    // Convert form data to ApplianceInput array (only selected appliances)
    const applianceInputs: ApplianceInput[] = Object.entries(formData.quantities)
      .filter(([, qty]) => qty > 0)
      .map(([applianceId, quantity]) => ({
        applianceId,
        quantity,
        hoursPerDay: formData.hours[applianceId] || 0,
      }));

    // Store calculation data and show results
    setCalculationData({
      applianceInputs,
      loadSheddingHours: formData.loadSheddingHours,
      budget: parseFloat(formData.budget) || 0,
      houseType: formData.houseType,
      district: formData.district,
      monthlyBill: formData.monthlyBill,
    });

    setShowResults(true);

    // Scroll to top when showing results
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  /**
   * Handle going back to the input form
   */
  const handleBack = useCallback(() => {
    setShowResults(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  /**
   * Handle navigation to admin views
   */
  const handleGoToAdmin = useCallback(() => {
    if (isAdminLoggedIn()) {
      setCurrentView('admin-panel');
    } else {
      setCurrentView('admin-login');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // ─── Render Conditional Logic ───

  // Admin Panel View
  if (currentView === 'admin-panel') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <AdminPanel onBack={() => setCurrentView('calculator')} />
      </div>
    );
  }

  // Admin Login View
  if (currentView === 'admin-login') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <AdminLogin 
          onLoginSuccess={() => {
            setIsAdmin(true);
            setCurrentView('admin-panel');
          }} 
          onCancel={() => setCurrentView('calculator')}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 via-green-50 to-green-50 relative">
      {/* Header with language toggle */}
      <Header />

      <main>
        {!showResults ? (
          /* ──── INPUT MODE ──── */
          <>
            {/* Hero Section */}
            <section className="bg-gradient-to-br from-green-500 via-green-500 to-green-600 text-white py-12 sm:py-16 lg:py-20">
              <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 sm:mb-6 leading-tight">
                  {t('app.hero')}
                </h2>
                <p className="text-lg sm:text-xl md:text-2xl text-green-100 max-w-3xl mx-auto mb-8 sm:mb-10">
                  {t('app.heroSub')}
                </p>

                {/* How it works */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 max-w-3xl mx-auto mb-8">
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 sm:p-5 text-center">
                    <p className="text-sm sm:text-base md:text-lg font-medium">{t('app.about1')}</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 sm:p-5 text-center">
                    <p className="text-sm sm:text-base md:text-lg font-medium">{t('app.about2')}</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 sm:p-5 text-center">
                    <p className="text-sm sm:text-base md:text-lg font-medium">{t('app.about3')}</p>
                  </div>
                </div>

                {/* Quick stats */}
                <div className="flex flex-wrap justify-center gap-6 sm:gap-8 text-sm sm:text-base md:text-lg text-green-100">
                  <span className="flex items-center gap-1.5">🔋 {t('input.loadShedding')}: 4.5 {t('plans.hours')}</span>
                  <span className="flex items-center gap-1.5">☀️ 4.5 {t('plans.hours')} Peak Sun</span>
                  <span className="flex items-center gap-1.5">⚡ {t('sreda.approved')}</span>
                </div>
              </div>
            </section>

            {/* Appliance Selection Form */}
            <ApplianceForm onCalculate={handleCalculate} />
          </>
        ) : (
          /* ──── RESULTS MODE ──── */
          calculationData && (
            <ResultsDashboard
              applianceInputs={calculationData.applianceInputs}
              loadSheddingHours={calculationData.loadSheddingHours}
              budget={calculationData.budget}
              houseType={calculationData.houseType}
              district={calculationData.district}
              monthlyBill={calculationData.monthlyBill}
              onBack={handleBack}
            />
          )
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-gray-400 py-10 sm:py-12 mt-12 sm:mt-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-3">
          <p className="text-sm sm:text-base font-medium text-gray-300">
            {t('footer.prepared')}
          </p>
          <p className="text-xs sm:text-sm">{t('footer.disclaimer')}</p>
          <p className="text-xs sm:text-sm">{t('footer.sreda')}</p>
          <p className="text-xs sm:text-sm">{t('footer.netMetering')}</p>
          <div className="pt-6 border-t border-gray-700 mt-6 flex flex-col items-center gap-3">
            <p className="text-xs sm:text-sm text-gray-500">
              {t('footer.madeBy')}{' '}
              <a 
                href="https://github.com/Kryton-System" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="hover:text-green-500 transition-colors font-medium underline underline-offset-2"
              >
                kryton system
              </a>
            </p>
            
            {/* Hidden Admin Entry Point */}
            <button 
              onClick={handleGoToAdmin}
              className="text-[10px] sm:text-xs text-gray-600 hover:text-gray-400 mt-2 transition-colors cursor-pointer"
            >
              Admin Access
            </button>
          </div>
        </div>
      </footer>

      {/* Floating Admin Button (Only if already authenticated) */}
      {isAdmin && currentView === 'calculator' && (
        <button
          onClick={() => setCurrentView('admin-panel')}
          className="fixed bottom-6 right-6 bg-gray-800 text-white p-3 rounded-full shadow-lg hover:bg-gray-700 transition-all z-50 cursor-pointer"
          title="Admin Panel"
        >
          ⚙️
        </button>
      )}
    </div>
  );
}

/**
 * Main App component with Language Provider wrapper
 */
export default function App() {
  return (
    <LanguageProvider>
      <AppInner />
    </LanguageProvider>
  );
}
