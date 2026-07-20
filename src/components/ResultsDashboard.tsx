/**
 * SolarCalcGT - Results Dashboard Component
 * Full output dashboard showing:
 *   - Summary metrics (load, energy, inverter, panels, battery)
 *   - 3 Plan comparison cards (Budget, Standard, Premium)
 *   - Detailed cost breakdown table
 *   - ROI calculator with savings projection
 *   - SREDA-approved products reference
 *   - PDF download and navigation
 */

import { useMemo, useState } from 'react';
import { useLanguage } from '../LanguageContext';
import { ApplianceInput, SystemPlan, ROIResult, Product } from '../types';
import { loadProducts } from '../data';
import {
  calculateTotalLoad,
  calculateRunningLoad,
  calculateDailyEnergy,
  calculateInverterCapacity,
  calculateSolarPanels,
  getRecommendedInverter,
  getRecommendedPanel,
  generatePlans,
  calculateROI,
  formatBDT,
  formatNumber,
} from '../calculations';
import { generatePDFReport } from '../pdfReport';
import { appliances as applianceList } from '../data';

interface ResultsDashboardProps {
  applianceInputs: ApplianceInput[];
  loadSheddingHours: number;
  budget: number;
  houseType: string;
  district: string;
  monthlyBill: string;
  onBack: () => void;
}

export default function ResultsDashboard({
  applianceInputs,
  loadSheddingHours,
  budget,
  houseType: _houseType,
  district: _district,
  monthlyBill,
  onBack,
}: ResultsDashboardProps) {
  // houseType and district are available for future solar data refinement
  void _houseType;
  void _district;
  const { t, language } = useLanguage();
  const [selectedPlanIndex, setSelectedPlanIndex] = useState<number>(1); // Default: Standard
  const [editableBill, setEditableBill] = useState<string>(monthlyBill);
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  // ── Run all calculations ──
  const totalLoad = useMemo(() => calculateTotalLoad(applianceInputs), [applianceInputs]);
  const runningLoad = useMemo(() => calculateRunningLoad(applianceInputs), [applianceInputs]);
  const dailyEnergy = useMemo(() => calculateDailyEnergy(applianceInputs), [applianceInputs]);
  const inverterCapacity = useMemo(() => calculateInverterCapacity(totalLoad), [totalLoad]);
  const recommendedInverter = useMemo(() => getRecommendedInverter(inverterCapacity), [inverterCapacity]);
  const recommendedPanel = useMemo(() => getRecommendedPanel(), []);
  const solarPanels = useMemo(() => calculateSolarPanels(dailyEnergy), [dailyEnergy]);
  
  // Load all products from localStorage (admin-managed)
  const allProducts = useMemo(() => loadProducts(), []);
  const plans = useMemo(
    () => generatePlans(applianceInputs, loadSheddingHours),
    [applianceInputs, loadSheddingHours]
  );

  const selectedPlan: SystemPlan = plans[selectedPlanIndex];

  // ROI calculation based on selected plan and monthly bill
  const roi: ROIResult | null = useMemo(() => {
    const bill = parseFloat(editableBill);
    if (!bill || bill <= 0) return null;
    return calculateROI(dailyEnergy, selectedPlan.totalCost, bill);
  }, [dailyEnergy, selectedPlan.totalCost, editableBill]);

  // Check if any selected appliance has a motor (water pump) for surge note
  const hasMotor = applianceInputs.some(input => {
    const appliance = applianceList.find(a => a.id === input.applianceId);
    return appliance?.isMotor && input.quantity > 0;
  });

  // ── PDF download handler ──
  const handleDownloadPDF = () => {
    generatePDFReport(
      selectedPlan,
      totalLoad,
      runningLoad,
      dailyEnergy,
      loadSheddingHours,
      roi,
      { email, phone }
    );
  };

  // Plan color configurations
  const planColors = [
    { border: 'border-emerald-400', bg: 'bg-emerald-50', badge: 'bg-emerald-100 text-emerald-800', ring: 'ring-emerald-400' },
    { border: 'border-blue-400', bg: 'bg-blue-50', badge: 'bg-blue-100 text-blue-800', ring: 'ring-blue-400' },
    { border: 'border-purple-400', bg: 'bg-purple-50', badge: 'bg-purple-100 text-purple-800', ring: 'ring-purple-400' },
  ];

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email && !phone) return;
    // In a real app, this would send data to an API
    console.log('Lead collected:', { email, phone, plan: selectedPlan.planType });
    setIsSubmitted(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8 sm:space-y-10">
      {/* ──── Back Button ──── */}
      <button
        onClick={onBack}
        className="text-green-700 hover:text-green-800 font-medium text-sm sm:text-base flex items-center gap-1 cursor-pointer"
      >
        {t('app.back')}
      </button>

      {/* ──── Summary Metrics ──── */}
      <section>
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-4 sm:mb-6">{t('results.title')}</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {/* Total Load */}
          <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 shadow-sm">
            <p className="text-xs sm:text-sm text-gray-500 uppercase tracking-wide mb-1">{t('results.totalLoad')}</p>
            <p className="text-2xl sm:text-3xl font-bold text-gray-800">
              {formatNumber(totalLoad, language)}
              <span className="text-sm sm:text-base font-normal text-gray-500 ml-1">{t('results.watts')}</span>
            </p>
            <p className="text-xs sm:text-sm text-green-600 mt-1">
              {t('results.runningLoad')}: {formatNumber(runningLoad, language)}{t('results.watts')}
            </p>
          </div>

          {/* Daily Energy */}
          <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 shadow-sm">
            <p className="text-xs sm:text-sm text-gray-500 uppercase tracking-wide mb-1">{t('results.dailyEnergy')}</p>
            <p className="text-2xl sm:text-3xl font-bold text-gray-800">
              {formatNumber(dailyEnergy, language)}
              <span className="text-sm sm:text-base font-normal text-gray-500 ml-1">{t('results.wh')}</span>
            </p>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              ≈ {(dailyEnergy / 1000).toFixed(1)} {t('results.kwh')}
            </p>
          </div>

          {/* Inverter */}
          <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 shadow-sm">
            <p className="text-xs sm:text-sm text-gray-500 uppercase tracking-wide mb-1">{t('results.inverter')}</p>
            <p className="text-lg sm:text-xl font-bold text-gray-800">
              {recommendedInverter.brand}
            </p>
            <p className="text-sm sm:text-base text-gray-600">
              {recommendedInverter.model} ({recommendedInverter.capacity})
            </p>
          </div>

          {/* Solar Panels */}
          <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 shadow-sm">
            <p className="text-xs sm:text-sm text-gray-500 uppercase tracking-wide mb-1">{t('results.panels')}</p>
            <p className="text-2xl sm:text-3xl font-bold text-gray-800">
              {solarPanels.panelCount}
              <span className="text-sm sm:text-base font-normal text-gray-500 ml-1">{t('results.panelsLabel')}</span>
            </p>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              {recommendedPanel.brand} {recommendedPanel.capacity}
            </p>
          </div>
        </div>

        {/* Surge Note */}
        {hasMotor && (
          <p className="text-xs sm:text-sm text-green-600 mt-3 ml-1">
            {t('results.surgeNote')}
          </p>
        )}
      </section>

      {/* ──── Plan Comparison Cards ──── */}
      <section>
        <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6">{t('plans.title')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {plans.map((plan, index) => {
            const colors = planColors[index];
            const isSelected = index === selectedPlanIndex;
            const planTags = [t('plans.budgetTag'), t('plans.standardTag'), t('plans.premiumTag')];

            return (
              <div
                key={plan.planType}
                className={`
                  rounded-xl border-2 p-5 sm:p-6 transition-all duration-200 cursor-pointer relative
                  ${isSelected
                    ? `${colors.border} ${colors.bg} shadow-lg ring-2 ${colors.ring}`
                    : `border-gray-200 bg-white hover:border-gray-300 hover:shadow-md`
                  }
                `}
                onClick={() => setSelectedPlanIndex(index)}
              >
                {/* Best Value Badge for Standard */}
                {index === 1 && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-green-500 text-white text-xs sm:text-sm font-bold px-3 sm:px-4 py-1 rounded-full shadow">
                      {t('plans.bestValue')}
                    </span>
                  </div>
                )}

                {/* Plan Header */}
                <div className="text-center mb-4">
                  <span className={`inline-block text-xs sm:text-sm font-bold px-3 py-1 rounded-full mb-2 ${colors.badge}`}>
                    {planTags[index]}
                  </span>
                  <h4 className="text-lg sm:text-xl font-bold text-gray-800">
                    {language === 'bn' ? plan.nameBn : plan.nameEn}
                  </h4>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    {language === 'bn' ? plan.descriptionBn : plan.descriptionEn}
                  </p>
                </div>

                {/* Plan Details */}
                <div className="space-y-2 sm:space-y-3 text-sm sm:text-base">
                  <div className="flex justify-between">
                    <span className="text-gray-500">{t('plans.inverter')}:</span>
                    <span className="font-medium text-gray-800 text-right">
                      {plan.inverter.brand} {plan.inverter.capacity}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">{t('plans.panels')}:</span>
                    <span className="font-medium text-gray-800">
                      {plan.panelCount} {t('panels.count')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">{t('plans.battery')}:</span>
                    <span className="font-medium text-gray-800 text-right">
                      {plan.batteryCount}× {plan.battery.capacity} ({plan.voltage}V)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">{t('plans.backup')}:</span>
                    <span className="font-medium text-gray-800">
                      {plan.backupHours} {t('plans.hours')}
                    </span>
                  </div>
                </div>

                {/* Price */}
                <div className="mt-4 sm:mt-5 pt-3 sm:pt-4 border-t border-gray-200 text-center">
                  <p className="text-2xl sm:text-3xl font-bold text-gray-800">
                    {formatBDT(plan.totalCost, language)}
                  </p>
                  <p className="text-xs sm:text-sm text-gray-400 mt-1">
                    {language === 'bn' ? plan.recommendedForBn : plan.recommendedForEn}
                  </p>
                </div>

                {/* Select Button */}
                <button
                  className={`
                    w-full mt-4 py-2.5 sm:py-3 rounded-lg font-semibold text-sm sm:text-base transition-all cursor-pointer
                    ${isSelected
                      ? 'bg-green-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }
                  `}
                >
                  {isSelected ? t('plans.selectedPlan') : t('plans.selectPlan')}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* ──── Cost Breakdown Table ──── */}
      <section>
        <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6">{t('cost.title')}</h3>
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
          <table className="w-full text-sm sm:text-base">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-4 sm:px-5 py-3 sm:py-4 font-semibold text-gray-600">{t('cost.component')}</th>
                <th className="text-left px-4 sm:px-5 py-3 sm:py-4 font-semibold text-gray-600 hidden sm:table-cell">{t('cost.details')}</th>
                <th className="text-right px-4 sm:px-5 py-3 sm:py-4 font-semibold text-gray-600">{t('cost.amount')}</th>
              </tr>
            </thead>
            <tbody>
              {/* Solar Panels */}
              <tr className="border-b border-gray-100">
                <td className="px-4 sm:px-5 py-3 sm:py-4">
                  <span className="text-lg sm:text-xl mr-2">☀️</span>
                  <span className="text-sm sm:text-base">{t('cost.panels')}</span>
                </td>
                <td className="px-4 sm:px-5 py-3 sm:py-4 text-gray-500 text-sm hidden sm:table-cell">
                  {selectedPlan.panelCount} × {selectedPlan.panel.brand} {selectedPlan.panel.capacity} @ {formatBDT(selectedPlan.panel.priceBdt, language)}/{t('cost.perPanel')}
                </td>
                <td className="px-4 sm:px-5 py-3 sm:py-4 text-right font-semibold text-sm sm:text-base">
                  {formatBDT(selectedPlan.panelCost, language)}
                </td>
              </tr>

              {/* Inverter */}
              <tr className="border-b border-gray-100">
                <td className="px-4 sm:px-5 py-3 sm:py-4">
                  <span className="text-lg sm:text-xl mr-2">⚡</span>
                  <span className="text-sm sm:text-base">{t('cost.inverter')}</span>
                </td>
                <td className="px-4 sm:px-5 py-3 sm:py-4 text-gray-500 text-sm hidden sm:table-cell">
                  {selectedPlan.inverter.brand} {selectedPlan.inverter.model} ({selectedPlan.inverter.capacity})
                  {selectedPlan.planType === 'premium' ? ` - ${t('plans.hybrid')}` : ''}
                </td>
                <td className="px-4 sm:px-5 py-3 sm:py-4 text-right font-semibold text-sm sm:text-base">
                  {formatBDT(selectedPlan.inverterCost, language)}
                </td>
              </tr>

              {/* Battery */}
              <tr className="border-b border-gray-100">
                <td className="px-4 sm:px-5 py-3 sm:py-4">
                  <span className="text-lg sm:text-xl mr-2">🔋</span>
                  <span className="text-sm sm:text-base">{t('cost.battery')}</span>
                </td>
                <td className="px-4 sm:px-5 py-3 sm:py-4 text-gray-500 text-sm hidden sm:table-cell">
                  {selectedPlan.batteryCount} × {selectedPlan.battery.model} [{selectedPlan.voltage}V {t('plans.backup')}: {selectedPlan.backupHours}{t('plans.hours')}]
                </td>
                <td className="px-4 sm:px-5 py-3 sm:py-4 text-right font-semibold text-sm sm:text-base">
                  {formatBDT(selectedPlan.batteryCost, language)}
                </td>
              </tr>

              {/* Installation */}
              <tr className="border-b border-gray-100">
                <td className="px-4 sm:px-5 py-3 sm:py-4">
                  <span className="text-lg sm:text-xl mr-2">🔧</span>
                  <span className="text-sm sm:text-base">{t('cost.installation')}</span>
                </td>
                <td className="px-4 sm:px-5 py-3 sm:py-4 text-gray-500 text-sm hidden sm:table-cell">
                  {selectedPlan.planType === 'premium'
                    ? 'Premium'
                    : selectedPlan.planType === 'standard'
                      ? 'Standard'
                      : 'Basic'}{' '}
                  Installation
                </td>
                <td className="px-4 sm:px-5 py-3 sm:py-4 text-right font-semibold text-sm sm:text-base">
                  {formatBDT(selectedPlan.installationCost, language)}
                </td>
              </tr>

              {/* Total */}
              <tr className="bg-green-50">
                <td className="px-4 sm:px-5 py-4 sm:py-5 font-bold text-gray-800 text-base sm:text-lg">
                  {t('cost.total')}
                </td>
                <td className="px-4 sm:px-5 py-4 sm:py-5 text-sm hidden sm:table-cell">
                  {budget > 0 && selectedPlan.totalCost <= budget && (
                    <span className="text-emerald-600 font-medium text-xs sm:text-sm">{t('cost.budgetNote')}</span>
                  )}
                  {budget > 0 && selectedPlan.totalCost > budget && (
                    <span className="text-green-600 font-medium text-xs sm:text-sm">
                      {t('cost.overBudgetNote')} {formatBDT(selectedPlan.totalCost - budget, language)}
                    </span>
                  )}
                </td>
                <td className="px-4 sm:px-5 py-4 sm:py-5 text-right font-bold text-green-700 text-lg sm:text-xl">
                  {formatBDT(selectedPlan.totalCost, language)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ──── ROI Section ──── */}
      <section>
        <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">{t('roi.title')}</h3>
        <p className="text-xs sm:text-sm text-gray-500 mb-4">{t('roi.rate')}</p>

        {/* Monthly Bill Input */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6 mb-4 sm:mb-6 shadow-sm">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex-1 w-full">
              <label className="block text-sm sm:text-base font-semibold text-gray-700 mb-1">
                {t('input.monthlyBill')}
              </label>
              <input
                type="number"
                value={editableBill}
                onChange={e => setEditableBill(e.target.value)}
                placeholder={t('input.monthlyBillPlaceholder')}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-green-400"
              />
            </div>
          </div>
        </div>

        {/* ROI Results */}
        {roi && roi.monthlySavings > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
            {/* Monthly Savings */}
            <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-xl border border-emerald-200 p-5 sm:p-6 text-center">
              <p className="text-xs sm:text-sm text-emerald-600 uppercase tracking-wide mb-1">
                {t('roi.monthlySavings')}
              </p>
              <p className="text-3xl sm:text-4xl font-bold text-emerald-700">
                {formatBDT(roi.monthlySavings, language)}
              </p>
              <p className="text-xs sm:text-sm text-emerald-500 mt-1">/{language === 'bn' ? 'মাস' : 'month'}</p>
            </div>

            {/* Payback Period */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200 p-5 sm:p-6 text-center">
              <p className="text-xs sm:text-sm text-blue-600 uppercase tracking-wide mb-1">
                {t('roi.paybackPeriod')}
              </p>
              <p className="text-3xl sm:text-4xl font-bold text-blue-700">
                {formatNumber(roi.paybackYears, language)}
              </p>
              <p className="text-xs sm:text-sm text-blue-500 mt-1">{t('roi.years')}</p>
            </div>

            {/* 10-Year Savings */}
            <div className="bg-gradient-to-br from-green-50 to-green-50 rounded-xl border border-green-200 p-5 sm:p-6 text-center">
              <p className="text-xs sm:text-sm text-green-600 uppercase tracking-wide mb-1">
                {t('roi.tenYearSavings')}
              </p>
              <p className={`text-3xl sm:text-4xl font-bold ${roi.tenYearSavings >= 0 ? 'text-green-700' : 'text-red-600'}`}>
                {formatBDT(Math.abs(roi.tenYearSavings), language)}
              </p>
              <p className="text-xs sm:text-sm text-green-500 mt-1">10 {t('roi.years')}</p>
            </div>
          </div>
        ) : (
          <div className="bg-gray-50 rounded-xl border border-gray-200 p-6 sm:p-8 text-center">
            <p className="text-gray-500 text-sm sm:text-base">{t('roi.enterBill')}</p>
          </div>
        )}

        {/* ROI Assumptions */}
        {roi && roi.monthlySavings > 0 && (
          <p className="text-xs sm:text-sm text-gray-400 mt-2 ml-1">{t('roi.assumption')}</p>
        )}
      </section>

      {/* ──── SREDA-Approved Products Reference ──── */}
      <section>
        <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6">{t('sreda.title')}</h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Approved Inverters */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="bg-green-50 px-4 sm:px-5 py-3 sm:py-4 border-b border-gray-200">
              <h4 className="font-semibold text-green-800 text-sm sm:text-base flex items-center gap-2">
                ⚡ {t('sreda.inverters')}
                <span className="text-xs sm:text-sm bg-green-200 text-green-800 px-2 py-0.5 rounded-full">
                  {t('sreda.approved')}
                </span>
              </h4>
            </div>
            <div className="divide-y divide-gray-100">
              {allProducts.filter((p: Product) => p.type === 'inverter').map((product: Product) => (
                <div key={product.id} className="px-4 sm:px-5 py-3 sm:py-4 flex justify-between items-center">
                  <div>
                    <p className="font-medium text-gray-800 text-sm sm:text-base">{product.brand} {product.model}</p>
                    <p className="text-xs sm:text-sm text-gray-500">{product.capacity}</p>
                  </div>
                  <span className="text-sm sm:text-base font-semibold text-gray-700">
                    {formatBDT(product.priceBdt, language)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Approved Solar Panels */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="bg-green-50 px-4 sm:px-5 py-3 sm:py-4 border-b border-gray-200">
              <h4 className="font-semibold text-green-800 text-sm sm:text-base flex items-center gap-2">
                ☀️ {t('sreda.panels')}
                <span className="text-xs sm:text-sm bg-green-200 text-green-800 px-2 py-0.5 rounded-full">
                  {t('sreda.approved')}
                </span>
              </h4>
            </div>
            <div className="divide-y divide-gray-100">
              {allProducts.filter((p: Product) => p.type === 'panel').map((product: Product) => (
                <div key={product.id} className="px-4 sm:px-5 py-3 sm:py-4 flex justify-between items-center">
                  <div>
                    <p className="font-medium text-gray-800 text-sm sm:text-base">{product.brand} {product.model}</p>
                    <p className="text-xs sm:text-sm text-gray-500">{product.capacity}</p>
                  </div>
                  <span className="text-sm sm:text-base font-semibold text-gray-700">
                    {formatBDT(product.priceBdt, language)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ──── Contact Collection Section ──── */}
      <section className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 sm:p-8 lg:p-10 text-white shadow-xl">
        <div className="max-w-3xl mx-auto text-center">
          <h3 className="text-2xl sm:text-3xl font-bold mb-2">{t('contact.title')}</h3>
          <p className="text-green-100 text-sm sm:text-base mb-6 sm:mb-8">{t('contact.desc')}</p>

          {!isSubmitted ? (
            <form onSubmit={handleContactSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <div className="text-left">
                <label className="block text-xs sm:text-sm font-semibold uppercase tracking-wider mb-1 ml-1 opacity-80">
                  {t('contact.email')}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('contact.emailPlaceholder')}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 sm:py-4 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-green-300 backdrop-blur-sm"
                />
              </div>
              <div className="text-left">
                <label className="block text-xs sm:text-sm font-semibold uppercase tracking-wider mb-1 ml-1 opacity-80">
                  {t('contact.phone')}
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t('contact.phonePlaceholder')}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 sm:py-4 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-green-300 backdrop-blur-sm"
                />
              </div>
              <div className="sm:col-span-2 mt-2">
                <button
                  type="submit"
                  className="w-full sm:w-auto bg-white text-green-600 font-bold px-10 sm:px-12 py-3.5 sm:py-4 rounded-xl shadow-lg hover:bg-green-50 transition-colors cursor-pointer"
                >
                  {t('contact.submit')}
                </button>
              </div>
            </form>
          ) : (
            <div className="bg-white/20 backdrop-blur-md rounded-xl p-6 sm:p-8 border border-white/30 animate-pulse">
              <p className="text-xl sm:text-2xl font-bold">{t('contact.success')}</p>
            </div>
          )}
        </div>
      </section>

      {/* ──── Action Buttons ──── */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4 pb-8">
        <button
          onClick={handleDownloadPDF}
          className="
            bg-gradient-to-r from-green-500 to-green-500 hover:from-green-600 hover:to-green-600
            text-white font-bold px-8 sm:px-10 py-3 sm:py-4 rounded-xl shadow-lg hover:shadow-xl text-sm sm:text-base
            transition-all duration-200 cursor-pointer
          "
        >
          {t('app.downloadPdf')}
        </button>
        <button
          onClick={onBack}
          className="
            bg-white border-2 border-gray-300 hover:border-green-400 text-gray-700
            font-bold px-8 sm:px-10 py-3 sm:py-4 rounded-xl hover:shadow-md text-sm sm:text-base
            transition-all duration-200 cursor-pointer
          "
        >
          {t('app.recalculate')}
        </button>
      </div>

      {/* ──── Footer Info ──── */}
      <div className="bg-gray-50 rounded-xl p-5 sm:p-6 text-center space-y-2 text-xs sm:text-sm text-gray-500">
        <p>{t('footer.disclaimer')}</p>
        <p>{t('footer.sreda')}</p>
        <p className="text-gray-400">{t('footer.netMetering')}</p>
      </div>
    </div>
  );
}
