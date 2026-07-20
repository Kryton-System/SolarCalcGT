/**
 * SolarCalcGT - Static Data Module
 * Contains appliances, SREDA-approved products, pricing, and reference data
 * All prices in BDT (৳) based on Bangladesh market rates (2025)
 */

import { Appliance, Product, HouseType, District } from './types';
import { getProducts, initializeDefaultProducts } from './adminService';

// ─────────────────────────────────────────────
// Common Bangladeshi household appliances
// ─────────────────────────────────────────────
export const appliances: Appliance[] = [
  {
    id: 'fan',
    nameEn: 'Fan',
    nameBn: 'ফ্যান',
    watt: 75,
    icon: '🌀',
    category: 'comfort',
    isMotor: false,
  },
  {
    id: 'ledLight',
    nameEn: 'LED Light',
    nameBn: 'বাতি (LED)',
    watt: 10,
    icon: '💡',
    category: 'lighting',
    isMotor: false,
  },
  {
    id: 'refrigerator',
    nameEn: 'Refrigerator',
    nameBn: 'ফ্রিজ',
    watt: 150,
    icon: '🧊',
    category: 'kitchen',
    isMotor: false,
  },
  {
    id: 'waterPump',
    nameEn: 'Water Pump',
    nameBn: 'পানির মোটর',
    watt: 750,
    icon: '💧',
    category: 'utility',
    isMotor: true, // Surge multiplier ×3 applies
  },
  {
    id: 'tv',
    nameEn: 'Television',
    nameBn: 'টেলিভিশন',
    watt: 80,
    icon: '📺',
    category: 'entertainment',
    isMotor: false,
  },
  {
    id: 'riceCooker',
    nameEn: 'Rice Cooker',
    nameBn: 'রাইস কুকার',
    watt: 700,
    icon: '🍚',
    category: 'kitchen',
    isMotor: false,
  },
  {
    id: 'phoneCharger',
    nameEn: 'Phone Charger',
    nameBn: 'মোবাইল চার্জ',
    watt: 10,
    icon: '📱',
    category: 'electronics',
    isMotor: false,
  },
  {
    id: 'ac',
    nameEn: 'AC (1 Ton)',
    nameBn: 'এয়ার কন্ডিশনার (১ টন)',
    watt: 1200,
    icon: '❄️',
    category: 'comfort',
    isMotor: false,
  },
];

// ─────────────────────────────────────────────
// DEFAULT SEED DATA - used when localStorage is empty
// ─────────────────────────────────────────────
export const defaultProducts: Product[] = [
  // ── Inverters (SREDA Approved) ──
  {
    id: 'inv-voltronic-1kw',
    type: 'inverter',
    brand: 'Voltronic',
    model: 'Axpert 1kW',
    capacity: '1kW',
    capacityWatt: 1000,
    priceBdt: 18000,
    sredaApproved: true,
  },
  {
    id: 'inv-voltronic-2kw',
    type: 'inverter',
    brand: 'Voltronic',
    model: 'Axpert 2kW',
    capacity: '2kW',
    capacityWatt: 2000,
    priceBdt: 30000,
    sredaApproved: true,
  },
  {
    id: 'inv-voltronic-3kw',
    type: 'inverter',
    brand: 'Voltronic',
    model: 'Axpert 3kW',
    capacity: '3kW',
    capacityWatt: 3000,
    priceBdt: 45000,
    sredaApproved: true,
  },
  {
    id: 'inv-voltronic-5kw',
    type: 'inverter',
    brand: 'Voltronic',
    model: 'Axpert 5kW',
    capacity: '5kW',
    capacityWatt: 5000,
    priceBdt: 75000,
    sredaApproved: true,
  },
  {
    id: 'inv-luminous-1.5kw',
    type: 'inverter',
    brand: 'Luminous',
    model: 'NXG 1.5kW',
    capacity: '1.5kW',
    capacityWatt: 1500,
    priceBdt: 24000,
    sredaApproved: true,
  },
  {
    id: 'inv-luminous-2kw',
    type: 'inverter',
    brand: 'Luminous',
    model: 'NXG 2kW',
    capacity: '2kW',
    capacityWatt: 2000,
    priceBdt: 32000,
    sredaApproved: true,
  },
  {
    id: 'inv-huawei-3kw',
    type: 'inverter',
    brand: 'Huawei',
    model: 'SUN2000 3kW',
    capacity: '3kW',
    capacityWatt: 3000,
    priceBdt: 48000,
    sredaApproved: true,
  },
  {
    id: 'inv-huawei-5kw',
    type: 'inverter',
    brand: 'Huawei',
    model: 'SUN2000 5kW',
    capacity: '5kW',
    capacityWatt: 5000,
    priceBdt: 78000,
    sredaApproved: true,
  },

  // ── Solar Panels (SREDA Approved) ──
  {
    id: 'panel-ja-550w',
    type: 'panel',
    brand: 'JA Solar',
    model: '550W Mono PERC',
    capacity: '550W',
    capacityWatt: 550,
    priceBdt: 22000,
    sredaApproved: true,
  },
  {
    id: 'panel-jinko-545w',
    type: 'panel',
    brand: 'Jinko Solar',
    model: '545W Mono',
    capacity: '545W',
    capacityWatt: 545,
    priceBdt: 21500,
    sredaApproved: true,
  },
  {
    id: 'panel-rec-540w',
    type: 'panel',
    brand: 'REC Group',
    model: '540W Alpha',
    capacity: '540W',
    capacityWatt: 540,
    priceBdt: 23500,
    sredaApproved: true,
  },

  // ── Batteries ──
  {
    id: 'bat-100ah',
    type: 'battery',
    brand: 'Rahimafrooz',
    model: 'Tubular 100Ah/12V',
    capacity: '100Ah/12V',
    capacityWatt: 1200, // 100Ah × 12V
    priceBdt: 16000,
    sredaApproved: true,
  },
  {
    id: 'bat-150ah',
    type: 'battery',
    brand: 'Rahimafrooz',
    model: 'Tubular 150Ah/12V',
    capacity: '150Ah/12V',
    capacityWatt: 1800, // 150Ah × 12V
    priceBdt: 22000,
    sredaApproved: true,
  },
  {
    id: 'bat-200ah',
    type: 'battery',
    brand: 'Rahimafrooz',
    model: 'Tubular 200Ah/12V',
    capacity: '200Ah/12V',
    capacityWatt: 2400, // 200Ah × 12V
    priceBdt: 28000,
    sredaApproved: true,
  },
  {
    id: 'bat-250ah',
    type: 'battery',
    brand: 'Rahimafrooz',
    model: 'Tubular 250Ah/12V',
    capacity: '250Ah/12V',
    capacityWatt: 3000, // 250Ah × 12V
    priceBdt: 35000,
    sredaApproved: true,
  },
];

/**
 * Get live products from localStorage (admin-managed)
 * Initializes with defaults on first call
 */
export function loadProducts(): Product[] {
  initializeDefaultProducts(defaultProducts);
  return [
    ...getProducts('inverter'),
    ...getProducts('panel'),
    ...getProducts('battery'),
  ];
}

/**
 * Get products of a single type from localStorage
 */
export function loadProductsByType(type: 'inverter' | 'panel' | 'battery'): Product[] {
  initializeDefaultProducts(defaultProducts);
  return getProducts(type);
}

// ─────────────────────────────────────────────
// Pricing Reference Data (Bangladesh 2025)
// ─────────────────────────────────────────────
export const pricingData = {
  // Solar panel pricing
  panelPerPiece: 22000, // ৳ per 550W panel
  panelBrand: 'JA Solar 550W Mono PERC',

  // Inverter pricing by capacity
  inverterPrices: {
    600: 12000,
    1000: 18000,
    1500: 24000,
    2000: 30000,
    3000: 45000,
    5000: 75000,
  } as Record<number, number>,

  // Battery pricing by Ah rating (per 12V unit)
  batteryPrices: {
    100: 16000,
    150: 22000,
    200: 28000,
    250: 35000,
  } as Record<number, number>,

  // Installation cost tiers
  installation: {
    basic: 8000,     // Budget installation
    standard: 12000, // Standard installation
    premium: 15000,  // Premium installation with accessories
  },

  // Bangladesh electricity rate
  electricityRatePerKwh: 8.50, // ৳/kWh average

  // Solar parameters for Bangladesh
  peakSunHours: 4.5,       // Average peak sun hours/day
  efficiencyFactor: 0.75,  // Dust, heat, wiring loss factor
};

// Standard inverter sizes available in Bangladesh market
export const standardInverterSizes = [600, 1000, 1500, 2000, 3000, 5000];

// Standard battery Ah ratings available
export const standardBatteryAh = [100, 150, 200, 250];

// ─────────────────────────────────────────────
// House Types
// ─────────────────────────────────────────────
export const houseTypes: HouseType[] = [
  { id: 'flat', labelEn: 'Flat / Apartment', labelBn: 'ফ্ল্যাট / অ্যাপার্টমেন্ট' },
  { id: 'village', labelEn: 'Village Home', labelBn: 'গ্রামের বাড়ি' },
  { id: 'business', labelEn: 'Small Business / Shop', labelBn: 'ছোট ব্যবসা / দোকান' },
];

// ─────────────────────────────────────────────
// Bangladesh Districts (major ones)
// ─────────────────────────────────────────────
export const districts: District[] = [
  { id: 'dhaka', nameEn: 'Dhaka', nameBn: 'ঢাকা' },
  { id: 'chittagong', nameEn: 'Chittagong', nameBn: 'চট্টগ্রাম' },
  { id: 'sylhet', nameEn: 'Sylhet', nameBn: 'সিলেট' },
  { id: 'rajshahi', nameEn: 'Rajshahi', nameBn: 'রাজশাহী' },
  { id: 'khulna', nameEn: 'Khulna', nameBn: 'খুলনা' },
  { id: 'barisal', nameEn: 'Barisal', nameBn: 'বরিশাল' },
  { id: 'rangpur', nameEn: 'Rangpur', nameBn: 'রংপুর' },
  { id: 'mymensingh', nameEn: 'Mymensingh', nameBn: 'ময়মনসিংহ' },
  { id: 'comilla', nameEn: 'Comilla', nameBn: 'কুমিল্লা' },
  { id: 'gazipur', nameEn: 'Gazipur', nameBn: 'গাজীপুর' },
  { id: 'narayanganj', nameEn: 'Narayanganj', nameBn: 'নারায়ণগঞ্জ' },
  { id: 'coxsbazar', nameEn: "Cox's Bazar", nameBn: 'কক্সবাজার' },
  { id: 'jessore', nameEn: 'Jessore', nameBn: 'যশোর' },
  { id: 'bogra', nameEn: 'Bogra', nameBn: 'বগুড়া' },
  { id: 'dinajpur', nameEn: 'Dinajpur', nameBn: 'দিনাজপুর' },
  { id: 'tangail', nameEn: 'Tangail', nameBn: 'টাঙ্গাইল' },
];
