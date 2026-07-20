# SolarCalcGT - Agent Guide

React 19 SPA (Vite + Tailwind v4 + TypeScript). No backend, no SSR, no router.

## Commands

| Command | What it does |
|---------|-------------|
| `npm run dev` | Dev server with HMR |
| `npm run build` | Builds to `dist/index.html` (single file - `vite-plugin-singlefile` inlines all JS/CSS) |
| `npm run preview` | Preview the production build |
| `tsc --noEmit` | Type-check (no dedicated script; run manually) |

No test, lint, or format scripts exist.

## Architecture

- **Entry**: `src/main.tsx` → `src/App.tsx`
- **Views** (no router): `calculator`, `admin-login`, `admin-panel` toggled via `useState`
- **Translation**: `LanguageContext` provides `t()` hook; strings in `src/translations.ts` (EN/BN)
- **Path alias**: `@/` → `src/` (configured in both `tsconfig.json` and `vite.config.ts`)
- **`cn()` util**: `src/utils/cn.ts` - wraps `clsx` + `tailwind-merge`
- **CSS**: Tailwind v4 via `@tailwindcss/vite` plugin; custom styles in `src/index.css`

## Data Flow

- **Appliances, house types, districts, pricing**: static in `src/data.ts`
- **Products (inverter/panel/battery)**: seeded from `data.ts` defaults → `localStorage` on first load. Admin panel CRUDs products via `src/adminService.ts` → `localStorage`. `src/calculations.ts` reads live products via `loadProductsByType()`.
- **No backend or API calls**.

## Admin Panel

- **Password**: `solaradmin` (client-side only, defined in `src/adminService.ts`)
- **Entry**: click "Admin Access" in footer → `AdminLogin` → `AdminPanel`
- **Session**: `sessionStorage` flag (`solarcalcgt_admin`), lost on tab close

## Calculation Engine (`src/calculations.ts`)

Key Bangladesh-specific parameters:
- Peak sun hours: **4.5 hrs/day**
- System efficiency: **0.75**
- Electricity rate: **8.50 BDT/kWh**
- Motor surge: **×3** for `isMotor` appliances (water pump)
- Inverter safety margin: **×1.3**, rounded up to standard sizes: `[600, 1000, 1500, 2000, 3000, 5000]`
- Plans: **budget** (24V, 2h backup, -1 panel), **standard** (24V, ≥4h), **premium** (48V, ≥8h, +2 panels)

## Deployment

- **Platform**: Netlify, configured in `netlify.toml` - build command `npm run build`, publish `dist/`
- **SPA routing**: all routes `/*` redirect to `/index.html` with 200
- **Live site**: https://solarcalcgt.netlify.app

## Conventions

- Use `@/` imports (e.g. `@/types`, `@/calculations`)
- Use `cn()` for conditional class merging
- Use `t('key')` for all user-facing strings; add new keys to both `en` and `bn` in `translations.ts`
- Bilingual: `nameEn`/`nameBn`, `labelEn`/`labelBn` pattern for data
- All prices in BDT
