/**
 * SolarCalcGT - Admin Panel Component
 * Full CRUD management for inverters, solar panels, and batteries
 * 
 * Features:
 *   - Tab-based navigation (Inverters / Panels / Batteries)
 *   - Add new product with inline form
 *   - Edit existing product inline
 *   - Delete with confirmation
 *   - Reset to factory defaults
 *   - All changes persisted to localStorage immediately
 */

import { useState, useEffect, useCallback } from 'react';
import { useLanguage } from '../LanguageContext';
import { Product } from '../types';
import { getProducts, addProduct, updateProduct, deleteProduct, resetToDefaults } from '../adminService';
import { defaultProducts } from '../data';
import { formatBDT } from '../calculations';

type ProductType = 'inverter' | 'panel' | 'battery';

// Form state for adding/editing a product
interface ProductFormData {
  brand: string;
  model: string;
  capacity: string;
  capacityWatt: number;
  priceBdt: number;
  sredaApproved: boolean;
}

// Empty form template
const emptyForm: ProductFormData = {
  brand: '',
  model: '',
  capacity: '',
  capacityWatt: 0,
  priceBdt: 0,
  sredaApproved: true,
};

interface AdminPanelProps {
  onBack: () => void;
}

export default function AdminPanel({ onBack }: AdminPanelProps) {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<ProductType>('inverter');
  const [productList, setProductList] = useState<Product[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormData>(emptyForm);
  const [toast, setToast] = useState<string>('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Load products for the active tab
  const loadList = useCallback(() => {
    setProductList(getProducts(activeTab));
  }, [activeTab]);

  useEffect(() => {
    loadList();
    setShowAddForm(false);
    setEditingId(null);
    setDeleteConfirmId(null);
  }, [activeTab, loadList]);

  // Show toast notification
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  // Handle form field changes
  const updateForm = (field: keyof ProductFormData, value: string | number | boolean) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  // Validate form data
  const validateForm = (): boolean => {
    return form.brand.trim() !== '' &&
      form.model.trim() !== '' &&
      form.capacity.trim() !== '' &&
      form.capacityWatt > 0 &&
      form.priceBdt > 0;
  };

  // Add new product
  const handleAdd = () => {
    if (!validateForm()) return;
    addProduct(activeTab, {
      type: activeTab,
      brand: form.brand.trim(),
      model: form.model.trim(),
      capacity: form.capacity.trim(),
      capacityWatt: form.capacityWatt,
      priceBdt: form.priceBdt,
      sredaApproved: form.sredaApproved,
    });
    setForm(emptyForm);
    setShowAddForm(false);
    loadList();
    showToast(t('admin.productAdded'));
  };

  // Start editing a product
  const startEdit = (product: Product) => {
    setEditingId(product.id);
    setForm({
      brand: product.brand,
      model: product.model,
      capacity: product.capacity,
      capacityWatt: product.capacityWatt,
      priceBdt: product.priceBdt,
      sredaApproved: product.sredaApproved,
    });
    setShowAddForm(false);
    setDeleteConfirmId(null);
  };

  // Save edited product
  const handleSaveEdit = () => {
    if (!editingId || !validateForm()) return;
    updateProduct(activeTab, editingId, {
      brand: form.brand.trim(),
      model: form.model.trim(),
      capacity: form.capacity.trim(),
      capacityWatt: form.capacityWatt,
      priceBdt: form.priceBdt,
      sredaApproved: form.sredaApproved,
    });
    setEditingId(null);
    setForm(emptyForm);
    loadList();
    showToast(t('admin.productUpdated'));
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowAddForm(false);
  };

  // Delete product
  const handleDelete = (id: string) => {
    deleteProduct(activeTab, id);
    setDeleteConfirmId(null);
    loadList();
    showToast(t('admin.productDeleted'));
  };

  // Reset all products to defaults
  const handleResetDefaults = () => {
    resetToDefaults(defaultProducts);
    loadList();
    showToast('Defaults restored!');
  };

  // Tab configuration
  const tabs: { type: ProductType; icon: string; label: string }[] = [
    { type: 'inverter', icon: '⚡', label: t('admin.inverters') },
    { type: 'panel', icon: '☀️', label: t('admin.panels') },
    { type: 'battery', icon: '🔋', label: t('admin.batteries') },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {/* Toast notification */}
      {toast && (
        <div className="fixed top-20 right-4 z-50 bg-emerald-500 text-white px-6 py-3 rounded-lg shadow-xl font-medium text-sm animate-in">
          ✓ {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 sm:mb-8 gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 flex items-center gap-2">
            🛠️ {t('admin.title')}
          </h2>
          <p className="text-sm sm:text-base text-gray-500">{t('admin.subtitle')}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onBack}
            className="px-4 py-2 sm:px-5 sm:py-2.5 bg-white border border-gray-300 hover:border-green-400 text-gray-700 rounded-lg text-sm sm:text-base font-medium transition-all cursor-pointer"
          >
            ⬅️ {t('app.back')}
          </button>
          <button
            onClick={handleResetDefaults}
            className="px-4 py-2 sm:px-5 sm:py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm sm:text-base font-medium transition-colors cursor-pointer"
          >
            🔄 {t('admin.resetDefaults')}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 sm:gap-5 mb-6 sm:mb-8">
        {tabs.map(tab => {
          const count = tab.type === activeTab ? productList.length : getProducts(tab.type).length;
          return (
            <button
              key={tab.type}
              onClick={() => setActiveTab(tab.type)}
              className={`
                rounded-xl p-4 sm:p-5 text-center transition-all cursor-pointer border-2
                ${tab.type === activeTab
                  ? 'border-green-400 bg-green-50 shadow-md'
                  : 'border-gray-200 bg-white hover:border-green-200'
                }
              `}
            >
              <span className="text-2xl sm:text-3xl block">{tab.icon}</span>
              <p className="text-sm sm:text-base font-semibold text-gray-800 mt-1">{tab.label}</p>
              <p className="text-xs sm:text-sm text-gray-500">{count} {t('admin.totalProducts').toLowerCase()}</p>
            </button>
          );
        })}
      </div>

      {/* Product Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {/* Table Header with Add button */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-3 sm:py-4 bg-gray-50 border-b border-gray-200">
          <h3 className="font-semibold text-gray-800 text-sm sm:text-base">
            {tabs.find(tb => tb.type === activeTab)?.icon}{' '}
            {tabs.find(tb => tb.type === activeTab)?.label}
            <span className="text-gray-400 text-sm ml-2">({productList.length})</span>
          </h3>
          <button
            onClick={() => { setShowAddForm(true); setEditingId(null); setForm(emptyForm); }}
            className="px-4 py-2 sm:px-5 sm:py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-lg text-sm sm:text-base font-semibold transition-colors cursor-pointer"
          >
            {t('admin.addProduct')}
          </button>
        </div>

        {/* Add Product Form (inline) */}
        {showAddForm && (
          <div className="bg-green-50 border-b border-green-200 p-4 sm:p-5">
            <h4 className="font-semibold text-green-800 text-sm sm:text-base mb-3">{t('admin.addProduct')}</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              <input
                type="text"
                placeholder={t('admin.brandPlaceholder')}
                value={form.brand}
                onChange={e => updateForm('brand', e.target.value)}
                className="px-3 py-2 sm:py-2.5 rounded-lg border border-gray-300 text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
              />
              <input
                type="text"
                placeholder={t('admin.modelPlaceholder')}
                value={form.model}
                onChange={e => updateForm('model', e.target.value)}
                className="px-3 py-2 sm:py-2.5 rounded-lg border border-gray-300 text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
              />
              <input
                type="text"
                placeholder={t('admin.capacityPlaceholder')}
                value={form.capacity}
                onChange={e => updateForm('capacity', e.target.value)}
                className="px-3 py-2 sm:py-2.5 rounded-lg border border-gray-300 text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
              />
              <input
                type="number"
                placeholder={t('admin.capacityWatt')}
                value={form.capacityWatt || ''}
                onChange={e => updateForm('capacityWatt', parseInt(e.target.value) || 0)}
                className="px-3 py-2 sm:py-2.5 rounded-lg border border-gray-300 text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
              />
              <input
                type="number"
                placeholder={t('admin.pricePlaceholder')}
                value={form.priceBdt || ''}
                onChange={e => updateForm('priceBdt', parseInt(e.target.value) || 0)}
                className="px-3 py-2 sm:py-2.5 rounded-lg border border-gray-300 text-sm sm:text-base focus:ring-2 focus:ring-green-400 focus:outline-none"
              />
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-sm sm:text-base cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.sredaApproved}
                    onChange={e => updateForm('sredaApproved', e.target.checked)}
                    className="w-5 h-5 accent-green-500 cursor-pointer"
                  />
                  <span className="text-xs sm:text-sm text-gray-600">{t('admin.sredaApproved')}</span>
                </label>
              </div>
            </div>
            <div className="flex gap-2 sm:gap-3 mt-3 sm:mt-4">
              <button
                onClick={handleAdd}
                disabled={!validateForm()}
                className="px-5 sm:px-6 py-2 sm:py-2.5 bg-green-500 hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg text-sm sm:text-base font-semibold transition-colors cursor-pointer"
              >
                {t('admin.save')}
              </button>
              <button
                onClick={cancelEdit}
                className="px-5 sm:px-6 py-2 sm:py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg text-sm sm:text-base font-medium transition-colors cursor-pointer"
              >
                {t('admin.cancel')}
              </button>
            </div>
          </div>
        )}

        {/* Desktop Table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-sm sm:text-base">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-600">
                <th className="text-left px-4 sm:px-5 py-3 sm:py-4 font-semibold">{t('admin.brand')}</th>
                <th className="text-left px-4 sm:px-5 py-3 sm:py-4 font-semibold">{t('admin.model')}</th>
                <th className="text-left px-4 sm:px-5 py-3 sm:py-4 font-semibold">{t('admin.capacity')}</th>
                <th className="text-right px-4 sm:px-5 py-3 sm:py-4 font-semibold">{t('admin.capacityWatt')}</th>
                <th className="text-right px-4 sm:px-5 py-3 sm:py-4 font-semibold">{t('admin.price')}</th>
                <th className="text-center px-4 sm:px-5 py-3 sm:py-4 font-semibold">{t('admin.sredaStatus')}</th>
                <th className="text-center px-4 sm:px-5 py-3 sm:py-4 font-semibold">{t('admin.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {productList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-gray-400">
                    {t('admin.noProducts')}
                  </td>
                </tr>
              ) : (
                productList.map(product => (
                  <tr key={product.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    {editingId === product.id ? (
                      /* ── Inline Edit Mode ── */
                      <>
                        <td className="px-3 py-2">
                          <input type="text" value={form.brand}
                            onChange={e => updateForm('brand', e.target.value)}
                            className="w-full px-2 py-1 rounded border border-green-300 text-sm focus:ring-1 focus:ring-green-400 focus:outline-none" />
                        </td>
                        <td className="px-3 py-2">
                          <input type="text" value={form.model}
                            onChange={e => updateForm('model', e.target.value)}
                            className="w-full px-2 py-1 rounded border border-green-300 text-sm focus:ring-1 focus:ring-green-400 focus:outline-none" />
                        </td>
                        <td className="px-3 py-2">
                          <input type="text" value={form.capacity}
                            onChange={e => updateForm('capacity', e.target.value)}
                            className="w-full px-2 py-1 rounded border border-green-300 text-sm focus:ring-1 focus:ring-green-400 focus:outline-none" />
                        </td>
                        <td className="px-3 py-2">
                          <input type="number" value={form.capacityWatt}
                            onChange={e => updateForm('capacityWatt', parseInt(e.target.value) || 0)}
                            className="w-20 px-2 py-1 rounded border border-green-300 text-sm text-right focus:ring-1 focus:ring-green-400 focus:outline-none" />
                        </td>
                        <td className="px-3 py-2">
                          <input type="number" value={form.priceBdt}
                            onChange={e => updateForm('priceBdt', parseInt(e.target.value) || 0)}
                            className="w-28 px-2 py-1 rounded border border-green-300 text-sm text-right focus:ring-1 focus:ring-green-400 focus:outline-none" />
                        </td>
                        <td className="px-3 py-2 text-center">
                          <input type="checkbox" checked={form.sredaApproved}
                            onChange={e => updateForm('sredaApproved', e.target.checked)}
                            className="w-4 h-4 accent-green-500 cursor-pointer" />
                        </td>
                        <td className="px-3 py-2 text-center">
                          <div className="flex justify-center gap-1">
                            <button onClick={handleSaveEdit}
                              className="px-3 py-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded text-xs font-semibold cursor-pointer">
                              {t('admin.save')}
                            </button>
                            <button onClick={cancelEdit}
                              className="px-3 py-1 bg-gray-300 hover:bg-gray-400 text-gray-700 rounded text-xs font-medium cursor-pointer">
                              {t('admin.cancel')}
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      /* ── Display Mode ── */
                      <>
                        <td className="px-4 sm:px-5 py-3 sm:py-4 font-medium text-gray-800 text-sm sm:text-base">{product.brand}</td>
                        <td className="px-4 sm:px-5 py-3 sm:py-4 text-gray-600 text-sm sm:text-base">{product.model}</td>
                        <td className="px-4 sm:px-5 py-3 sm:py-4 text-gray-600 text-sm sm:text-base">{product.capacity}</td>
                        <td className="px-4 sm:px-5 py-3 sm:py-4 text-right text-gray-600 text-sm sm:text-base">{product.capacityWatt.toLocaleString()}W</td>
                        <td className="px-4 sm:px-5 py-3 sm:py-4 text-right font-semibold text-gray-800 text-sm sm:text-base">
                          {formatBDT(product.priceBdt, 'en')}
                        </td>
                        <td className="px-4 sm:px-5 py-3 sm:py-4 text-center">
                          {product.sredaApproved ? (
                            <span className="inline-block px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs sm:text-sm rounded-full font-medium">
                              ✓ {t('admin.yes')}
                            </span>
                          ) : (
                            <span className="inline-block px-2 py-0.5 bg-gray-100 text-gray-500 text-xs sm:text-sm rounded-full font-medium">
                              {t('admin.no')}
                            </span>
                          )}
                        </td>
                        <td className="px-4 sm:px-5 py-3 sm:py-4 text-center">
                          {deleteConfirmId === product.id ? (
                            <div className="flex justify-center gap-1">
                              <button onClick={() => handleDelete(product.id)}
                                className="px-3 sm:px-4 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded text-xs sm:text-sm font-semibold cursor-pointer">
                                {t('admin.confirm')}
                              </button>
                              <button onClick={() => setDeleteConfirmId(null)}
                                className="px-3 sm:px-4 py-1.5 bg-gray-300 hover:bg-gray-400 text-gray-700 rounded text-xs sm:text-sm font-medium cursor-pointer">
                                {t('admin.cancel')}
                              </button>
                            </div>
                          ) : (
                            <div className="flex justify-center gap-1">
                              <button onClick={() => startEdit(product)}
                                className="px-3 sm:px-4 py-1.5 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded text-xs sm:text-sm font-semibold cursor-pointer">
                                ✏️ {t('admin.editProduct')}
                              </button>
                              <button onClick={() => setDeleteConfirmId(product.id)}
                                className="px-3 sm:px-4 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded text-xs sm:text-sm font-semibold cursor-pointer">
                                🗑️ {t('admin.deleteProduct')}
                              </button>
                            </div>
                          )}
                        </td>
                      </>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="sm:hidden divide-y divide-gray-100">
          {productList.length === 0 ? (
            <div className="text-center py-10 text-gray-400 text-sm sm:text-base">
              {t('admin.noProducts')}
            </div>
          ) : (
            productList.map(product => (
              <div key={product.id} className="p-4 sm:p-5">
                {editingId === product.id ? (
                  /* Mobile Edit */
                  <div className="space-y-3">
                    <input type="text" value={form.brand} onChange={e => updateForm('brand', e.target.value)}
                      placeholder={t('admin.brand')} className="w-full px-3 py-2.5 rounded border border-green-300 text-base" />
                    <input type="text" value={form.model} onChange={e => updateForm('model', e.target.value)}
                      placeholder={t('admin.model')} className="w-full px-3 py-2.5 rounded border border-green-300 text-base" />
                    <input type="text" value={form.capacity} onChange={e => updateForm('capacity', e.target.value)}
                      placeholder={t('admin.capacity')} className="w-full px-3 py-2.5 rounded border border-green-300 text-base" />
                    <div className="grid grid-cols-2 gap-2">
                      <input type="number" value={form.capacityWatt} onChange={e => updateForm('capacityWatt', parseInt(e.target.value) || 0)}
                        placeholder={t('admin.capacityWatt')} className="px-3 py-2.5 rounded border border-green-300 text-base" />
                      <input type="number" value={form.priceBdt} onChange={e => updateForm('priceBdt', parseInt(e.target.value) || 0)}
                        placeholder={t('admin.price')} className="px-3 py-2.5 rounded border border-green-300 text-base" />
                    </div>
                    <label className="flex items-center gap-2 text-base">
                      <input type="checkbox" checked={form.sredaApproved} onChange={e => updateForm('sredaApproved', e.target.checked)} className="w-5 h-5 accent-green-500 cursor-pointer" />
                      <span className="text-sm">{t('admin.sredaApproved')}</span>
                    </label>
                    <div className="flex gap-2">
                      <button onClick={handleSaveEdit} className="flex-1 py-2.5 bg-emerald-500 text-white rounded-lg text-sm font-semibold cursor-pointer">{t('admin.save')}</button>
                      <button onClick={cancelEdit} className="flex-1 py-2.5 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium cursor-pointer">{t('admin.cancel')}</button>
                    </div>
                  </div>
                ) : (
                  /* Mobile Display */
                  <div>
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-gray-800 text-base">{product.brand} {product.model}</p>
                        <p className="text-sm text-gray-500">{product.capacity} • {product.capacityWatt}W</p>
                      </div>
                      <p className="font-bold text-green-700 text-base">{formatBDT(product.priceBdt, 'en')}</p>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      {product.sredaApproved ? (
                        <span className="text-xs sm:text-sm bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">✓ SREDA</span>
                      ) : (
                        <span className="text-xs sm:text-sm bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Not SREDA</span>
                      )}
                      <div className="flex gap-1">
                        {deleteConfirmId === product.id ? (
                          <>
                            <button onClick={() => handleDelete(product.id)} className="px-3 py-1.5 bg-red-500 text-white rounded text-xs font-semibold cursor-pointer">{t('admin.confirm')}</button>
                            <button onClick={() => setDeleteConfirmId(null)} className="px-3 py-1.5 bg-gray-300 text-gray-700 rounded text-xs cursor-pointer">{t('admin.cancel')}</button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => startEdit(product)} className="px-3 py-1.5 bg-blue-100 text-blue-700 rounded text-xs font-semibold cursor-pointer">✏️</button>
                            <button onClick={() => setDeleteConfirmId(product.id)} className="px-3 py-1.5 bg-red-100 text-red-700 rounded text-xs font-semibold cursor-pointer">🗑️</button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
