/**
 * SolarCalcGT - Admin Service
 * Manages products (inverters, panels, batteries) via localStorage
 * Admin can add, edit, delete products - prices update everywhere
 * 
 * Data flow:
 *   Admin Panel → localStorage → data.ts reads → calculations.ts uses
 */

import { Product } from './types';

// localStorage keys for each product type
const STORAGE_KEYS = {
  inverter: 'solarcalcgt_inverters',
  panel: 'solarcalcgt_panels',
  battery: 'solarcalcgt_batteries',
  initialized: 'solarcalcgt_initialized',
} as const;

// Admin password (simple client-side gate)
export const ADMIN_PASSWORD = 'solaradmin';

/**
 * Get all products of a specific type from localStorage
 * Returns empty array if none stored
 */
export function getProducts(type: 'inverter' | 'panel' | 'battery'): Product[] {
  const key = STORAGE_KEYS[type];
  const raw = localStorage.getItem(key);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Product[];
  } catch {
    return [];
  }
}

/**
 * Save all products of a specific type to localStorage
 */
export function saveProducts(type: 'inverter' | 'panel' | 'battery', products: Product[]): void {
  const key = STORAGE_KEYS[type];
  localStorage.setItem(key, JSON.stringify(products));
}

/**
 * Add a single product
 * Generates a unique ID based on type + timestamp
 */
export function addProduct(type: 'inverter' | 'panel' | 'battery', product: Omit<Product, 'id'>): Product {
  const products = getProducts(type);
  const newProduct: Product = {
    ...product,
    id: `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  };
  products.push(newProduct);
  saveProducts(type, products);
  return newProduct;
}

/**
 * Update an existing product by ID
 */
export function updateProduct(type: 'inverter' | 'panel' | 'battery', id: string, updates: Partial<Product>): Product | null {
  const products = getProducts(type);
  const index = products.findIndex(p => p.id === id);
  if (index === -1) return null;

  products[index] = { ...products[index], ...updates, id }; // preserve ID
  saveProducts(type, products);
  return products[index];
}

/**
 * Delete a product by ID
 */
export function deleteProduct(type: 'inverter' | 'panel' | 'battery', id: string): boolean {
  const products = getProducts(type);
  const filtered = products.filter(p => p.id !== id);
  if (filtered.length === products.length) return false; // not found
  saveProducts(type, filtered);
  return true;
}

/**
 * Initialize localStorage with default seed data if not already done
 * Called once on app startup
 */
export function initializeDefaultProducts(defaultProducts: Product[]): void {
  const initialized = localStorage.getItem(STORAGE_KEYS.initialized);
  if (initialized) return; // Already seeded

  const types: ('inverter' | 'panel' | 'battery')[] = ['inverter', 'panel', 'battery'];
  types.forEach(type => {
    const filtered = defaultProducts.filter(p => p.type === type);
    saveProducts(type, filtered);
  });

  localStorage.setItem(STORAGE_KEYS.initialized, 'true');
}

/**
 * Reset all product data to defaults
 * Used in admin panel "Reset to Defaults" feature
 */
export function resetToDefaults(defaultProducts: Product[]): void {
  localStorage.removeItem(STORAGE_KEYS.initialized);
  localStorage.removeItem(STORAGE_KEYS.inverter);
  localStorage.removeItem(STORAGE_KEYS.panel);
  localStorage.removeItem(STORAGE_KEYS.battery);
  initializeDefaultProducts(defaultProducts);
}

/**
 * Check if admin session is active (simple sessionStorage flag)
 */
export function isAdminLoggedIn(): boolean {
  return sessionStorage.getItem('solarcalcgt_admin') === 'true';
}

/**
 * Log in to admin panel
 */
export function adminLogin(password: string): boolean {
  if (password === ADMIN_PASSWORD) {
    sessionStorage.setItem('solarcalcgt_admin', 'true');
    return true;
  }
  return false;
}

/**
 * Log out of admin panel
 */
export function adminLogout(): void {
  sessionStorage.removeItem('solarcalcgt_admin');
}
