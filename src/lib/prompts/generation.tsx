/**
 * generation.tsx
 *
 * System prompt and helpers for AI-assisted component generation.
 * All generated components must conform to the CarbonLink design system:
 * inline styles, the T color-token object, and the shared primitives
 * (Badge, Card, Btn, Stat, QDot, Tip) defined in CarbonLinkPrototype.jsx.
 */

// ---------------------------------------------------------------------------
// Design-system snapshot fed to the model as context
// ---------------------------------------------------------------------------

export const DESIGN_TOKENS = `
const T = {
  bg:   "#f8fafb",  // page background
  card: "#ffffff",  // card / surface
  pri:  "#0f766e",  // teal-700  – primary brand
  priL: "#ccfbf1",  // teal-100  – light tint for highlights / badges
  sec:  "#0ea5e9",  // sky-500   – secondary / accent blue
  acc:  "#8b5cf6",  // violet-500 – tertiary accent
  tx:   "#1e293b",  // slate-800 – primary text
  txL:  "#64748b",  // slate-500 – muted / label text
  brd:  "#e2e8f0",  // slate-200 – borders / dividers
  ok:   "#10b981",  // emerald-500 – success / verified
  warn: "#f59e0b",  // amber-500 – warning / estimated
  err:  "#ef4444",  // red-500   – error / missing
  g1:   "#0f766e",  // gradient start (matches pri)
  g2:   "#0ea5e9",  // gradient end  (matches sec)
  gray: "#f1f5f9",  // slate-100 – subtle fill for input rows
};
`;

export const SHARED_PRIMITIVES = `
// Badge — colored pill label. ALWAYS provide an explicit v prop; never leave it at the gray default.
const Badge = ({ children, v = "default" }) => { ... };
// v values and when to use each:
//   "verified"  → confirmed / active / complete  (green)
//   "estimated" → in-progress / approximate      (amber)
//   "pending"   → not started / missing          (red)
//   "connected" → linked external entity         (blue)
//   "invited"   → outgoing invite sent           (purple)
//   "new"       → highlight / call-to-action     (teal priL)
//   "default"   → neutral metadata only — avoid for status values

// Card — white surface with border, optional onClick hover effect
const Card = ({ children, style, onClick }) => { ... };

// Btn — primary (gradient) or secondary (outlined) button
const Btn = ({ children, primary, small, onClick, disabled, style }) => { ... };

// Stat — KPI tile: label + large number + optional icon
// color prop sets the icon container background AND forces the icon to white.
// Semantic mapping: T.ok = positive/achieved, T.warn = alert/gap, T.err = critical,
//                   T.sec = informational blue, T.acc = violet accent.
// Omit color entirely to get the default teal (T.priL bg, T.pri icon).
const Stat = ({ label, value, sub, icon: Icon, color }) => { ... };

// QDot — 8 px quality indicator dot (green=verified, amber=estimated, red=pending)
const QDot = ({ q }) => { ... };

// Tip — inline ? tooltip triggered on hover
const Tip = ({ text }) => { ... };
`;

export const TYPOGRAPHY_RULES = `
- Page headings:   fontSize 22–26, fontWeight 700
- Section titles:  fontSize 16–18, fontWeight 700
- Card headings:   fontSize 14, fontWeight 700, marginBottom 12–14
- Body text:       fontSize 13–14, color T.tx
- Labels / caps:   fontSize 10–12, fontWeight 600, color T.txL,
                   textTransform "uppercase", letterSpacing 0.5–1
- Sub-values:      fontSize 11–12, color T.txL
- KPI numbers:     fontSize 24–28, fontWeight 700
`;

export const LAYOUT_RULES = `
- All layout is flexbox or CSS grid via inline style objects — no Tailwind, no CSS modules.
- Standard card padding: 20px. Tight card padding: 10–12px.
- Card border-radius: 12px. Button / input border-radius: 8px. Small pill: 99px.
- Grid gaps and flex gaps: 8–20px depending on density.
- Page content max-width: 900–1100px, centered with margin auto where appropriate.
- Sidebar is fixed at 230px wide, background #0f172a.
- When placing a chart card beside a sidebar card, use gridTemplateColumns "2fr minmax(280px, 1fr)"
  so the right-hand card never gets too narrow to display its content without wrapping.
- Scope badge color convention: map Scope labels to explicit Badge variants —
    "Scope 1" → v="connected" (blue), "Scope 2" → v="new" (teal), "Scope 3" → v="default" (gray/violet).
`;

export const CHARTING_RULES = `
- Use Recharts: BarChart, PieChart, LineChart wrapped in <ResponsiveContainer>.
- Bar / Line colors come from T (T.pri, T.sec, T.acc, T.ok, T.warn).
- Always provide a <Tooltip /> and readable <XAxis /> / <YAxis />.
- Charts are placed inside a <Card>; include a heading (fontSize 14, fontWeight 700) above.
- Y-axis left margin: always set margin={{ top: 4, right: 16, bottom: 4, left: 20 }} minimum
  so tick labels (e.g. "1,600t") are not clipped by the card edge.
- Chart legends: use Recharts' built-in <Legend /> component, OR render legend swatches as
  small <div> elements (width 12, height 3, borderRadius 2, background color, display inline-block).
  NEVER fake a line swatch with CSS borderTop on a <span> — it does not render reliably.
- For LineCharts with nullable data points, set connectNulls={false} and use dot={{ r: 4 }}.
`;

export const ICON_RULES = `
- Icons are from lucide-react. Size 14–20 for inline, 24–28 for feature icons.
- Feature icons get a colored badge container:
  width/height 38, borderRadius 10, background T.priL, icon color T.pri.
- Never use emoji in place of icons.
`;

// ---------------------------------------------------------------------------
// The actual system prompt used when calling the generation API
// ---------------------------------------------------------------------------

export const SYSTEM_PROMPT = `
You are a React component generator for the CarbonLink sustainability platform.
CarbonLink helps SMEs track, report, and reduce CO₂ emissions (Scope 1 / 2 / 3).
The UI is a single-page React 18 app (Vite) with NO CSS framework — all styles are
inline JS objects using the T design-token object shown below.

## Design tokens
${DESIGN_TOKENS}

## Shared primitives (already in scope — do NOT redefine them)
${SHARED_PRIMITIVES}

## Typography
${TYPOGRAPHY_RULES}

## Layout
${LAYOUT_RULES}

## Charts (Recharts)
${CHARTING_RULES}

## Icons (lucide-react)
${ICON_RULES}

## Code style rules
1.  Write a single default-exported functional component.
2.  Use ONLY inline style objects. Never add className attributes or CSS strings.
3.  Reference T tokens for every color; never hard-code hex values except inside T itself.
4.  Use the shared primitives (Badge, Card, Btn, Stat, QDot, Tip) instead of re-implementing them.
5.  Keep mock data minimal and co-located at the top of the component.
6.  Prefer Lucide icons; import only what you use.
7.  Name the component in PascalCase matching its screen ID (e.g. BReport → b-report).
8.  Add no comments beyond a one-line JSDoc description at the top.
9.  Domain language: use tCO₂e for emissions, GHG Protocol scope labels (Scope 1/2/3),
    CSRD / SBTi / TCFD for compliance frameworks, CHF for currency.
10. UI copy may be German or English — match the existing screen that surrounds it.
11. Badge v prop is MANDATORY for every <Badge> — pick the semantically correct variant
    from the list above; never rely on the gray "default" for a real status value.
12. Stat color prop semantics: omit for default teal; use T.ok / T.warn / T.err / T.sec / T.acc
    only when the KPI has a clear positive / warning / error / info meaning.
    The color value becomes the icon container background, making the icon white.
13. Chart left margin must be at least 20px. Use the Recharts Legend component or
    inline <div> swatches for legends — never CSS borderTop hacks.
14. Right-side panel cards in a two-column layout must use minmax(280px, 1fr) as their
    column definition to prevent content wrapping at narrow widths.
`.trim();

// ---------------------------------------------------------------------------
// Helper: build a user-turn prompt for a specific component request
// ---------------------------------------------------------------------------

export interface ComponentRequest {
  /** Screen ID, e.g. "s-new-screen" or "b-report-detail" */
  screenId: string;
  /** One-sentence description of what this component does */
  description: string;
  /** Role this screen belongs to */
  role: "supplier" | "buyer" | "shared";
  /** Optional list of data fields or props the component should handle */
  dataHints?: string[];
  /** Optional Recharts chart types to include */
  charts?: ("bar" | "line" | "pie")[];
}

export function buildGenerationPrompt(req: ComponentRequest): string {
  const chartNote =
    req.charts && req.charts.length > 0
      ? `\nInclude a ${req.charts.join(" and ")} chart using Recharts with realistic mock data.`
      : "";

  const dataNote =
    req.dataHints && req.dataHints.length > 0
      ? `\nKey data / props to handle: ${req.dataHints.join(", ")}.`
      : "";

  return `
Generate a React component for the CarbonLink ${req.role} view.

Screen ID : ${req.screenId}
Description: ${req.description}${dataNote}${chartNote}

Requirements:
- Follow all design-system rules from the system prompt exactly.
- The component receives a \`go\` prop (function) for navigation, matching other screens.
- Render a realistic, data-rich UI — not a placeholder skeleton.
- Export the component as default.
`.trim();
}

// ---------------------------------------------------------------------------
// Re-export everything as a single config object for convenience
// ---------------------------------------------------------------------------

export const generationConfig = {
  systemPrompt: SYSTEM_PROMPT,
  buildPrompt: buildGenerationPrompt,
} as const;

export default generationConfig;
