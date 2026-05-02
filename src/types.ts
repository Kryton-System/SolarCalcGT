/**
 * SolarCalcGT - TypeScript Type Definitions
 * All interfaces and types for the solar estimation system
 */

export type Language = 'en' | 'bn';

/** Appliance definition with bilingual support */
export interface Appliance {
  id: string;
  nameEn: string;
  nameBn: string;
  watt: number;
  icon: string;
  category: string;
  isMotor: boolean;
}

/** User input for a single appliance */
export interface ApplianceInput {
  applianceId: string;
  quantity: number;
  hoursPerDay: number;
}

/** SREDA-approved product (inverter, panel, or battery) */
export interface Product {
  id: string;
  type: 'inverter' | 'panel' | 'battery';
  brand: string;
  model: string;
  capacity: string;
  capacityWatt: number;
  priceBdt: number;
  sredaApproved: boolean;
}

/** House type option */
export interface HouseType {
  id: string;
  labelEn: string;
  labelBn: string;
}

/** District option */
export interface District {
  id: string;
  nameEn: string;
  nameBn: string;
}

/** Core calculation results */
export interface CalculationResults {
  totalLoadWatts: number;
  runningLoadWatts: number;
  dailyEnergyWh: number;
  inverterCapacityWatts: number;
  batteryCapacityWh: number;
  batteryCapacityAh: number;
  batteryVoltage: number;
  solarPanelCount: number;
  solarPanelWattEach: number;
  totalSolarWp: number;
}

/** A complete system plan (budget/standard/premium) */
export interface SystemPlan {
  planType: 'budget' | 'standard' | 'premium';
  nameEn: string;
  nameBn: string;
  descriptionEn: string;
  descriptionBn: string;
  inverter: Product;
  panel: Product;
  battery: Product;
  batteryCount: number;
  panelCount: number;
  backupHours: number;
  voltage: number;
  installationCost: number;
  panelCost: number;
  inverterCost: number;
  batteryCost: number;
  totalCost: number;
  recommendedForEn: string;
  recommendedForBn: string;
}

/** ROI calculation result */
export interface ROIResult {
  monthlySavings: number;
  paybackYears: number;
  tenYearSavings: number;
  monthlyBill: number;
  systemCost: number;
}

/** All user inputs collected from the form */
export interface UserInputs {
  applianceInputs: Record<string, { quantity: number; hoursPerDay: number }>;
  loadSheddingHours: number;
  budget: number;
  houseType: string;
  district: string;
  monthlyBill: number;
}
