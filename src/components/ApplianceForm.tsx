/**
 * SolarCalcGT - Appliance Form Component
 * Two-step input form:
 *   Step 1: Select appliances with quantity and hours per day
 *   Step 2: Additional info (load shedding, budget, house type, district, monthly bill)
 * Mobile-first responsive design
 */

import { useState } from 'react';
import { useLanguage } from '../LanguageContext';
import { appliances, houseTypes, districts } from '../data';

interface ApplianceFormData {
  quantities: Record<string, number>;
  hours: Record<string, number>;
  loadSheddingHours: number;
  budget: string;
  houseType: string;
  district: string;
  monthlyBill: string;
}

interface ApplianceFormProps {
  onCalculate: (data: ApplianceFormData) => void;
}

export default function ApplianceForm({ onCalculate }: ApplianceFormProps) {
  const { t, language } = useLanguage();

  // Form state
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [hours, setHours] = useState<Record<string, number>>({});
  const [loadSheddingHours, setLoadSheddingHours] = useState<number>(4);
  const [budget, setBudget] = useState<string>('');
  const [houseType, setHouseType] = useState<string>('');
  const [district, setDistrict] = useState<string>('');
  const [monthlyBill, setMonthlyBill] = useState<string>('');
  const [error, setError] = useState<string>('');

  // Update quantity for an appliance
  const updateQuantity = (id: string, value: number) => {
    setQuantities(prev => ({ ...prev, [id]: Math.max(0, value) }));
  };

  // Update hours for an appliance
  const updateHours = (id: string, value: number) => {
    setHours(prev => ({ ...prev, [id]: Math.max(0, Math.min(24, value)) }));
  };

  // Validate and submit
  const handleCalculate = () => {
    // Check that at least one appliance is selected
    const hasAppliance = Object.values(quantities).some(q => q > 0);
    if (!hasAppliance) {
      setError(t('validation.selectAppliance'));
      return;
    }

    // Check that selected appliances have hours
    const missingHours = Object.entries(quantities).some(
      ([id, qty]) => qty > 0 && (!hours[id] || hours[id] <= 0)
    );
    if (missingHours) {
      setError(t('validation.enterHours'));
      return;
    }

    setError('');
    onCalculate({
      quantities,
      hours,
      loadSheddingHours,
      budget,
      houseType,
      district,
      monthlyBill,
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8 sm:space-y-10">
      {/* ──── STEP 1: Appliance Selection ──── */}
      <section>
        <div className="flex items-center gap-3 mb-2">
          <span className="bg-green-100 text-green-800 rounded-full w-10 h-10 flex items-center justify-center font-bold text-sm sm:text-base">
            1
          </span>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800">
            {t('app.step1')}
          </h2>
        </div>
        <p className="text-gray-500 text-sm sm:text-base mb-6 ml-13 sm:ml-14">{t('app.step1Desc')}</p>

        {/* Appliance Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {appliances.map(app => {
            const qty = quantities[app.id] || 0;
            const isSelected = qty > 0;
            const name = language === 'bn' ? app.nameBn : app.nameEn;

            return (
              <div
                key={app.id}
                className={`
                  rounded-xl border-2 p-4 sm:p-5 transition-all duration-200
                  ${isSelected
                    ? 'border-green-400 bg-green-50 shadow-md'
                    : 'border-gray-200 bg-white hover:border-green-200 hover:shadow-sm'
                  }
                `}
              >
                {/* Appliance Header */}
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-3xl sm:text-4xl">{app.icon}</span>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-800 text-sm sm:text-base truncate">
                      {name}
                    </h3>
                    <span className={`
                      inline-block text-xs sm:text-sm px-2 py-0.5 rounded-full font-medium
                      ${app.isMotor
                        ? 'bg-red-100 text-red-700'
                        : 'bg-gray-100 text-gray-600'
                      }
                    `}>
                      {app.watt}{t('appliance.wattUnit')}
                      {app.isMotor && ' (×3 surge)'}
                    </span>
                  </div>
                </div>

                {/* Quantity Input */}
                <div className="mb-2">
                  <label className="text-xs sm:text-sm text-gray-500 block mb-1">
                    {t('input.quantity')}
                  </label>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => updateQuantity(app.id, qty - 1)}
                      className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-lg sm:text-xl flex items-center justify-center transition-colors cursor-pointer"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      min="0"
                      max="20"
                      value={qty}
                      onChange={e => updateQuantity(app.id, parseInt(e.target.value) || 0)}
                      className="w-16 h-10 sm:h-11 text-center rounded-lg border border-gray-300 text-sm sm:text-base font-semibold focus:outline-none focus:ring-2 focus:ring-green-400"
                    />
                    <button
                      onClick={() => updateQuantity(app.id, qty + 1)}
                      className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-lg sm:text-xl flex items-center justify-center transition-colors cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Hours Input */}
                {isSelected && (
                  <div className="animate-in fade-in">
                    <label className="text-xs sm:text-sm text-gray-500 block mb-1">
                      {t('input.hoursPerDay')}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min="0"
                        max="24"
                        step="0.5"
                        value={hours[app.id] || 0}
                        onChange={e => updateHours(app.id, parseFloat(e.target.value))}
                        className="flex-1 h-2 accent-green-500 cursor-pointer"
                      />
                      <span className="text-sm sm:text-base font-semibold text-green-700 w-14 text-right">
                        {hours[app.id] || 0}h
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ──── STEP 2: Additional Information ──── */}
      <section>
        <div className="flex items-center gap-3 mb-2">
          <span className="bg-green-100 text-green-800 rounded-full w-10 h-10 flex items-center justify-center font-bold text-sm sm:text-base">
            2
          </span>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800">
            {t('app.step2')}
          </h2>
        </div>
        <p className="text-gray-500 text-sm sm:text-base mb-6 ml-13 sm:ml-14">{t('app.step2Desc')}</p>

        <div className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 space-y-6 sm:space-y-8 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
            {/* Load Shedding Hours */}
            <div>
              <label className="block text-sm sm:text-base font-semibold text-gray-700 mb-1">
                {t('input.loadShedding')} *
              </label>
              <p className="text-xs sm:text-sm text-gray-400 mb-2">{t('input.loadSheddingDesc')}</p>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="0"
                  max="12"
                  step="0.5"
                  value={loadSheddingHours}
                  onChange={e => setLoadSheddingHours(parseFloat(e.target.value))}
                  className="flex-1 h-2 accent-green-500 cursor-pointer"
                />
                <span className="text-lg sm:text-xl font-bold text-green-700 min-w-[3rem] text-right">
                  {loadSheddingHours}h
                </span>
              </div>
            </div>

            {/* Budget */}
            <div>
              <label className="block text-sm sm:text-base font-semibold text-gray-700 mb-1">
                {t('input.budget')}
              </label>
              <p className="text-xs sm:text-sm text-gray-400 mb-2">{t('input.budgetOptional')}</p>
              <input
                type="number"
                value={budget}
                onChange={e => setBudget(e.target.value)}
                placeholder={t('input.budgetPlaceholder')}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent"
              />
            </div>

            {/* House Type */}
            <div>
              <label className="block text-sm sm:text-base font-semibold text-gray-700 mb-1">
                {t('input.houseType')}
              </label>
              <select
                value={houseType}
                onChange={e => setHouseType(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 text-sm sm:text-base bg-white focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent cursor-pointer"
              >
                <option value="">{t('input.selectHouseType')}</option>
                {houseTypes.map(ht => (
                  <option key={ht.id} value={ht.id}>
                    {language === 'bn' ? ht.labelBn : ht.labelEn}
                  </option>
                ))}
              </select>
            </div>

            {/* District */}
            <div>
              <label className="block text-sm sm:text-base font-semibold text-gray-700 mb-1">
                {t('input.district')}
              </label>
              <select
                value={district}
                onChange={e => setDistrict(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 text-sm sm:text-base bg-white focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent cursor-pointer"
              >
                <option value="">{t('input.selectDistrict')}</option>
                {districts.map(d => (
                  <option key={d.id} value={d.id}>
                    {language === 'bn' ? d.nameBn : d.nameEn}
                  </option>
                ))}
              </select>
            </div>

            {/* Monthly Bill */}
            <div className="sm:col-span-2">
              <label className="block text-sm sm:text-base font-semibold text-gray-700 mb-1">
                {t('input.monthlyBill')}
              </label>
              <p className="text-xs sm:text-sm text-gray-400 mb-2">{t('input.monthlyBillDesc')}</p>
              <input
                type="number"
                value={monthlyBill}
                onChange={e => setMonthlyBill(e.target.value)}
                placeholder={t('input.monthlyBillPlaceholder')}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-700 text-sm sm:text-base text-center">
          ⚠️ {error}
        </div>
      )}

      {/* Calculate Button */}
      <div className="text-center pb-8">
        <button
          onClick={handleCalculate}
          className="
            bg-gradient-to-r from-green-500 to-green-500 hover:from-green-600 hover:to-green-600
            text-white font-bold text-lg sm:text-xl px-10 sm:px-12 py-4 sm:py-5 rounded-xl
            shadow-lg hover:shadow-xl transform hover:-translate-y-0.5
            transition-all duration-200 cursor-pointer
          "
        >
          ☀️ {t('app.calculate')}
        </button>
      </div>
    </div>
  );
}
