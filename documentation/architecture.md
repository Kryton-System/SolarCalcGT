# Architecture & Technical Stack

SolarCalcGT is built as a modern, client-side Single Page Application (SPA). It uses a functional, component-based architecture focused on performance and seamless user experience.

## Technology Stack
- **Framework**: React 19
- **Build Tool**: Vite (configured with `vite-plugin-singlefile` for easy distribution if needed)
- **Styling**: Tailwind CSS v4 (configured via `@tailwindcss/vite`)
- **Language**: TypeScript (for strong typing across calculations, state, and components)
- **PDF Generation**: `jspdf` for exporting solar estimates and quotations.
- **Hosting/Deployment**: Netlify (via `netlify.toml` configuration)

## Project Structure
```
src/
├── App.tsx                 # Main application orchestration and state
├── LanguageContext.tsx     # React Context for bilingual translation (EN/BN)
├── adminService.ts         # Authentication and admin logic
├── calculations.ts         # Core solar sizing and math logic
├── data.ts                 # Product database, appliance lists, pricing models
├── index.css               # Global CSS, Tailwind entry point
├── main.tsx                # React application entry point
├── pdfReport.ts            # Logic for generating PDF documents
├── translations.ts         # Dictionary mapping for EN and BN strings
├── types.ts                # TypeScript interfaces and types
├── components/             # React UI components
│   ├── AdminLogin.tsx      # Admin authentication view
│   ├── AdminPanel.tsx      # Admin dashboard for config
│   ├── ApplianceForm.tsx   # Step 1 & 2 user input forms
│   ├── Header.tsx          # Top navigation and language toggle
│   └── ResultsDashboard.tsx# View for displaying 3 plans and ROI
└── utils/                  # Helper utilities
```

## State Management
- **Local State**: Managed using standard React Hooks (`useState`, `useEffect`, `useCallback`) within `App.tsx` to handle the transition between the `calculator`, `admin-login`, and `admin-panel` views.
- **Form State**: Lifted up to `App.tsx` upon submission in `ApplianceForm.tsx` to be passed down to `ResultsDashboard.tsx` and the calculation engine.
- **Global Context**: Language preference is wrapped in `LanguageProvider` and consumed via the `useLanguage` hook deeply within components to translate UI strings.

## Data Model
The app relies heavily on `src/data.ts` which acts as a static client-side database:
- `appliances`: A list of common household items (Fans, TVs, Pumps), their rated wattage, and whether they are motor-based (for surge calculation).
- `products`: A catalog of solar panels, inverters, and batteries with their capacities, brands, and SREDA approval statuses.
- `pricingData`: Hardcoded pricing parameters for standard electricity rates and installation costs across tiers.

## PDF Export Architecture
`pdfReport.ts` leverages `jspdf` to construct a formal quotation document. It receives the calculated `SystemPlan` and user details, and programmatically draws the layout, headers, tables, and footers directly on a canvas, which is then serialized to a downloadable `.pdf` file.
