# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install        # Install dependencies
npm run dev        # Start dev server (Vite, with HMR)
npm run build      # Production build
npm run preview    # Preview production build
npm test           # Run tests (Vitest + Testing Library, jsdom)
```

No lint script is configured.

## Architecture

Single-page React 18 app (Vite bundler) with no backend — all data is mocked. The UI lives in **`src/CarbonLinkPrototype.jsx`** (monolithic screen components); all demo data and GHG calculations live in **`src/data.js`** (single source of truth).

### Data model (`src/data.js`)

Every number shown in the UI derives from `BASE` (activity data) × `EF` (emission factors) via `calc`/`AGG`, or from `S3CATS`/`SUPPLIERS`/`ALLOC`. Never hardcode emission values in screen components — extend `data.js` instead, so all screens stay consistent (wizard defaults = inventory = dashboards). GWP reference: IPCC AR5, GWP100 (GHG Protocol / ESRS E1 requirement). SBTi target math: S1+S2 −42%, S3 −25% by 2030 vs. base year 2024.

### Role-based navigation

The app has two roles toggled in the sidebar — **Supplier** and **Buyer** — each with its own set of screens. The active screen is tracked via `useState` in the root component and matched against screen IDs like `s-wizard`, `b-dashboard`, etc.

### Key data structures (top of `CarbonLinkPrototype.jsx`)

| Constant | Purpose |
|----------|---------|
| `T` | Color/theme tokens used throughout inline styles |
| `CO` | Mock company object (Müller Metallbau GmbH) |
| `SUPPLIERS` | Array of 8 mock suppliers with spend, quality, coverage |
| `EF` | Emission factors database (gas, diesel, electricity, flights, etc.) with sources |
| `INDUSTRIES` | Per-industry wizard step configs and emission factor categories |
| `S3BARS`, `YOY`, `PIE` | Chart data for scope 3 breakdown, year-over-year trends, scope split |

### Supplier screens (`s-*`)

- **`SOnboard`** — Welcome/onboarding entry point
- **`SWizard`** — 12-step guided emission entry wizard; steps vary by industry type (`INDUSTRIES` config drives which steps appear)
- **`SUpload`** — CSV/Excel import with mock AI column mapping
- **`SProfile`** — Carbon profile with pie chart (Recharts)
- **`SDash`** — Scope 1/2/3 dashboard with YoY trend
- **`SInsights`** — CSRD/SBTi compliance progress, data gaps, quick wins
- **`SInventory`** — Drill-down emission source inventory with year selector and edit mode

### Buyer screens (`b-*`)

- **`BCoverage`** — Scope 3 supplier coverage analysis
- **`BAllocation`** — Spend-based allocation tools
- Buyer dashboard, AI import, supplier comparison, report generation

### Shared UI primitives

Small reusable components defined in the same file: `Badge`, `Card`, `Btn`, `Stat`, `QDot`, `Tip`, `Sidebar`.

### Styling

All styles are inline CSS objects. No CSS framework or external stylesheet beyond `src/index.css` (minimal resets). The `T` constant is the source of truth for colors.

### Charts

Recharts (`BarChart`, `PieChart`, `LineChart`) for all data visualization. Lucide React for icons.
