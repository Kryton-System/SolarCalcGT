/**
 * SolarCalcGT - Main Application Component
 * Orchestrates the entire flow:
 *   1. Hero section with introduction
 *   2. Appliance input form (Step 1 & 2)
 *   3. Results dashboard (shown after calculation)
 *   4. Footer with credits and disclaimers
 */

import { useState, useCallback } from 'react';
import { LanguageProvider, useLanguage } from './LanguageContext';
import Header from './components/Header';
import ApplianceForm from './components/ApplianceForm';
import ResultsDashboard from './components/ResultsDashboard';
import { ApplianceInput } from './types';

/**
 * Inner app component that uses language context
 * Wrapped by LanguageProvider in the exported App component
 */
function AppInner() {
  const { t } = useLanguage();

  // App state: true when showing results, false when showing form
  const [showResults, setShowResults] = useState(false);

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

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 via-orange-50 to-amber-50">
      {/* Header with language toggle */}
      <Header />

      <main>
        {!showResults ? (
          /* ──── INPUT MODE ──── */
          <>
            {/* Hero Section */}
            <section className="bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600 text-white py-12 sm:py-16">
              <div className="max-w-4xl mx-auto px-4 text-center">
                <h2 className="text-3xl sm:text-4xl font-bold mb-4 leading-tight">
                  {t('app.hero')}
                </h2>
                <p className="text-lg sm:text-xl text-amber-100 max-w-2xl mx-auto mb-8">
                  {t('app.heroSub')}
                </p>

                {/* How it works */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto mb-6">
                  <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-center">
                    <p className="text-sm font-medium">{t('app.about1')}</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-center">
                    <p className="text-sm font-medium">{t('app.about2')}</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-center">
                    <p className="text-sm font-medium">{t('app.about3')}</p>
                  </div>
                </div>

                {/* Quick stats */}
                <div className="flex flex-wrap justify-center gap-6 text-sm text-amber-100">
                  <span>🔋 {t('input.loadShedding')}: 4.5 {t('plans.hours')}</span>
                  <span>☀️ 4.5 {t('plans.hours')} Peak Sun</span>
                  <span>⚡ {t('sreda.approved')}</span>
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
      <footer className="bg-gray-800 text-gray-400 py-8 mt-12">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-2">
          <p className="text-sm font-medium text-gray-300">
            {t('footer.prepared')}
          </p>
          <p className="text-xs">{t('footer.disclaimer')}</p>
          <p className="text-xs">{t('footer.sreda')}</p>
          <p className="text-xs">{t('footer.netMetering')}</p>
          <div className="pt-4 border-t border-gray-700 mt-4">
            <p className="text-xs text-gray-500">
              {t('footer.madeBy')}{' '}
              <a 
                href="https://github.com/Kryton-System" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="hover:text-amber-500 transition-colors font-medium underline underline-offset-2"
              >
                kryton system
              </a>
            </p>
          </div>
        </div>
      </footer>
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
