/**
 * SolarCalcGT - Calculation Engine
 * All solar system sizing formulas with inline comments
 * Follows Bangladesh energy standards and SREDA guidelines
 *
 * Key parameters:
 *   - Peak sun hours: 4.5 hrs/day (Bangladesh average)
 *   - System efficiency: 0.75 (dust, heat, wiring losses)
 *   - Electricity rate: ৳8.50/kWh (Bangladesh average)
 *   - Motor surge: ×3 for water pumps (momentary startup current)
 */

import { ApplianceInput, Product, SystemPlan, ROIResult } from './types';
import { appliances, loadProductsByType, pricingData, standardInverterSizes } from './data';

// ─────────────────────────────────────────────────────────
// HELPER: Format number as BDT currency
// Uses Indian subcontinent numbering (lakhs, crores)
// ─────────────────────────────────────────────────────────
export function formatBDT(amount: number, lang: string): string {
  if (lang === 'bn') {
    return '৳' + amount.toLocaleString('bn-BD');
  }
  return '৳' + amount.toLocaleString('en-IN');
}

// ─────────────────────────────────────────────────────────
// HELPER: Format number with commas
// ─────────────────────────────────────────────────────────
export function formatNumber(num: number, lang: string): string {
  if (lang === 'bn') {
    return num.toLocaleString('bn-BD');
  }
  return num.toLocaleString('en-IN');
}

// ─────────────────────────────────────────────────────────
// 1. TOTAL LOAD (Watts) - includes surge for motors
// P_total = Σ (quantity × effective_watt)
// For motors (water pumps): effective_watt = rated_watt × 3
// ─────────────────────────────────────────────────────────
export function calculateTotalLoad(inputs: ApplianceInput[]): number {
  return inputs.reduce((totalLoad, input) => {
    const appliance = appliances.find(a => a.id === input.applianceId);
    if (!appliance || input.quantity <= 0) return totalLoad;

    // Apply surge multiplier (×3) for motor-type appliances
    // This accounts for the high inrush current during motor startup
    const effectiveWatt = appliance.isMotor ? appliance.watt * 3 : appliance.watt;

    return totalLoad + input.quantity * effectiveWatt;
  }, 0);
}

// ─────────────────────────────────────────────────────────
// 1b. RUNNING LOAD (Watts) - without surge, for battery sizing
// P_running = Σ (quantity × rated_watt)
// This is the continuous power draw, excluding surge
// ─────────────────────────────────────────────────────────
export function calculateRunningLoad(inputs: ApplianceInput[]): number {
  return inputs.reduce((totalLoad, input) => {
    const appliance = appliances.find(a => a.id === input.applianceId);
    if (!appliance || input.quantity <= 0) return totalLoad;

    // Running load uses rated wattage (no surge multiplier)
    return totalLoad + input.quantity * appliance.watt;
  }, 0);
}

// ─────────────────────────────────────────────────────────
// 2. DAILY ENERGY CONSUMPTION (Wh)
// E_daily = Σ (quantity × rated_watt × hours_per_day)
// Uses rated wattage (not surge) since surge is momentary
// ─────────────────────────────────────────────────────────
export function calculateDailyEnergy(inputs: ApplianceInput[]): number {
  return inputs.reduce((totalEnergy, input) => {
    const appliance = appliances.find(a => a.id === input.applianceId);
    if (!appliance || input.quantity <= 0 || input.hoursPerDay <= 0) return totalEnergy;

    // Energy = Power × Time, using rated wattage
    return totalEnergy + input.quantity * appliance.watt * input.hoursPerDay;
  }, 0);
}

// ─────────────────────────────────────────────────────────
// 3. INVERTER CAPACITY (W)
// Inverter = P_total × 1.3 (30% safety margin)
// Round up to nearest standard inverter size
// Standard sizes: 600W, 1000W, 1500W, 2000W, 3000W, 5000W
// ─────────────────────────────────────────────────────────
export function calculateInverterCapacity(totalLoad: number): number {
  // Apply 30% safety margin to handle peak loads and future expansion
  const requiredCapacity = totalLoad * 1.3;

  // Round up to nearest available standard inverter size
  const selectedSize = standardInverterSizes.find(size => size >= requiredCapacity);

  // Return the largest available if requirement exceeds all standard sizes
  return selectedSize || standardInverterSizes[standardInverterSizes.length - 1];
}

// ─────────────────────────────────────────────────────────
// 4. BATTERY CAPACITY
// Battery_Wh = running_load × backup_hours
// Battery_Ah = Battery_Wh / system_voltage
// System voltage: 24V (standard), 48V (premium/large systems)
// Round up to nearest standard Ah: 100, 150, 200, 250
// ─────────────────────────────────────────────────────────
export function calculateBatteryCapacity(
  runningLoad: number,
  backupHours: number,
  voltage: number
): { wh: number; ahPerBattery: number; recommendedAh: number; batteryCount: number } {
  // Total energy the battery bank must supply during outage
  const batteryWh = runningLoad * backupHours;

  // Number of 12V batteries needed in series to reach system voltage
  const batteriesInSeries = voltage / 12;

  // Required Ah per 12V battery unit
  const ahPerBattery = Math.ceil(batteryWh / (voltage));

  // Round up to nearest standard Ah rating
  const standardAh = [100, 150, 200, 250];
  const recommendedAh = standardAh.find(ah => ah >= ahPerBattery) || 250;

  return {
    wh: batteryWh,
    ahPerBattery,
    recommendedAh,
    batteryCount: batteriesInSeries,
  };
}

// ─────────────────────────────────────────────────────────
// 5. SOLAR PANEL SIZE (Wp)
// P_solar = E_daily / (peak_sun_hours × efficiency_factor)
// Panel count = ceil(P_solar / panel_wattage_per_unit)
// Bangladesh: 4.5 peak sun hours, 0.75 efficiency factor
// Default panel: 550Wp mono PERC
// ─────────────────────────────────────────────────────────
export function calculateSolarPanels(
  dailyEnergy: number,
  panelWattage: number = 550
): { totalWp: number; panelCount: number } {
  // Bangladesh average: 4.5 peak sun hours/day
  const peakSunHours = 4.5;

  // Efficiency factor: 0.75 (accounts for dust, heat, wiring, mismatch losses)
  const efficiencyFactor = 0.75;

  // Required solar array size in watts-peak
  const solarWattage = dailyEnergy / (peakSunHours * efficiencyFactor);

  // Number of panels, rounded up to whole panels
  const panelCount = Math.ceil(solarWattage / panelWattage);

  return {
    totalWp: panelCount * panelWattage,
    panelCount,
  };
}

// ─────────────────────────────────────────────────────────
// 6. GET RECOMMENDED INVERTER PRODUCT
// Selects the best SREDA-approved inverter for given capacity
// ─────────────────────────────────────────────────────────
export function getRecommendedInverter(capacityWatts: number): Product {
  const products = loadProductsByType('inverter');
  const inverters = products
    .filter(p => p.type === 'inverter' && p.capacityWatt >= capacityWatts && p.sredaApproved)
    .sort((a, b) => a.priceBdt - b.priceBdt);

  // Return the most affordable inverter that meets the capacity requirement
  return inverters[0] || products.find(p => p.id === 'inv-voltronic-5kw')!;
}

// ─────────────────────────────────────────────────────────
// 7. GET RECOMMENDED PANEL PRODUCT
// Default: JA Solar 550W Mono PERC (best value in BD market)
// ─────────────────────────────────────────────────────────
export function getRecommendedPanel(): Product {
  const products = loadProductsByType('panel');
  return products.find(p => p.id === 'panel-ja-550w')!;
}

// ─────────────────────────────────────────────────────────
// 8. GET RECOMMENDED BATTERY PRODUCT
// Selects battery with Ah rating >= required Ah
// ─────────────────────────────────────────────────────────
export function getRecommendedBattery(requiredAh: number): Product {
  const products = loadProductsByType('battery');
  const batteries = products
    .filter(p => p.type === 'battery' && p.sredaApproved)
    .sort((a, b) => a.capacityWatt - b.capacityWatt);

  // Each battery is 12V; Ah = capacityWatt / 12
  for (const bat of batteries) {
    const ah = bat.capacityWatt / 12;
    if (ah >= requiredAh) return bat;
  }

  // Return largest available if none meets requirement
  return batteries[batteries.length - 1];
}

// ─────────────────────────────────────────────────────────
// 9. GENERATE 3 SYSTEM PLANS
// Budget, Standard, and Premium plans with different configurations
// ─────────────────────────────────────────────────────────
export function generatePlans(
  inputs: ApplianceInput[],
  loadSheddingHours: number
): SystemPlan[] {
  // Calculate base metrics
  const totalLoad = calculateTotalLoad(inputs);
  const runningLoad = calculateRunningLoad(inputs);
  const dailyEnergy = calculateDailyEnergy(inputs);
  const panel = getRecommendedPanel();

  // Plan configurations with different backup levels and system voltages
  const planConfigs = [
    {
      planType: 'budget' as const,
      nameEn: 'Budget Plan',
      nameBn: 'বাজেট প্ল্যান',
      descriptionEn: 'Essential backup at the lowest cost',
      descriptionBn: 'সর্বনিম্ন খরচে প্রয়োজনীয় ব্যাকআপ',
      backupHours: Math.min(loadSheddingHours, 2), // Minimum 2 hours backup
      voltage: 24,
      installationKey: 'basic' as keyof typeof pricingData.installation,
      recommendedForEn: 'Users with limited budget needing basic backup',
      recommendedForBn: 'সীমিত বাজেটে মৌলিক ব্যাকআপ প্রয়োজন এমন ব্যবহারকারী',
      panelAdjustment: -1, // One fewer panel than calculated minimum
      inverterDownsize: false,
    },
    {
      planType: 'standard' as const,
      nameEn: 'Standard Plan',
      nameBn: 'মান প্ল্যান',
      descriptionEn: 'Balanced performance & reliability',
      descriptionBn: 'সুষম কর্মক্ষমতা ও নির্ভরযোগ্যতা',
      backupHours: Math.max(loadSheddingHours, 4), // At least 4 hours or user's load shedding hours
      voltage: 24,
      installationKey: 'standard' as keyof typeof pricingData.installation,
      recommendedForEn: 'Households wanting reliable power during outages',
      recommendedForBn: 'লোডশেডিংয়ে নির্ভরযোগ্য বিদ্যুৎ চাওয়া পরিবার',
      panelAdjustment: 0, // Exactly as calculated
      inverterDownsize: false,
    },
    {
      planType: 'premium' as const,
      nameEn: 'Premium Plan',
      nameBn: 'প্রিমিয়াম প্ল্যান',
      descriptionEn: 'Maximum power independence with hybrid inverter',
      descriptionBn: 'হাইব্রিড ইনভার্টার সহ সর্বোচ্চ বিদ্যুৎ স্বাধীনতা',
      backupHours: Math.max(loadSheddingHours + 2, 8), // Full day backup capability
      voltage: 48,
      installationKey: 'premium' as keyof typeof pricingData.installation,
      recommendedForEn: 'Those seeking complete energy independence',
      recommendedForBn: 'সম্পূর্ণ বিদ্যুৎ স্বাধীনতা চাওয়া ব্যবহারকারী',
      panelAdjustment: 2, // Extra panels for faster charging and surplus
      inverterDownsize: false,
    },
  ];

  // Calculate base panel count from daily energy
  const basePanels = calculateSolarPanels(dailyEnergy, panel.capacityWatt);

  return planConfigs.map(config => {
    // ── Inverter selection ──
    const inverterCap = calculateInverterCapacity(totalLoad);
    const inverter = getRecommendedInverter(inverterCap);

    // ── Battery calculation ──
    const batteryCalc = calculateBatteryCapacity(
      runningLoad,
      config.backupHours,
      config.voltage
    );
    const battery = getRecommendedBattery(batteryCalc.recommendedAh);
    const batteryCount = config.voltage / 12; // Batteries in series for system voltage

    // ── Panel count with plan adjustment ──
    const panelCount = Math.max(basePanels.panelCount + config.panelAdjustment, 1);

    // ── Cost calculation ──
    const panelCost = panelCount * panel.priceBdt;
    const inverterCost = inverter.priceBdt;
    const batteryCost = batteryCount * battery.priceBdt;
    const installationCost = pricingData.installation[config.installationKey];
    const totalCost = panelCost + inverterCost + batteryCost + installationCost;

    return {
      planType: config.planType,
      nameEn: config.nameEn,
      nameBn: config.nameBn,
      descriptionEn: config.descriptionEn,
      descriptionBn: config.descriptionBn,
      inverter,
      panel,
      battery,
      batteryCount,
      panelCount,
      backupHours: config.backupHours,
      voltage: config.voltage,
      installationCost,
      panelCost,
      inverterCost,
      batteryCost,
      totalCost,
      recommendedForEn: config.recommendedForEn,
      recommendedForBn: config.recommendedForBn,
    };
  });
}

// ─────────────────────────────────────────────────────────
// 10. ROI (Return on Investment) CALCULATOR
// Monthly savings = E_daily × 30 × electricity_rate / 1000
// Payback period = System_cost / (Monthly_savings × 12)
// 10-year savings = Monthly_savings × 12 × 10 - System_cost
// ─────────────────────────────────────────────────────────
export function calculateROI(
  dailyEnergyWh: number,
  systemCost: number,
  monthlyBill: number
): ROIResult {
  // Bangladesh average electricity rate
  const electricityRate = pricingData.electricityRatePerKwh; // ৳8.50/kWh

  // Convert daily energy from Wh to kWh
  const dailyEnergyKwh = dailyEnergyWh / 1000;

  // Monthly solar energy generation (kWh)
  const monthlySolarKwh = dailyEnergyKwh * 30;

  // Monthly savings: energy produced × electricity rate
  const monthlySavings = Math.round(monthlySolarKwh * electricityRate);

  // Payback period: how many years to recover the investment
  const paybackYears = monthlySavings > 0
    ? Math.round((systemCost / (monthlySavings * 12)) * 10) / 10
    : 0;

  // 10-year net savings (total savings minus system cost)
  const tenYearSavings = monthlySavings * 12 * 10 - systemCost;

  return {
    monthlySavings,
    paybackYears,
    tenYearSavings: Math.round(tenYearSavings),
    monthlyBill,
    systemCost,
  };
}
