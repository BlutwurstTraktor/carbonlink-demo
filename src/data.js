// Zentrales Demo-Datenmodell — Single Source of Truth.
// Alle Screens leiten ihre Zahlen aus BASE (Aktivitätsdaten) × EF ab.
// GWP-Referenz: IPCC AR5, GWP100 (Vorgabe GHG Protocol / ESRS E1).
// EF-Werte illustrativ; Anbindung DEFRA/ecoinvent/EXIOBASE ist Backlog.

export const CO = {
  name: "Müller Metallbau GmbH",
  city: "Winterthur",
  country: "CH",
  nace: "25.11",
  employees: 85,
  revenue: "CHF 12M",
};

export const EF = {
  erdgas: { value: 0.00198, unit: "tCO₂e/m³", source: "DEFRA 2024" },
  diesel: { value: 0.00264, unit: "tCO₂e/L", source: "DEFRA 2024" },
  benzin: { value: 0.00231, unit: "tCO₂e/L", source: "DEFRA 2024" },
  heizoel: { value: 0.00268, unit: "tCO₂e/L", source: "DEFRA 2024" },
  strom_loc: { value: 0.00012, unit: "tCO₂e/kWh", source: "IEA 2024 CH Verbrauchermix" },
  fernwaerme: { value: 0.00017, unit: "tCO₂e/kWh", source: "Stadtwerk" },
  r410a: { value: 1.924, unit: "tCO₂e/kg", source: "IPCC AR5 GWP100: 1924" },
  r134a: { value: 1.3, unit: "tCO₂e/kg", source: "IPCC AR5 GWP100: 1300" },
  flug_kurz: { value: 0.00026, unit: "tCO₂e/pkm", source: "DEFRA 2024 Short-haul" },
  flug_lang: { value: 0.00019, unit: "tCO₂e/pkm", source: "DEFRA 2024 Long-haul" },
  hotel: { value: 0.0401, unit: "tCO₂e/Nacht", source: "DEFRA 2024" },
  recyc_metal: { value: 0.02, unit: "tCO₂e/t", source: "DEFRA 2024" },
  kvaMuell: { value: 0.428, unit: "tCO₂e/t", source: "DEFRA 2024" },
  recyc_karton: { value: 0.021, unit: "tCO₂e/t", source: "DEFRA 2024" },
  pendler_mix: { value: 0.000074, unit: "tCO₂e/pkm", source: "BAFU Modal-Mix CH" },
};

// Aktivitätsdaten des Demo-Unternehmens (Berichtsjahr 2024).
// Wizard-Defaults und Inventar speisen sich aus denselben Einträgen.
export const BASE = {
  combustion: [
    { id: 1, label: "Gasheizung Werkshalle", fuel: "erdgas", amount: 38500, q: "verified" },
    { id: 2, label: "Diesel-Notstrom", fuel: "diesel", amount: 1200, q: "verified" },
    { id: 3, label: "Heizöl Reserve", fuel: "heizoel", amount: 6900, q: "estimated" },
  ],
  energy: [
    { id: 1, label: "Strom Hauptwerk", type: "strom", amount: 485000, marketEF: 0, provider: "EKZ Naturstrom", q: "verified" },
    { id: 2, label: "Strom Büro", type: "strom", amount: 42000, marketEF: 0.00005, provider: "EKZ Standard", q: "verified" },
    { id: 3, label: "Fernwärme Büro", type: "fernwaerme", amount: 95000, marketEF: 0, provider: "", q: "verified" },
  ],
  fleet: [
    { id: 1, label: "Mercedes Sprinter", fuel: "diesel", km: 32000, cons: 11.5, q: "verified" },
    { id: 2, label: "VW Transporter", fuel: "diesel", km: 28000, cons: 9.8, q: "verified" },
    { id: 3, label: "BMW 320d", fuel: "diesel", km: 22000, cons: 6.2, q: "verified" },
    { id: 4, label: "Diverse PKW (Pauschale)", fuel: "diesel", km: 195000, cons: 10.0, q: "estimated" },
  ],
  refrig: [
    { id: 1, label: "Klimaanlage Büro", type: "r410a", amount: 3.5, q: "verified" },
    { id: 2, label: "Kühlschränke", type: "r134a", amount: 3.3, q: "estimated" },
  ],
  travel: [
    { id: 1, label: "Flüge Europa (12 Retouren)", type: "flug_kurz", amount: 12, dist: 2400, q: "estimated" },
    { id: 2, label: "Flüge Interkont. (2 Retouren)", type: "flug_lang", amount: 2, dist: 18400, q: "estimated" },
    { id: 3, label: "Hotels", type: "hotel", amount: 45, dist: 0, q: "estimated" },
  ],
  waste: [
    { id: 1, label: "Metallschrott", type: "recyc_metal", amount: 120, q: "verified" },
    { id: 2, label: "Restmüll KVA", type: "kvaMuell", amount: 18, q: "verified" },
    { id: 3, label: "Kartonage", type: "recyc_karton", amount: 8, q: "verified" },
  ],
  commuting: { employees: 85, kmOneWay: 18, workdays: 230 },
};

// Rechenkern: Emissionen = Aktivitätsdaten × Emissionsfaktor.
export const calc = {
  combustion: (items) => items.reduce((s, i) => s + i.amount * (EF[i.fuel]?.value || 0), 0),
  energyLoc: (items) => items.reduce((s, i) => s + i.amount * (i.type === "strom" ? EF.strom_loc.value : EF.fernwaerme.value), 0),
  energyMkt: (items) => items.reduce((s, i) => s + i.amount * (i.type === "strom" ? i.marketEF || 0 : EF.fernwaerme.value), 0),
  fleet: (items) => items.reduce((s, i) => s + ((i.km * i.cons) / 100) * (EF[i.fuel]?.value || 0), 0),
  refrig: (items) => items.reduce((s, i) => s + i.amount * (EF[i.type]?.value || 0), 0),
  travel: (items) => items.reduce((s, i) => s + (i.type === "hotel" ? i.amount * EF.hotel.value : i.amount * i.dist * (EF[i.type]?.value || 0)), 0),
  waste: (items) => items.reduce((s, i) => s + i.amount * (EF[i.type]?.value || 0), 0),
  commuting: (c) => c.employees * c.kmOneWay * 2 * c.workdays * EF.pendler_mix.value,
  // Cat 3 (Fuel & Energy Related, nicht in S1/S2): WTT der Scope-1-Brennstoffe
  // (Ø ~20% der Verbrennungsemissionen, DEFRA WTT) plus Strom-Vorkette inkl.
  // Netzverluste (~15 g/kWh). Automatisch abgeleitet, keine separate Erhebung.
  cat3: (comb, fleet, stromKWh) => 0.2 * (comb + fleet) + stromKWh * 0.000015,
};

export const R = (n) => Math.round(n);

// Aggregierte Ist-Werte 2024 — kanonisch für alle Screens.
export const AGG = (() => {
  const comb = calc.combustion(BASE.combustion);
  const fleet = calc.fleet(BASE.fleet);
  const refrig = calc.refrig(BASE.refrig);
  const s2L = calc.energyLoc(BASE.energy);
  const s2M = calc.energyMkt(BASE.energy);
  const stromKWh = BASE.energy.filter((e) => e.type === "strom").reduce((s, e) => s + e.amount, 0);
  return {
    comb,
    fleet,
    refrig,
    s1: comb + fleet + refrig,
    s2L,
    s2M,
    stromKWh,
    cat3: calc.cat3(comb, fleet, stromKWh),
    cat5: calc.waste(BASE.waste),
    cat6: calc.travel(BASE.travel),
    cat7: calc.commuting(BASE.commuting),
  };
})();

export const INDUSTRIES = {
  manufacturing: { label: "Industrie / Produktion", steps: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], s3Material: [1, 2, 3, 4, 5, 6, 7, 9], desc: "Vollständig: Stationäre Verbrennung, Prozesse, Flotte, volle Lieferkette" },
  services: { label: "Dienstleistung / Büro", steps: [0, 1, 3, 4, 8, 9, 10, 11], s3Material: [1, 3, 5, 6, 7], desc: "Fokus: Strom/Heizung, Pendler, Reisen" },
  logistics: { label: "Transport / Logistik", steps: [0, 1, 2, 3, 4, 7, 8, 10, 11], s3Material: [1, 3, 4, 5, 9], desc: "Flotte als Hauptquelle, tkm-basiert" },
  retail: { label: "Handel / Retail", steps: [0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11], s3Material: [1, 2, 4, 5, 9, 11, 12], desc: "Einkauf dominant, Kühlung relevant" },
  agriculture: { label: "Landwirtschaft", steps: [0, 1, 2, 3, 4, 6, 7, 10, 11], s3Material: [1, 3, 4, 5], desc: "CH₄, N₂O, Landnutzung" },
};

// Buyer-Sicht: Lieferanten. co2e = allozierter Anteil (siehe ALLOC) bzw.
// EEIO-Schätzung; Cat 5/6 werden aktivitätsbasiert gerechnet, nicht alloziert.
export const SUPPLIERS = [
  { name: "Stahl Müller AG", nace: "24.10", spend: "CHF 2.1M", spendNum: 2100000, co2e: 312, q: "verified", status: "connected", cov: 95, supplierTotal: 2670, supplierRev: 18000000 },
  { name: "Thyssenkrupp Schweiz", nace: "24.20", spend: "CHF 1.4M", spendNum: 1400000, co2e: 210, q: "verified", status: "connected", cov: 88, supplierTotal: 6300, supplierRev: 42000000 },
  { name: "Logistik Weber GmbH", nace: "49.41", spend: "CHF 680K", spendNum: 680000, co2e: 89, q: "verified", status: "connected", cov: 62, supplierTotal: 631, supplierRev: 4800000 },
  { name: "Elektro Huber AG", nace: "27.12", spend: "CHF 510K", spendNum: 510000, co2e: 76, q: "estimated", status: "connected", cov: 55, supplierTotal: 1120, supplierRev: 7500000 },
  { name: "Büro Meier AG", nace: "68.20", spend: "CHF 320K", spendNum: 320000, co2e: 18, q: "pending", status: "invited", cov: 0 },
  { name: "Reisebüro Schmid", nace: "79.11", spend: "CHF 95K", spendNum: 95000, co2e: 16, q: "estimated", status: "connected", cov: 71, supplierTotal: 350, supplierRev: 2800000 },
  { name: "Entsorgung Zürich AG", nace: "38.11", spend: "CHF 180K", spendNum: 180000, co2e: 10, q: "verified", status: "connected", cov: 91, supplierTotal: 2530, supplierRev: 12000000 },
  { name: "IT Solutions Basel", nace: "62.01", spend: "CHF 240K", spendNum: 240000, co2e: 14, q: "pending", status: "invited", cov: 0 },
];

// Scope-3-Kategorien mit Qualitäts-Split (v=verified, e=estimated, p=pending).
// Werte gerundet; Quellen der berechneten Kategorien: AGG.
export const S3CATS = [
  { cat: "Cat 1", name: "Purchased Goods", de: "Cat 1: Eingekaufte Güter", value: 682, split: { v: 522, e: 160, p: 0 }, sups: [{ n: "Stahl Müller AG", co2e: 312, q: "verified" }, { n: "Thyssenkrupp Schweiz", co2e: 210, q: "verified" }, { n: "Elektro Huber AG", co2e: 76, q: "estimated" }, { n: "Diverse (EEIO)", co2e: 84, q: "estimated" }] },
  { cat: "Cat 2", name: "Capital Goods", de: "Cat 2: Investitionsgüter", value: 145, split: { v: 0, e: 145, p: 0 }, sups: [{ n: "Diverse Investitionen (EEIO)", co2e: 145, q: "estimated" }] },
  { cat: "Cat 3", name: "Fuel & Energy", de: "Cat 3: Energie-Vorketten", value: R(AGG.cat3), split: { v: 0, e: R(AGG.cat3), p: 0 }, sups: [{ n: "Auto-abgeleitet: WTT Brennstoffe + Strom-Vorkette", co2e: R(AGG.cat3), q: "estimated" }] },
  { cat: "Cat 4", name: "Transport (Up)", de: "Cat 4: Transport Upstream", value: 156, split: { v: 89, e: 67, p: 0 }, sups: [{ n: "Logistik Weber GmbH", co2e: 89, q: "verified" }, { n: "Übrige Spediteure (EEIO)", co2e: 67, q: "estimated" }] },
  { cat: "Cat 5", name: "Waste", de: "Cat 5: Abfall", value: R(AGG.cat5), split: { v: R(AGG.cat5), e: 0, p: 0 }, sups: [{ n: "Entsorgung Zürich AG (Abfallmengen × EF)", co2e: R(AGG.cat5), q: "verified" }] },
  { cat: "Cat 6", name: "Business Travel", de: "Cat 6: Geschäftsreisen", value: R(AGG.cat6), split: { v: 0, e: R(AGG.cat6), p: 0 }, sups: [{ n: "Eigene Reisedaten (pkm × EF)", co2e: R(AGG.cat6), q: "estimated" }] },
  { cat: "Cat 7", name: "Commuting", de: "Cat 7: Pendlerverkehr", value: R(AGG.cat7), split: { v: 0, e: R(AGG.cat7), p: 0 }, sups: [{ n: "Statistisches Modell (BAFU Modal-Mix)", co2e: R(AGG.cat7), q: "estimated" }] },
  { cat: "Cat 8", name: "Leased Assets", de: "Cat 8: Angemietete Assets", value: 28, split: { v: 0, e: 0, p: 28 }, sups: [{ n: "Vermieter Lagerhalle West", co2e: 28, q: "pending" }] },
  { cat: "Cat 9", name: "Transport (Down)", de: "Cat 9: Transport Downstream", value: 39, split: { v: 0, e: 39, p: 0 }, sups: [{ n: "Speditionen Kundenseite (EEIO)", co2e: 39, q: "estimated" }] },
];

export const S3TOTAL = S3CATS.reduce((s, c) => s + c.value, 0);

export const S3BARS = [...S3CATS]
  .sort((a, b) => b.value - a.value)
  .map((c) => ({ cat: c.cat, name: c.name, value: c.value, q: c.split.p >= Math.max(c.split.v, c.split.e) ? "pending" : c.split.v >= c.split.e ? "verified" : "estimated" }));

// Qualitätsverteilung über alle Scope-3-Kategorien (für Coverage-Karten).
export const S3QUALITY = (() => {
  const v = S3CATS.reduce((s, c) => s + c.split.v, 0);
  const e = S3CATS.reduce((s, c) => s + c.split.e, 0);
  const p = S3CATS.reduce((s, c) => s + c.split.p, 0);
  const t = v + e + p;
  return { v, e, p, pctV: R((v / t) * 100), pctE: R((e / t) * 100), pctP: R((p / t) * 100) };
})();

export const PIE = [
  { name: "Scope 1", value: R(AGG.s1), color: "#0ea5e9" },
  { name: "Scope 2", value: R(AGG.s2L), color: "#8b5cf6" },
  { name: "Scope 3", value: S3TOTAL, color: "#10b981" },
];

export const TOTAL = R(AGG.s1) + R(AGG.s2L) + S3TOTAL;

export const YOY = [
  { year: "2022", s1: 205, s2: 92, s3: 1290 },
  { year: "2023", s1: 192, s2: 85, s3: 1225 },
  { year: "2024", s1: R(AGG.s1), s2: R(AGG.s2L), s3: S3TOTAL },
];

// YoY-Veränderung des Totals (Location-based), z.B. "-4.8".
export const YOY_DELTA = (() => {
  const prev = YOY[1].s1 + YOY[1].s2 + YOY[1].s3;
  return (((TOTAL - prev) / prev) * 100).toFixed(1);
})();

// Buyer-Allokation (GHG Protocol Scope 3, supplier-specific method):
// Anteil = Spend/Umsatz (Revenue) oder physische Menge/Gesamtmenge (Physical).
// Limitation: alloziert wird Supplier-S1+S2 ohne dessen Vorkette → konservativ
// untererfasst, bis PCF-Daten vorliegen.
export const ALLOC = [
  { name: "Stahl Müller AG", nace: "24.10", cat: "Cat 1", method: "Revenue", spend: 2100000, sTotal: 2670, sRev: 18000000 },
  { name: "Thyssenkrupp Schweiz", nace: "24.20", cat: "Cat 1", method: "Revenue", spend: 1400000, sTotal: 6300, sRev: 42000000 },
  { name: "Logistik Weber GmbH", nace: "49.41", cat: "Cat 4", method: "Physical", spend: 680000, sTotal: 631, sRev: 4800000, phys: 1200000, physTotal: 8500000, physUnit: "tkm" },
  { name: "Entsorgung Zürich AG", nace: "38.11", cat: "Cat 5", method: "Physical", spend: 180000, sTotal: 2530, sRev: 12000000, phys: 146, physTotal: 36000, physUnit: "t Abfall" },
].map((r) => {
  const share = r.method === "Physical" ? r.phys / r.physTotal : r.spend / r.sRev;
  return { ...r, share, result: Math.round(r.sTotal * share) };
});

// SBTi 1.5°C: S1+S2 −42% bis 2030, Scope 3 −25% bis 2030 (Basisjahr 2024).
export const TARGET_2030 = R((AGG.s1 + AGG.s2L) * 0.58 + S3TOTAL * 0.75);

export const TARGETS_DATA = (() => {
  const gap = TOTAL - TARGET_2030;
  // Nach 2030: linearer Pfad Richtung Netto-Null 2050 (Residual ~10%).
  const residual2050 = R(TOTAL * 0.1);
  const post2030 = (TARGET_2030 - residual2050) / 20;
  return [
    { year: "2024", actual: TOTAL, target: TOTAL },
    { year: "2025", actual: null, target: R(TOTAL - gap / 6) },
    { year: "2026", actual: null, target: R(TOTAL - (2 * gap) / 6) },
    { year: "2027", actual: null, target: R(TOTAL - (3 * gap) / 6) },
    { year: "2030", actual: null, target: TARGET_2030 },
    { year: "2035", actual: null, target: R(TARGET_2030 - 5 * post2030) },
  ];
})();

// Reduktionsmassnahmen. Wirkung jeweils gegen die Location-based Baseline;
// bereits umgesetzte Massnahmen stecken im Ist und zählen nicht zur Pipeline.
export const INITIATIVES = [
  { name: "PV-Anlage Dach (300 kWp)", scope: "Scope 2", saving: 30, cost: "CHF 180K", status: "geplant", year: 2025 },
  { name: "Fuhrpark-Elektrifizierung (Etappe 1)", scope: "Scope 1", saving: 45, cost: "CHF 420K", status: "in Umsetzung", year: 2025 },
  { name: "Wärmepumpe Werkshalle (ersetzt Gas)", scope: "Scope 1", saving: 60, cost: "CHF 250K", status: "geplant", year: 2026 },
  { name: "Lieferanten-Engagement: EAF-Stahl", scope: "Scope 3", saving: 120, cost: "intern", status: "geplant", year: 2026 },
];

// Geführte Tour (Erklär-Pfad beim ersten Öffnen). target = data-tour-Attribut
// im UI, null = zentriertes Popup. wizardStep steuert den Wizard-Schritt.
// Bei Content-Updates die Versions-Nummer im Key hochzählen, dann erscheint
// die Tour wie nach einem App-Update erneut.
export const TOUR_SEEN_KEY = "carbonlink_tour_seen_v1";

export const TOUR = [
  { role: "supplier", screen: "s-dashboard", target: null, title: "Willkommen bei CarbonLink", body: "CarbonLink verbindet die CO₂-Bilanzen von Unternehmen entlang der Lieferkette. Die Demo zeigt Müller Metallbau (85 MA, Winterthur): Das Unternehmen erstellt seine eigene Bilanz als Supplier und bezieht Lieferantendaten als Buyer. Alle Zahlen sind illustrative Demo-Daten, methodisch nach GHG Protocol." },
  { role: "supplier", screen: "s-dashboard", target: "role-toggle", title: "Zwei Rollen, eine Plattform", body: "Hier wechseln Sie die Perspektive: Als Supplier erfassen Sie die eigene Bilanz (Scope 1+2+3) und teilen sie mit Kunden. Als Buyer sehen Sie die Scope-3-Emissionen Ihrer Lieferanten — dieselben Daten, ohne doppelte Erfassung per Fragebogen." },
  { role: "supplier", screen: "s-dashboard", target: "dash-stats", title: "Die drei Scopes", body: "Scope 1: direkte Emissionen (Heizung, Flotte, Kältemittel). Scope 2: eingekaufte Energie — immer mit zwei Werten: location-based (Netzmix) und market-based (Stromprodukt). Scope 3: die Wertschöpfungskette, hier über 80% des Totals — typisch für KMU." },
  { role: "supplier", screen: "s-wizard", wizardStep: 2, target: "wizard-totals", title: "Erfassung im Wizard", body: "Jeder Schritt erfasst Aktivitätsdaten (m³, Liter, km, kWh) und rechnet live mit hinterlegten Emissionsfaktoren: Emission = Menge × EF. Die Schritte passen sich der Branche an; die Live-Totals zeigen jederzeit den Stand." },
  { role: "supplier", screen: "s-wizard", wizardStep: 11, target: "wizard-review", title: "Review & Veröffentlichen", body: "Der Review zeigt das vollständige Bild inkl. Scope 3, mit beiden Scope-2-Werten. 'Veröffentlichen' stellt das Profil verbundenen Kunden zur Verfügung — die dafür keine Fragebögen mehr schicken müssen." },
  { role: "supplier", screen: "s-inventory", target: "inventory-table", title: "Inventar & Datenqualität", body: "Jede Zahl ist bis zur Einzelquelle nachvollziehbar — Klick auf eine Kategorie öffnet den Drill-down. Die Ampel zeigt die Datenqualität (verifiziert, geschätzt, ausstehend). 2023 ist final und gesperrt, 2024 als Draft editierbar: Audit-Trail-Logik." },
  { role: "supplier", screen: "s-insights", target: "insights-cards", title: "Compliance & Quick Wins", body: "Insights zeigt die CSRD-Readiness und konkrete Datenlücken, die sich direkt hier schliessen lassen. Die Quick Wins legen ihren Rechenweg offen — jede Empfehlung ist nachrechenbar." },
  { role: "supplier", screen: "s-targets", target: "targets-kpis", title: "Reduktionsziele nach SBTi", body: "Ziellogik gemäss SBTi 1.5°C: Scope 1+2 minus 42%, Scope 3 minus 25% bis 2030 (Basisjahr 2024). Die Massnahmen-Pipeline wird gegen die Ziellücke gerechnet — was noch fehlt, ist sofort sichtbar." },
  { role: "buyer", screen: "b-upload", target: "upload-drop", title: "Buyer: AI Data Import", body: "Als Buyer starten Sie mit dem, was Sie haben: der Kreditorenliste aus der Buchhaltung. Die KI mappt Spalten und NACE-Codes automatisch; daraus entstehen erste Scope-3-Schätzungen und Einladungen an Lieferanten." },
  { role: "buyer", screen: "b-coverage", target: "coverage-cards", title: "Scope-3-Abdeckung", body: "Pro Scope-3-Kategorie sehen Sie, wie viel verifiziert, geschätzt oder ausstehend ist. Primärdaten verbundener Lieferanten ersetzen schrittweise die EEIO-Schätzungen — bei 'pending' fassen Sie direkt hier nach." },
  { role: "buyer", screen: "b-allocation", target: "alloc-table", title: "Transparente Allokation", body: "Jede allozierte Zahl zeigt ihre 4-Stufen-Berechnung: NACE → Kategorie, Supplier-Bilanz, Allokationsanteil (Umsatz oder physisch), Resultat. Limitation offen deklariert: Ohne PCF-Daten fehlt die Vorkette der Lieferanten noch." },
  { role: "buyer", screen: "b-report", target: null, title: "Bereit für den Report", body: "Aus denselben Daten entstehen Reports für CSRD/ESRS, CDP, GRI und Swiss OR — mit beiden Scope-2-Methoden und gekennzeichneten Schätzungen. Viel Spass beim Erkunden; die Tour lässt sich unten links jederzeit neu starten." },
];
