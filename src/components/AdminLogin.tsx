/**
 * SolarCalcGT - Admin Login Component
 * Simple password gate for accessing the admin panel
 * Password: "solaradmin" (stored client-side only)
 */

import { useState } from 'react';
import { useLanguage } from '../LanguageContext';
import { adminLogin } from '../adminService';

interface AdminLoginProps {
  onLoginSuccess: () => void;
  onCancel: () => void;
}

export default function AdminLogin({ onLoginSuccess, onCancel }: AdminLoginProps) {
  const { t } = useLanguage();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminLogin(password)) {
      setError('');
      onLoginSuccess();
    } else {
      setError(t('admin.wrongPassword'));
    }
  };

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8 sm:p-10 w-full max-w-md">
        <div className="text-center mb-6 sm:mb-8">
          <span className="text-5xl sm:text-6xl block mb-3">🔐</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">{t('admin.login')}</h2>
          <p className="text-sm sm:text-base text-gray-500 mt-1">SolarCalcGT {t('admin.access')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
          <div>
            <label className="block text-sm sm:text-base font-semibold text-gray-700 mb-1">
              {t('admin.password')}
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder={t('admin.enterPassword')}
              className="w-full px-4 py-3 sm:py-4 rounded-lg border border-gray-300 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent"
              autoFocus
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-2 text-red-600 text-sm sm:text-base text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-green-500 to-green-500 hover:from-green-600 hover:to-green-600 text-white font-bold py-3 sm:py-4 rounded-lg shadow-md hover:shadow-lg transition-all cursor-pointer"
          >
            {t('admin.loginBtn')}
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="w-full bg-gray-50 text-gray-500 py-2.5 sm:py-3 rounded-lg text-sm sm:text-base hover:bg-gray-100 transition-colors cursor-pointer"
          >
            {t('app.back')}
          </button>
        </form>

        <p className="text-xs sm:text-sm text-gray-400 text-center mt-4 sm:mt-5">
          Default password: solaradmin
        </p>
      </div>
    </div>
  );
}
