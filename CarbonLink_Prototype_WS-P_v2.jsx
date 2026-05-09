import { useState, useRef } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import {
  Building2, Upload, Wand2, BarChart3, FileText, Users, Link2, Settings, ChevronRight,
  CheckCircle2, AlertCircle, Clock, ArrowRight, Info, Edit3, Eye, Shield, Zap, Target,
  TrendingDown, Award, Globe, ArrowUpDown, Leaf, Factory, Truck, Plane, Trash2,
  ShoppingCart, Plus, Search, Bell, X, ChevronDown, ChevronUp, Star, Save,
  User, Mail, Lock, CreditCard, LogOut, HelpCircle, ExternalLink, Send, Filter
} from "lucide-react";

// ═══ THEME ═══
const T = {
  bg: "#f8fafb", card: "#fff", pri: "#0f766e", priL: "#ccfbf1",
  sec: "#0ea5e9", acc: "#8b5cf6", tx: "#1e293b", txL: "#64748b",
  brd: "#e2e8f0", ok: "#10b981", warn: "#f59e0b", err: "#ef4444",
  g1: "#0f766e", g2: "#0ea5e9", gray: "#f1f5f9",
};

// ═══ COMPANY DATA ═══
const CO = { name: "Müller Metallbau GmbH", city: "Winterthur", country: "CH", nace: "25.11", employees: 85, revenue: "CHF 12M" };
const EM = { s1: { total: 182, stat: 98, mob: 72, fug: 12 }, s2: { total: 94, elec: 78, heat: 16 }, s3: { total: 1247 } };
const TOTAL = EM.s1.total + EM.s2.total + EM.s3.total;
const PIE = [{ name: "Scope 1", value: 182, color: "#0ea5e9" }, { name: "Scope 2", value: 94, color: "#8b5cf6" }, { name: "Scope 3", value: 1247, color: "#10b981" }];
const S3BARS = [
  { cat: "Cat 1", name: "Purchased Goods", value: 680, q: "verified" },
  { cat: "Cat 4", name: "Transport (Up)", value: 156, q: "estimated" },
  { cat: "Cat 2", name: "Capital Goods", value: 145, q: "verified" },
  { cat: "Cat 6", name: "Business Travel", value: 67, q: "estimated" },
  { cat: "Cat 7", name: "Commuting", value: 52, q: "pending" },
  { cat: "Cat 3", name: "Fuel & Energy", value: 42, q: "verified" },
  { cat: "Cat 9", name: "Transport (Down)", value: 39, q: "estimated" },
  { cat: "Cat 5", name: "Waste", value: 38, q: "verified" },
  { cat: "Cat 8", name: "Leased Assets", value: 28, q: "pending" },
];
const YOY = [{ year: "2022", s1: 210, s2: 112, s3: 1380 }, { year: "2023", s1: 195, s2: 103, s3: 1310 }, { year: "2024", s1: 182, s2: 94, s3: 1247 }];

const SUPPLIERS = [
  { name: "Stahl Müller AG", nace: "24.10", spend: "CHF 2.1M", co2e: 312, q: "verified", status: "connected", cov: 95 },
  { name: "Thyssenkrupp Schweiz", nace: "24.20", spend: "CHF 1.4M", co2e: 208, q: "verified", status: "connected", cov: 88 },
  { name: "Logistik Weber GmbH", nace: "49.41", spend: "CHF 680K", co2e: 89, q: "estimated", status: "connected", cov: 62 },
  { name: "Elektro Huber AG", nace: "27.12", spend: "CHF 510K", co2e: 76, q: "estimated", status: "connected", cov: 55 },
  { name: "Büro Meier AG", nace: "68.20", spend: "CHF 320K", co2e: 18, q: "pending", status: "invited", cov: 0 },
  { name: "Reisebüro Schmid", nace: "79.11", spend: "CHF 95K", co2e: 42, q: "estimated", status: "connected", cov: 71 },
  { name: "Entsorgung Zürich AG", nace: "38.11", spend: "CHF 180K", co2e: 38, q: "verified", status: "connected", cov: 91 },
  { name: "IT Solutions Basel", nace: "62.01", spend: "CHF 240K", co2e: 14, q: "pending", status: "invited", cov: 0 },
];

// ═══ WIZARD DATA: all steps with fields ═══
const WIZARD = [
  { id: 0, label: "Branche", icon: Factory, scope: "Setup", fields: [
    { label: "NACE-Code", value: "25.11 — Herstellung von Metallkonstruktionen", type: "select" },
    { label: "Geschäftsmodell", value: "Produktion + Montage", type: "select" },
    { label: "Standort(e)", value: "1 — Winterthur", type: "input" },
  ]},
  { id: 1, label: "Basisdaten", icon: Building2, scope: "Setup", fields: [
    { label: "Mitarbeiter (FTE)", value: "85", type: "input" },
    { label: "Umsatz (CHF)", value: "12'000'000", type: "input" },
    { label: "Hauptstandort", value: "Winterthur, CH", type: "input" },
    { label: "Gebäudefläche (m²)", value: "3'200", type: "input" },
  ]},
  { id: 2, label: "Verbrennung", icon: Zap, scope: "Scope 1", fields: [
    { label: "Erdgas Werkshalle (m³/Jahr)", value: "38'500", type: "input", result: "76.3 tCO₂e", ef: "DEFRA 2024: 1.982 kgCO₂e/m³" },
    { label: "Diesel Notstrom (L/Jahr)", value: "1'200", type: "input", result: "3.17 tCO₂e", ef: "DEFRA 2024: 2.64 kgCO₂e/L" },
    { label: "Subtotal Stationär", value: "", type: "result", result: "79.5 tCO₂e" },
  ]},
  { id: 3, label: "Energie", icon: Zap, scope: "Scope 2", fields: [
    { label: "Strom Hauptwerk (kWh)", value: "485'000", type: "input", result: "58.2 tCO₂e", ef: "IEA 2024 CH: 0.12 kgCO₂e/kWh" },
    { label: "Strom Büro (kWh)", value: "42'000", type: "input", result: "5.04 tCO₂e", ef: "IEA 2024 CH: 0.12 kgCO₂e/kWh" },
    { label: "Fernwärme Büro (kWh)", value: "95'000", type: "input", result: "16.2 tCO₂e", ef: "Stadtwerk Winterthur: 0.17 kgCO₂e/kWh" },
    { label: "Solar PV Eigenproduktion", value: "0 kWh (nicht vorhanden)", type: "input" },
    { label: "Subtotal Energie", value: "", type: "result", result: "79.4 tCO₂e (Location-based)" },
  ]},
  { id: 4, label: "Flotte", icon: Truck, scope: "Scope 1", fields: [
    { label: "Mercedes Sprinter — Diesel", value: "32'000 km · 11.5 L/100km", type: "input", result: "9.72 tCO₂e", ef: "DEFRA 2024: 2.64 kgCO₂e/L" },
    { label: "VW Transporter — Diesel", value: "28'000 km · 9.8 L/100km", type: "input", result: "7.24 tCO₂e", ef: "DEFRA 2024: 2.64 kgCO₂e/L" },
    { label: "BMW 320d — Diesel", value: "22'000 km · 6.2 L/100km", type: "input", result: "3.60 tCO₂e", ef: "DEFRA 2024: 2.64 kgCO₂e/L" },
    { label: "Subtotal Flotte", value: "", type: "result", result: "20.6 tCO₂e" },
  ]},
  { id: 5, label: "Kältemittel", icon: Factory, scope: "Scope 1", fields: [
    { label: "Klimaanlage Büro — R-410A", value: "3.5 kg Nachfüllung", type: "input", result: "7.3 tCO₂e", ef: "AR5 GWP: 2088" },
    { label: "Weitere Kältemittel", value: "Keine", type: "input" },
    { label: "Subtotal Fugitiv", value: "", type: "result", result: "7.3 tCO₂e" },
  ]},
  { id: 6, label: "Einkauf", icon: ShoppingCart, scope: "Scope 3 · Cat 1+2", fields: [
    { label: "Stahl & Metall (CHF/Jahr)", value: "3'500'000", type: "input", result: "520 tCO₂e", ef: "EXIOBASE: NACE 24 — 0.149 kgCO₂e/CHF" },
    { label: "Elektrokomponenten (CHF)", value: "510'000", type: "input", result: "76 tCO₂e", ef: "EXIOBASE: NACE 27 — 0.149 kgCO₂e/CHF" },
    { label: "Sonstige Güter (CHF)", value: "640'000", type: "input", result: "84 tCO₂e", ef: "EXIOBASE: Ø Manufacturing" },
    { label: "Kapitalanlagen (Cat 2, CHF)", value: "320'000", type: "input", result: "145 tCO₂e", ef: "EXIOBASE: Capital goods" },
    { label: "Subtotal Cat 1+2", value: "", type: "result", result: "825 tCO₂e" },
  ]},
  { id: 7, label: "Transport", icon: Truck, scope: "Scope 3 · Cat 4+9", fields: [
    { label: "Upstream Transport (tkm)", value: "850'000", type: "input", result: "156 tCO₂e", ef: "DEFRA: 0.184 kgCO₂e/tkm (LKW)" },
    { label: "Downstream Transport (tkm)", value: "420'000", type: "input", result: "39 tCO₂e", ef: "DEFRA: 0.093 kgCO₂e/tkm (Bahn+LKW)" },
    { label: "Subtotal Transport", value: "", type: "result", result: "195 tCO₂e" },
  ]},
  { id: 8, label: "Reisen", icon: Plane, scope: "Scope 3 · Cat 6", fields: [
    { label: "Flüge Europa (Economy)", value: "12 Flüge · Ø 1'200 km", type: "input", result: "3.1 tCO₂e", ef: "DEFRA: Short-haul economy" },
    { label: "Flüge Interkontinental", value: "2 Flüge · ZRH-PVG Business", type: "input", result: "18.4 tCO₂e", ef: "DEFRA: Long-haul business incl. RF" },
    { label: "Hotel (Nächte)", value: "45 Nächte", type: "input", result: "1.8 tCO₂e", ef: "DEFRA: 40.1 kgCO₂e/Nacht" },
    { label: "Subtotal Reisen", value: "", type: "result", result: "23.3 tCO₂e" },
  ]},
  { id: 9, label: "Pendler", icon: Users, scope: "Scope 3 · Cat 7", fields: [
    { label: "Mitarbeiteranzahl", value: "85", type: "input" },
    { label: "Ø Pendelweg einfach (km)", value: "18", type: "input" },
    { label: "Modal Split", value: "Auto 60% · ÖV 30% · Velo 10%", type: "input" },
    { label: "Subtotal Pendler", value: "", type: "result", result: "52 tCO₂e (statistisches Modell)" },
  ]},
  { id: 10, label: "Abfall", icon: Trash2, scope: "Scope 3 · Cat 5", fields: [
    { label: "Metallschrott — Recycling", value: "120 Tonnen", type: "input", result: "2.4 tCO₂e", ef: "DEFRA: Metal recycling" },
    { label: "Restmüll — Verbrennung (KVA)", value: "18 Tonnen", type: "input", result: "7.7 tCO₂e", ef: "DEFRA: Combustion" },
    { label: "Kartonage — Recycling", value: "8 Tonnen", type: "input", result: "0.2 tCO₂e", ef: "DEFRA: Cardboard recycling" },
    { label: "Subtotal Abfall", value: "", type: "result", result: "10.3 tCO₂e" },
  ]},
  { id: 11, label: "Review", icon: CheckCircle2, scope: "Zusammenfassung", fields: [] },
];

// ═══ UI PRIMITIVES ═══
const Badge = ({ children, v = "default" }) => {
  const s = { verified: { b: "#dcfce7", c: "#166534" }, estimated: { b: "#fef9c3", c: "#854d0e" }, pending: { b: "#fee2e2", c: "#991b1b" },
    connected: { b: "#dbeafe", c: "#1e40af" }, invited: { b: "#f3e8ff", c: "#6b21a8" }, default: { b: "#f1f5f9", c: "#475569" }, new: { b: T.priL, c: T.pri } }[v] || { b: "#f1f5f9", c: "#475569" };
  return <span style={{ padding: "2px 10px", borderRadius: 99, fontSize: 11, fontWeight: 600, background: s.b, color: s.c, display: "inline-flex", alignItems: "center" }}>{children}</span>;
};

const Card = ({ children, style, onClick }) => (
  <div onClick={onClick} style={{ background: T.card, borderRadius: 12, border: `1px solid ${T.brd}`, padding: 20, boxShadow: "0 1px 3px rgba(0,0,0,0.04)", cursor: onClick ? "pointer" : "default", transition: "all 0.15s", ...style }}
    onMouseEnter={e => { if (onClick) { e.currentTarget.style.borderColor = T.pri; e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.08)"; }}}
    onMouseLeave={e => { e.currentTarget.style.borderColor = T.brd; e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.04)"; }}
  >{children}</div>
);

const Btn = ({ children, primary, small, onClick, disabled, style: s }) => (
  <button disabled={disabled} onClick={onClick} style={{ padding: small ? "6px 14px" : "10px 20px", borderRadius: 8, border: primary ? "none" : `1px solid ${T.brd}`,
    background: primary ? `linear-gradient(135deg, ${T.g1}, ${T.g2})` : "#fff", color: primary ? "#fff" : T.tx, fontWeight: 600, fontSize: small ? 12 : 13,
    cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : 1, display: "inline-flex", alignItems: "center", gap: 6, transition: "all 0.15s", ...s }}>{children}</button>
);

const Stat = ({ label, value, sub, icon: Icon, color }) => (
  <Card>
    <div style={{ display: "flex", justifyContent: "space-between" }}>
      <div>
        <div style={{ fontSize: 11, color: T.txL, marginBottom: 4, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</div>
        <div style={{ fontSize: 26, fontWeight: 700, color: T.tx }}>{value}</div>
        {sub && <div style={{ fontSize: 12, color: T.txL, marginTop: 2 }}>{sub}</div>}
      </div>
      {Icon && <div style={{ width: 38, height: 38, borderRadius: 10, background: color || T.priL, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon size={18} color={color ? "#fff" : T.pri} /></div>}
    </div>
  </Card>
);

const QDot = ({ q }) => <span style={{ width: 8, height: 8, borderRadius: 4, background: q === "verified" ? T.ok : q === "estimated" ? T.warn : T.err, display: "inline-block", marginRight: 6 }} />;

const InfoTip = ({ text }) => {
  const [show, setShow] = useState(false);
  return (
    <span style={{ position: "relative", display: "inline-flex" }} onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      <HelpCircle size={14} color={T.txL} style={{ cursor: "help" }} />
      {show && <div style={{ position: "absolute", bottom: 22, left: -120, width: 280, background: T.tx, color: "#fff", padding: "10px 12px", borderRadius: 8, fontSize: 11, lineHeight: 1.5, zIndex: 99, boxShadow: "0 4px 12px rgba(0,0,0,0.2)" }}>{text}</div>}
    </span>
  );
};

// ═══ SIDEBAR ═══
const Sidebar = ({ screen, setScreen, role, setRole }) => {
  const sNav = [
    { id: "s-onboard", label: "Onboarding", icon: Wand2 }, { id: "s-wizard", label: "Wizard", icon: Edit3 },
    { id: "s-profile", label: "Carbon Profile", icon: Leaf }, { id: "s-dashboard", label: "Dashboard", icon: BarChart3 },
    { id: "s-insights", label: "Insights", icon: Zap }, { id: "s-inventory", label: "Inventar", icon: Settings },
  ];
  const bNav = [
    { id: "b-dashboard", label: "Dashboard", icon: BarChart3 }, { id: "b-upload", label: "AI Data Import", icon: Upload },
    { id: "b-coverage", label: "Scope 3 Coverage", icon: Eye }, { id: "b-suppliers", label: "Supplier Vergleich", icon: ArrowUpDown },
    { id: "b-allocation", label: "Allocation", icon: Settings }, { id: "b-report", label: "Reports", icon: FileText },
  ];
  const shNav = [{ id: "connections", label: "Connections", icon: Link2 }, { id: "team", label: "Team", icon: Users }, { id: "account", label: "Konto & Profil", icon: User }];
  const nav = role === "supplier" ? sNav : bNav;
  const NavBtn = ({ item }) => {
    const a = screen === item.id;
    return <button onClick={() => setScreen(item.id)} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "9px 12px", borderRadius: 8, border: "none", background: a ? "rgba(255,255,255,0.1)" : "transparent", color: a ? "#fff" : "rgba(255,255,255,0.5)", fontSize: 13, fontWeight: a ? 600 : 400, cursor: "pointer", marginBottom: 1, textAlign: "left" }}><item.icon size={16} />{item.label}</button>;
  };
  return (
    <div style={{ width: 230, background: "#0f172a", color: "#fff", display: "flex", flexDirection: "column", height: "100vh", flexShrink: 0 }}>
      <div style={{ padding: "18px 14px 10px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: `linear-gradient(135deg, ${T.g1}, ${T.g2})`, display: "flex", alignItems: "center", justifyContent: "center" }}><Leaf size={16} color="#fff" /></div>
          <span style={{ fontSize: 16, fontWeight: 700 }}>CarbonLink</span>
        </div>
        <div style={{ display: "flex", borderRadius: 8, background: "rgba(255,255,255,0.06)", padding: 3 }}>
          {["supplier", "buyer"].map(r => (
            <button key={r} onClick={() => { setRole(r); setScreen(r === "supplier" ? "s-dashboard" : "b-dashboard"); }} style={{ flex: 1, padding: "7px 0", borderRadius: 6, border: "none", fontSize: 12, fontWeight: 600, cursor: "pointer", background: role === r ? `linear-gradient(135deg, ${T.g1}, ${T.g2})` : "transparent", color: role === r ? "#fff" : "rgba(255,255,255,0.4)" }}>{r === "supplier" ? "Supplier" : "Buyer"}</button>
          ))}
        </div>
      </div>
      <div style={{ padding: "6px 6px", flex: 1, overflowY: "auto" }}>
        <div style={{ fontSize: 10, fontWeight: 600, color: "rgba(255,255,255,0.25)", padding: "10px 8px 4px", textTransform: "uppercase", letterSpacing: 1 }}>{role === "supplier" ? "Supplier" : "Buyer"}</div>
        {nav.map(i => <NavBtn key={i.id} item={i} />)}
        <div style={{ fontSize: 10, fontWeight: 600, color: "rgba(255,255,255,0.25)", padding: "14px 8px 4px", textTransform: "uppercase", letterSpacing: 1 }}>Gemeinsam</div>
        {shNav.map(i => <NavBtn key={i.id} item={i} />)}
      </div>
      <div style={{ padding: "10px 14px", borderTop: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", gap: 8, fontSize: 11, color: "rgba(255,255,255,0.35)" }}>
        <Building2 size={14} /><div><div style={{ color: "rgba(255,255,255,0.6)", fontWeight: 500, fontSize: 12 }}>{CO.name}</div><div>Dual-Role · {CO.city}</div></div>
      </div>
    </div>
  );
};

// ═══ SCREEN: Onboarding ═══
const SOnboard = ({ go }) => (
  <div style={{ maxWidth: 680, margin: "40px auto", textAlign: "center" }}>
    <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 6 }}>Willkommen bei CarbonLink</h1>
    <p style={{ color: T.txL, fontSize: 14, marginBottom: 28 }}>Erstellen Sie Ihr CO₂-Profil — keine Vorkenntnisse nötig.</p>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
      <Card onClick={() => go("s-wizard")}><div style={{ padding: "20px 0" }}>
        <Wand2 size={28} color={T.pri} style={{ margin: "0 auto 12px", display: "block" }} />
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Geführter Wizard</h3>
        <p style={{ fontSize: 13, color: T.txL }}>Schritt für Schritt durch alle Kategorien. Ideal für Erstberichte.</p>
        <div style={{ marginTop: 12 }}><Badge v="new">~15 Min.</Badge></div>
      </div></Card>
      <Card onClick={() => go("s-upload")}><div style={{ padding: "20px 0" }}>
        <Upload size={28} color={T.acc} style={{ margin: "0 auto 12px", display: "block" }} />
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Daten hochladen</h3>
        <p style={{ fontSize: 13, color: T.txL }}>CSV oder Excel — KI erkennt das Format automatisch. Kein Template nötig.</p>
        <div style={{ marginTop: 12 }}><Badge v="new">~5 Min.</Badge></div>
      </div></Card>
    </div>
  </div>
);

// ═══ SCREEN: Wizard (all steps navigable) ═══
const SWizard = ({ go }) => {
  const [step, setStep] = useState(4);
  const [showEF, setShowEF] = useState(null);
  const ws = WIZARD[step];
  return (
    <div style={{ display: "flex", gap: 20 }}>
      <div style={{ width: 180, flexShrink: 0 }}>
        <Card style={{ padding: 10 }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: T.txL, textTransform: "uppercase", letterSpacing: 0.5, padding: "4px 8px 6px" }}>Schritte</div>
          {WIZARD.map((s, i) => (
            <button key={i} onClick={() => setStep(i)} style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "7px 8px", borderRadius: 6, border: "none", cursor: "pointer", textAlign: "left",
              background: step === i ? T.priL : "transparent", fontSize: 12, fontWeight: step === i ? 600 : 400, color: step === i ? T.pri : i < step ? T.tx : T.txL }}>
              {i < step ? <CheckCircle2 size={13} color={T.ok} /> : step === i ? <div style={{ width: 13, height: 13, borderRadius: 7, border: `2px solid ${T.pri}` }} /> : <div style={{ width: 13, height: 13, borderRadius: 7, border: `2px solid ${T.brd}` }} />}
              <span style={{ flex: 1 }}>{s.label}</span>
              <span style={{ fontSize: 9, color: T.txL }}>{i + 1}</span>
            </button>
          ))}
        </Card>
      </div>
      <div style={{ flex: 1 }}>
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 2 }}>Schritt {ws.id}: {ws.label}</h2>
              <p style={{ color: T.txL, fontSize: 13 }}>{ws.scope}</p>
            </div>
            <Badge v="new">{ws.scope}</Badge>
          </div>
          {ws.id === 11 ? (
            /* Review step */
            <div>
              <div style={{ background: T.priL, borderRadius: 8, padding: 16, marginBottom: 16, textAlign: "center" }}>
                <CheckCircle2 size={32} color={T.ok} style={{ margin: "0 auto 8px" }} />
                <div style={{ fontSize: 28, fontWeight: 800 }}>{TOTAL.toLocaleString()} tCO₂e</div>
                <div style={{ color: T.txL, fontSize: 13 }}>Total Emissionen 2024 — {CO.name}</div>
              </div>
              {[{ label: "Scope 1", val: "182 tCO₂e", sub: "Verbrennung + Flotte + Kältemittel" }, { label: "Scope 2", val: "94 tCO₂e", sub: "Strom + Fernwärme" }, { label: "Scope 3", val: "1'247 tCO₂e", sub: "Cat 1–9 (8 Kategorien ausgefüllt)" }].map((s, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: i < 2 ? `1px solid ${T.brd}` : "none" }}>
                  <div><div style={{ fontWeight: 600 }}>{s.label}</div><div style={{ fontSize: 12, color: T.txL }}>{s.sub}</div></div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{s.val}</div>
                </div>
              ))}
              <div style={{ marginTop: 16, display: "flex", gap: 8 }}>
                <Btn primary onClick={() => go("s-profile")}><CheckCircle2 size={14} /> Profil veröffentlichen</Btn>
                <Btn>Als Draft speichern</Btn>
              </div>
            </div>
          ) : (
            /* Normal step with fields */
            <div>
              {ws.fields.map((f, i) => (
                <div key={i} style={{ marginBottom: 12, background: f.type === "result" ? T.priL : T.gray, borderRadius: 8, padding: "10px 14px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12, color: T.txL, marginBottom: 3, display: "flex", alignItems: "center", gap: 4 }}>{f.label} {f.ef && <InfoTip text={f.ef} />}</div>
                      {f.type !== "result" && <input defaultValue={f.value} style={{ width: "100%", padding: "6px 10px", borderRadius: 6, border: `1px solid ${T.brd}`, fontSize: 13, background: "#fff", boxSizing: "border-box" }} />}
                    </div>
                    {f.result && (
                      <div style={{ marginLeft: 16, textAlign: "right" }}>
                        <div style={{ fontSize: f.type === "result" ? 16 : 13, fontWeight: 700, color: f.type === "result" ? T.pri : T.tx }}>{f.result}</div>
                        {f.ef && <button onClick={() => setShowEF(showEF === i ? null : i)} style={{ fontSize: 11, color: T.pri, background: "none", border: "none", cursor: "pointer" }}>{showEF === i ? "Ausblenden" : "Details"}</button>}
                      </div>
                    )}
                  </div>
                  {showEF === i && f.ef && (
                    <div style={{ marginTop: 8, padding: "8px 10px", background: "#fff", borderRadius: 6, fontSize: 11, color: T.txL, border: `1px solid ${T.brd}` }}>
                      <div><strong>EF:</strong> {f.ef}</div>
                      <div style={{ marginTop: 4 }}><strong>Override möglich:</strong> Eigene Messung, Lieferanten-EF, oder Korrektur mit Begründung.</div>
                    </div>
                  )}
                </div>
              ))}
              <div style={{ background: "#fef9c3", borderRadius: 8, padding: 10, marginBottom: 14, display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#854d0e" }}>
                <AlertCircle size={15} color={T.warn} /> Keine Daten? → <button style={{ color: T.pri, background: "none", border: "none", cursor: "pointer", fontWeight: 600, fontSize: 12, textDecoration: "underline" }}>Branchenschätzung</button> oder <button style={{ color: T.pri, background: "none", border: "none", cursor: "pointer", fontWeight: 600, fontSize: 12, textDecoration: "underline" }}>Später</button>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <Btn disabled={step === 0} onClick={() => setStep(step - 1)}>← Zurück</Btn>
                <Btn primary onClick={() => setStep(Math.min(step + 1, WIZARD.length - 1))}>Weiter →</Btn>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

// ═══ SCREEN: Supplier Upload (CSV-aware) ═══
const SUpload = ({ go }) => {
  const [phase, setPhase] = useState(0);
  const mappings = [
    { orig: "Kategorie", mapped: "Activity Category", conf: 96, preview: "Stationäre Verbrennung" },
    { orig: "Beschreibung", mapped: "Activity Description", conf: 92, preview: "Gasheizung Werkshalle" },
    { orig: "Brennstoff/Typ", mapped: "Fuel Type", conf: 97, preview: "Erdgas" },
    { orig: "Menge", mapped: "Activity Amount", conf: 99, preview: "38500" },
    { orig: "Einheit", mapped: "Unit", conf: 99, preview: "m³" },
    { orig: "Standort", mapped: "Facility", conf: 88, preview: "Winterthur Hauptwerk" },
    { orig: "Bemerkung", mapped: "Notes", conf: 85, preview: "Jahresverbrauch gemessen" },
  ];
  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 20 }}>Supplier: Emissionsdaten hochladen</h1>
      {phase === 0 && (
        <Card onClick={() => setPhase(1)} style={{ maxWidth: 550, margin: "0 auto", textAlign: "center", padding: 36, border: `2px dashed ${T.brd}`, cursor: "pointer" }}>
          <Upload size={36} color={T.txL} style={{ margin: "0 auto 12px" }} />
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>Datei hierher ziehen</h3>
          <p style={{ fontSize: 13, color: T.txL }}>CSV, Excel, TSV — beliebiges Format.<br /><strong>Tipp:</strong> Laden Sie <code>mueller_metallbau_emissionen_2024.csv</code> hoch.</p>
        </Card>
      )}
      {phase === 1 && (
        <Card>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <Zap size={20} color={T.pri} /><div><div style={{ fontWeight: 600 }}>KI-Analyse: mueller_metallbau_emissionen_2024.csv</div><div style={{ fontSize: 12, color: T.txL }}>16 Zeilen · 7 Spalten · 2.1 Sek.</div></div>
            <Badge v="verified">97% Confidence</Badge>
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, marginBottom: 14 }}>
            <thead><tr style={{ background: T.gray }}>{["Ihre Spalte", "", "CarbonLink Feld", "Conf.", "Vorschau"].map(h => <th key={h} style={{ padding: "7px 8px", textAlign: "left", fontWeight: 600, color: T.txL, fontSize: 11 }}>{h}</th>)}</tr></thead>
            <tbody>{mappings.map((r, i) => (
              <tr key={i} style={{ borderBottom: `1px solid ${T.brd}` }}>
                <td style={{ padding: "7px 8px", fontWeight: 500 }}>{r.orig}</td>
                <td style={{ padding: "7px 8px" }}><ArrowRight size={12} color={T.txL} /></td>
                <td style={{ padding: "7px 8px" }}><select defaultValue={r.mapped} style={{ padding: "3px 6px", borderRadius: 4, border: `1px solid ${T.brd}`, fontSize: 12, background: r.conf >= 90 ? "#dcfce7" : "#fef9c3" }}><option>{r.mapped}</option></select></td>
                <td style={{ padding: "7px 8px", fontWeight: 600, color: r.conf >= 90 ? T.ok : T.warn }}>{r.conf}%</td>
                <td style={{ padding: "7px 8px", color: T.txL }}>{r.preview}</td>
              </tr>
            ))}</tbody>
          </table>
          <div style={{ display: "flex", justifyContent: "space-between" }}><Btn onClick={() => setPhase(0)}>← Andere Datei</Btn><Btn primary onClick={() => setPhase(2)}>16 Einträge importieren →</Btn></div>
        </Card>
      )}
      {phase === 2 && (
        <Card style={{ textAlign: "center", padding: 36 }}>
          <CheckCircle2 size={44} color={T.ok} style={{ margin: "0 auto 12px" }} />
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Import erfolgreich!</h2>
          <p style={{ color: T.txL, fontSize: 13, marginBottom: 12 }}>16 Aktivitätsdaten importiert · Scope 1, 2 und 3 auto-berechnet</p>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 16 }}><Badge v="verified">Scope 1: 182 tCO₂e</Badge><Badge v="verified">Scope 2: 94 tCO₂e</Badge><Badge v="estimated">Scope 3 (partial)</Badge></div>
          <div style={{ display: "flex", gap: 8, justifyContent: "center" }}><Btn onClick={() => go("s-wizard")}>→ Im Wizard vervollständigen</Btn><Btn primary onClick={() => go("s-profile")}>→ Profil anschauen</Btn></div>
        </Card>
      )}
    </div>
  );
};

// ═══ SCREEN: Profile ═══
const SProfile = () => (
  <div style={{ maxWidth: 650, margin: "0 auto" }}>
    <Card>
      <div style={{ textAlign: "center", marginBottom: 16 }}>
        <div style={{ width: 56, height: 56, borderRadius: 14, background: `linear-gradient(135deg, ${T.g1}, ${T.g2})`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 10px" }}><Building2 size={26} color="#fff" /></div>
        <h2 style={{ fontSize: 20, fontWeight: 700 }}>{CO.name}</h2>
        <p style={{ color: T.txL, fontSize: 13 }}>{CO.city}, {CO.country} · NACE {CO.nace} · {CO.employees} MA</p>
        <div style={{ display: "flex", gap: 6, justifyContent: "center", marginTop: 8 }}><Badge v="verified">✓ Verifiziert</Badge><Badge>2024</Badge></div>
      </div>
      <div style={{ display: "flex", gap: 12, alignItems: "center", padding: "12px 0", borderTop: `1px solid ${T.brd}`, borderBottom: `1px solid ${T.brd}`, marginBottom: 12 }}>
        <div style={{ width: 120, height: 120 }}><ResponsiveContainer><PieChart><Pie data={PIE} dataKey="value" cx="50%" cy="50%" innerRadius={32} outerRadius={52} strokeWidth={2}>{PIE.map((e, i) => <Cell key={i} fill={e.color} />)}</Pie></PieChart></ResponsiveContainer></div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 28, fontWeight: 800 }}>{TOTAL.toLocaleString()} <span style={{ fontSize: 13, fontWeight: 400, color: T.txL }}>tCO₂e</span></div>
          {PIE.map(s => <div key={s.name} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, marginBottom: 3 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: s.color }} /><span style={{ color: T.txL, width: 55 }}>{s.name}:</span><span style={{ fontWeight: 600 }}>{s.value}t</span><span style={{ color: T.txL }}>({(s.value / TOTAL * 100).toFixed(0)}%)</span></div>)}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
        {[{ v: "17.9", l: "tCO₂e / MA" }, { v: "126.9", l: "tCO₂e / M CHF" }, { v: "82%", l: "Quality Score" }].map(s => <div key={s.l} style={{ textAlign: "center", padding: 10, background: T.gray, borderRadius: 8 }}><div style={{ fontSize: 18, fontWeight: 700 }}>{s.v}</div><div style={{ fontSize: 11, color: T.txL }}>{s.l}</div></div>)}
      </div>
    </Card>
  </div>
);

// ═══ SCREEN: Supplier Dashboard ═══
const SDash = () => (
  <div>
    <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Supplier Dashboard</h1>
    <p style={{ color: T.txL, fontSize: 13, marginBottom: 16 }}>{CO.name} · 2024</p>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 12, marginBottom: 16 }}>
      <Stat label="Total" value={`${TOTAL.toLocaleString()}t`} sub="-6.2% YoY" icon={Leaf} /><Stat label="Scope 1" value="182t" icon={Factory} color="#0ea5e9" />
      <Stat label="Scope 2" value="94t" icon={Zap} color="#8b5cf6" /><Stat label="Scope 3" value="1,247t" sub="81.9% total" icon={Globe} color="#10b981" />
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12 }}>
      <Card><h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Scope 3 nach Kategorie</h3><ResponsiveContainer width="100%" height={220}><BarChart data={S3BARS} layout="vertical" margin={{ left: 80 }}><XAxis type="number" tick={{ fontSize: 10 }} /><YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={75} /><Tooltip formatter={v => `${v} tCO₂e`} /><Bar dataKey="value" fill={T.pri} radius={[0, 4, 4, 0]} /></BarChart></ResponsiveContainer></Card>
      <Card><h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Trend YoY</h3><ResponsiveContainer width="100%" height={220}><LineChart data={YOY}><XAxis dataKey="year" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} /><Tooltip /><Line type="monotone" dataKey="s1" stroke="#0ea5e9" strokeWidth={2} name="Scope 1" /><Line type="monotone" dataKey="s2" stroke="#8b5cf6" strokeWidth={2} name="Scope 2" /><Line type="monotone" dataKey="s3" stroke="#10b981" strokeWidth={2} name="Scope 3" /></LineChart></ResponsiveContainer></Card>
    </div>
  </div>
);

// ═══ SCREEN: Insights (expandable gaps + quick wins) ═══
const SInsights = ({ go }) => {
  const [showGaps, setShowGaps] = useState(false);
  const [expandedQW, setExpandedQW] = useState(null);
  const gaps = [
    { field: "Scope 3 Cat 10: Verarbeitung verkaufter Produkte", step: 6, hint: "Relevant für Metallbau — geschätzt 45 tCO₂e" },
    { field: "Scope 3 Cat 11: Nutzung verkaufter Produkte", step: 6, hint: "Metallkonstruktionen haben geringe Nutzungsemissionen — ggf. 'nicht material'" },
    { field: "Scope 2: Market-based EF von EKZ", step: 3, hint: "Aktuell nur Location-based. Stromanbieter-spezifischer EF fehlt." },
  ];
  const qw = [
    { action: "LED-Beleuchtung Werkshalle", saving: 12, pct: 12.7, cost: "CHF 8'000", roi: "1.5 Jahre", scope: "Scope 2",
      detail: "Aktuell: 485'000 kWh × 0.12 = 58.2t. Mit LED: -20% → 388'000 kWh → 46.6t. Einsparung: 11.6t (≈12t).\nBasis: DEFRA Benchmark — LED vs. konventionell in Industriehallen." },
    { action: "Firmenflotte auf HVO-Diesel", saving: 58, pct: 80, cost: "CHF 4'200/Jahr Mehrkosten", roi: "Sofort", scope: "Scope 1",
      detail: "HVO (Hydrotreated Vegetable Oil) reduziert WTW-Emissionen um ~80%. 72t × 0.8 = 57.6t Einsparung.\nBasis: DEFRA 2024 HVO-EF: 0.53 kgCO₂e/L vs. Diesel 2.64 kgCO₂e/L." },
    { action: "30% Flugreisen → Videokonferenzen", saving: 20, pct: 30, cost: "CHF 0", roi: "Sofort", scope: "Scope 3",
      detail: "Aktuell: 67t Geschäftsreisen. 30% der Flüge ersetzbar → -20.1t.\nBesonders wirkungsvoll: 2 Shanghai-Flüge (18.4t) → 1 davon remote = -9.2t allein." },
  ];
  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>Insights & Empfehlungen</h1>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 16 }}>
        <Card>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}><Target size={16} color={T.pri} /><span style={{ fontWeight: 600, fontSize: 13 }}>CSRD Readiness</span></div>
          <div style={{ height: 10, background: T.gray, borderRadius: 5, overflow: "hidden", marginBottom: 6 }}><div style={{ width: "68%", height: "100%", background: `linear-gradient(90deg, ${T.g1}, ${T.g2})`, borderRadius: 5 }} /></div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>68%</div>
          <button onClick={() => setShowGaps(!showGaps)} style={{ fontSize: 12, color: T.pri, background: "none", border: "none", cursor: "pointer", fontWeight: 600, marginTop: 4, display: "flex", alignItems: "center", gap: 4 }}>
            {showGaps ? <ChevronUp size={14} /> : <ChevronDown size={14} />} 3 fehlende Datenpunkte anzeigen
          </button>
        </Card>
        <Card>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}><TrendingDown size={16} color={T.ok} /><span style={{ fontWeight: 600, fontSize: 13 }}>SBTi Pathway</span></div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>-4.2%/yr</div>
          <p style={{ fontSize: 12, color: T.txL, marginTop: 2 }}>für 1.5°C. Aktuell: -6.2% → <Badge v="verified">On Track</Badge></p>
        </Card>
        <Card>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}><Star size={16} color={T.warn} /><span style={{ fontWeight: 600, fontSize: 13 }}>Branchenvergleich</span></div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>Top 25%</div>
          <p style={{ fontSize: 12, color: T.txL, marginTop: 2 }}>NACE 25.1 — Metallbau (DACH)</p>
        </Card>
      </div>
      {/* Expandable gaps */}
      {showGaps && (
        <Card style={{ marginBottom: 16, borderColor: T.pri }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>⚠️ Fehlende Datenpunkte für volle E1-Compliance</h3>
          {gaps.map((g, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: i < gaps.length - 1 ? `1px solid ${T.brd}` : "none" }}>
              <div><div style={{ fontWeight: 500, fontSize: 13 }}>{g.field}</div><div style={{ fontSize: 12, color: T.txL }}>{g.hint}</div></div>
              <Btn small primary onClick={() => go("s-wizard")}>Jetzt ergänzen →</Btn>
            </div>
          ))}
        </Card>
      )}
      {/* Quick Wins expandable */}
      <Card>
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>🚀 Quick Wins — Sofort umsetzbare Reduktionen</h3>
        {qw.map((w, i) => (
          <div key={i} style={{ borderBottom: i < qw.length - 1 ? `1px solid ${T.brd}` : "none" }}>
            <div onClick={() => setExpandedQW(expandedQW === i ? null : i)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", cursor: "pointer" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {expandedQW === i ? <ChevronUp size={14} color={T.txL} /> : <ChevronDown size={14} color={T.txL} />}
                <div><div style={{ fontWeight: 600, fontSize: 13 }}>{w.action}</div><div style={{ fontSize: 12, color: T.txL }}>{w.scope} · Investition: {w.cost}</div></div>
              </div>
              <div style={{ textAlign: "right" }}><div style={{ fontWeight: 700, color: T.ok, fontSize: 14 }}>-{w.saving} tCO₂e/yr</div><div style={{ fontSize: 11, color: T.txL }}>-{w.pct}% · ROI: {w.roi}</div></div>
            </div>
            {expandedQW === i && (
              <div style={{ background: T.gray, borderRadius: 8, padding: 12, marginBottom: 10, fontSize: 12, color: T.tx, whiteSpace: "pre-wrap", lineHeight: 1.6 }}>
                <div style={{ fontWeight: 600, marginBottom: 4, color: T.pri }}>📊 Berechnungsgrundlage</div>
                {w.detail}
              </div>
            )}
          </div>
        ))}
      </Card>
    </div>
  );
};

// ═══ SCREEN: Inventory (inline edit) ═══
const SInventory = () => {
  const [year, setYear] = useState("2024");
  const [editing, setEditing] = useState(null);
  const rows = [
    { scope: "Scope 1", cat: "Stationäre Verbrennung", value: 98, q: "verified", s: "complete" },
    { scope: "Scope 1", cat: "Firmenflotte", value: 72, q: "verified", s: "complete" },
    { scope: "Scope 1", cat: "Flüchtige Emissionen", value: 12, q: "estimated", s: "estimated" },
    { scope: "Scope 2", cat: "Strom (Market-based)", value: 78, q: "verified", s: "complete" },
    { scope: "Scope 2", cat: "Fernwärme", value: 16, q: "verified", s: "complete" },
    { scope: "Scope 3", cat: "Cat 1: Eingekaufte Güter", value: 680, q: "verified", s: "complete" },
    { scope: "Scope 3", cat: "Cat 4: Transport (upstream)", value: 156, q: "estimated", s: "estimated" },
    { scope: "Scope 3", cat: "Cat 7: Pendlerverkehr", value: 52, q: "pending", s: "pending" },
  ];
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div><h1 style={{ fontSize: 22, fontWeight: 700 }}>Inventar Manager</h1><p style={{ color: T.txL, fontSize: 13 }}>Daten verwalten und bearbeiten</p></div>
        <div style={{ display: "flex", gap: 8 }}>
          <select value={year} onChange={e => { setYear(e.target.value); setEditing(null); }} style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${T.brd}`, fontSize: 13, fontWeight: 600 }}>
            <option value="2024">2024 (Draft)</option><option value="2023">2023 (Final ✓)</option>
          </select>
          <Btn primary small><Plus size={14} /> Neues Jahr</Btn>
        </div>
      </div>
      <Card>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead><tr style={{ borderBottom: `2px solid ${T.brd}` }}>{["Scope / Kategorie", "tCO₂e", "Qualität", "Status", ""].map(h => <th key={h} style={{ textAlign: "left", padding: "8px 6px", color: T.txL, fontWeight: 600, fontSize: 11, textTransform: "uppercase" }}>{h}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => (
            <tr key={i} style={{ borderBottom: `1px solid ${T.brd}`, background: editing === i ? T.priL : "transparent" }}>
              <td style={{ padding: "8px 6px" }}><span style={{ fontSize: 11, color: T.txL }}>{r.scope}</span><br />{r.cat}</td>
              <td style={{ padding: "8px 6px", fontWeight: 600 }}>
                {editing === i ? <input defaultValue={r.value} style={{ width: 70, padding: "4px 8px", borderRadius: 4, border: `1px solid ${T.pri}`, fontSize: 13, fontWeight: 600 }} /> : r.value}
              </td>
              <td style={{ padding: "8px 6px" }}><QDot q={r.q} /><span style={{ fontSize: 11 }}>{r.q}</span></td>
              <td style={{ padding: "8px 6px" }}><Badge v={r.s === "complete" ? "verified" : r.s === "estimated" ? "estimated" : "pending"}>{r.s}</Badge></td>
              <td style={{ padding: "8px 6px" }}>
                {year === "2024" ? (
                  editing === i ? <Btn small primary onClick={() => setEditing(null)}><Save size={12} /> Speichern</Btn> : <Btn small onClick={() => setEditing(i)}><Edit3 size={12} /> Edit</Btn>
                ) : <span style={{ fontSize: 11, color: T.txL }}>Read-only</span>}
              </td>
            </tr>
          ))}</tbody>
        </table>
      </Card>
    </div>
  );
};

// ═══ SCREEN: Buyer Dashboard ═══
const BDash = () => (
  <div>
    <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Buyer Dashboard — Scope 3</h1>
    <p style={{ color: T.txL, fontSize: 13, marginBottom: 16 }}>{CO.name} als Buyer · 8 Supplier · 2024</p>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 12, marginBottom: 16 }}>
      <Stat label="Scope 3" value="1,247t" icon={Globe} color="#10b981" /><Stat label="Abdeckung" value="75%" sub="6/8 connected" icon={Link2} />
      <Stat label="Qualität" value="71%" icon={Shield} /><Stat label="Trend" value="-4.8%" sub="YoY" icon={TrendingDown} color="#10b981" />
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 12 }}>
      <Card><h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Scope 3 nach Kategorie</h3><ResponsiveContainer width="100%" height={200}><BarChart data={S3BARS.slice(0, 7)}><XAxis dataKey="cat" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} /><Tooltip formatter={v => `${v} tCO₂e`} /><Bar dataKey="value" radius={[4, 4, 0, 0]}>{S3BARS.slice(0, 7).map((e, i) => <Cell key={i} fill={e.q === "verified" ? T.ok : e.q === "estimated" ? T.warn : T.err} />)}</Bar></BarChart></ResponsiveContainer></Card>
      <Card><h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Top Emitters</h3>{SUPPLIERS.slice(0, 5).map((s, i) => <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: i < 4 ? `1px solid ${T.brd}` : "none" }}><div><div style={{ fontSize: 13, fontWeight: 500 }}>{s.name}</div><div style={{ fontSize: 11, color: T.txL }}>{s.spend}</div></div><div style={{ textAlign: "right" }}><div style={{ fontWeight: 600 }}>{s.co2e}t</div><Badge v={s.q}>{s.q}</Badge></div></div>)}</Card>
    </div>
  </div>
);

// ═══ SCREEN: AI Buyer Upload (CSV-aware) ═══
const BUpload = () => {
  const [phase, setPhase] = useState(0);
  const mappings = [
    { orig: "Kreditor", mapped: "Supplier Name", conf: 99, preview: "Stahl Müller AG" },
    { orig: "Kred.-Nr.", mapped: "Supplier ID", conf: 92, preview: "K-10042" },
    { orig: "Netto CHF", mapped: "Spend Amount", conf: 97, preview: "2'100'000" },
    { orig: "Währung", mapped: "Currency", conf: 99, preview: "CHF" },
    { orig: "WG-Code", mapped: "Product Category", conf: 85, preview: "RM-Steel" },
    { orig: "NACE", mapped: "NACE Code", conf: 96, preview: "24.10" },
    { orig: "Land", mapped: "Country", conf: 98, preview: "CH" },
    { orig: "Ort", mapped: "City", conf: 94, preview: "Schaffhausen" },
    { orig: "Jahr", mapped: "Year", conf: 99, preview: "2024" },
  ];
  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>AI Data Import — Procurement</h1>
      {phase === 0 && <Card onClick={() => setPhase(1)} style={{ maxWidth: 550, margin: "0 auto", textAlign: "center", padding: 36, border: `2px dashed ${T.brd}`, cursor: "pointer" }}><Upload size={36} color={T.txL} style={{ margin: "0 auto 12px" }} /><h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>Datei hierher ziehen</h3><p style={{ fontSize: 13, color: T.txL }}>CSV, Excel — beliebiges Format.<br /><strong>Tipp:</strong> <code>mueller_metallbau_lieferanten_2024.csv</code></p></Card>}
      {phase === 1 && (
        <Card>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}><Zap size={20} color={T.pri} /><div><div style={{ fontWeight: 600 }}>mueller_metallbau_lieferanten_2024.csv</div><div style={{ fontSize: 12, color: T.txL }}>12 Zeilen · 9 Spalten · 2.3 Sek.</div></div><Badge v="verified">98% Confidence</Badge></div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, marginBottom: 14 }}>
            <thead><tr style={{ background: T.gray }}>{["Ihre Spalte", "", "CarbonLink Feld", "Conf.", "Vorschau"].map(h => <th key={h} style={{ padding: "7px 8px", textAlign: "left", fontWeight: 600, color: T.txL, fontSize: 11 }}>{h}</th>)}</tr></thead>
            <tbody>{mappings.map((r, i) => (
              <tr key={i} style={{ borderBottom: `1px solid ${T.brd}` }}><td style={{ padding: "7px 8px", fontWeight: 500 }}>{r.orig}</td><td><ArrowRight size={12} color={T.txL} /></td>
              <td style={{ padding: "7px 8px" }}><select defaultValue={r.mapped} style={{ padding: "3px 6px", borderRadius: 4, border: `1px solid ${T.brd}`, fontSize: 12, background: r.conf >= 90 ? "#dcfce7" : "#fef9c3" }}><option>{r.mapped}</option></select></td>
              <td style={{ padding: "7px 8px", fontWeight: 600, color: r.conf >= 90 ? T.ok : T.warn }}>{r.conf}%</td><td style={{ padding: "7px 8px", color: T.txL }}>{r.preview}</td></tr>
            ))}</tbody>
          </table>
          <div style={{ display: "flex", justifyContent: "space-between" }}><Btn onClick={() => setPhase(0)}>← Andere Datei</Btn><Btn primary onClick={() => setPhase(2)}>12 Lieferanten importieren →</Btn></div>
        </Card>
      )}
      {phase === 2 && <Card style={{ textAlign: "center", padding: 36 }}><CheckCircle2 size={44} color={T.ok} style={{ margin: "0 auto 12px" }} /><h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Import erfolgreich!</h2><p style={{ color: T.txL, fontSize: 13, marginBottom: 12 }}>12 Lieferanten · 5 auf CarbonLink gefunden · NACE→Scope 3 auto-zugeordnet</p><div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 16 }}><Badge v="connected">5 Connected</Badge><Badge v="invited">4 Eingeladen</Badge><Badge v="estimated">3 EEIO</Badge></div><Btn primary>→ Zum Dashboard</Btn></Card>}
    </div>
  );
};

// ═══ SCREEN: Coverage (with hover tooltips) ═══
const BCoverage = () => {
  const [hover, setHover] = useState(null);
  const cats = [
    { cat: "Cat 1: Purchased Goods", total: 680, v: 520, e: 110, p: 50, m: 0 },
    { cat: "Cat 4: Upstream Transport", total: 156, v: 89, e: 67, p: 0, m: 0 },
    { cat: "Cat 2: Capital Goods", total: 145, v: 145, e: 0, p: 0, m: 0 },
    { cat: "Cat 6: Business Travel", total: 67, v: 0, e: 42, p: 25, m: 0 },
    { cat: "Cat 7: Commuting", total: 52, v: 0, e: 0, p: 52, m: 0 },
    { cat: "Cat 5: Waste", total: 38, v: 38, e: 0, p: 0, m: 0 },
  ];
  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>Scope 3 Coverage Map</h1>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 10, marginBottom: 16 }}>
        {[{ l: "Verified", p: 52, c: T.ok, n: 4 }, { l: "Estimated", p: 23, c: T.warn, n: 3 }, { l: "Pending", p: 15, c: "#f97316", n: 2 }, { l: "Missing", p: 10, c: T.err, n: 1 }].map(c => (
          <Card key={c.l}><div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 6 }}><span style={{ width: 12, height: 12, borderRadius: 3, background: c.c }} /><span style={{ fontSize: 12, fontWeight: 600 }}>{c.l}</span></div><div style={{ fontSize: 24, fontWeight: 700 }}>{c.p}%</div><div style={{ fontSize: 11, color: T.txL }}>{c.n} Supplier</div></Card>
        ))}
      </div>
      <Card>
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>Coverage nach Kategorie</h3>
        {cats.map((c, i) => {
          const pv = (c.v / c.total * 100).toFixed(0);
          const pe = (c.e / c.total * 100).toFixed(0);
          const pp = (c.p / c.total * 100).toFixed(0);
          return (
            <div key={i} style={{ marginBottom: 14, position: "relative" }} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                <span style={{ fontSize: 13, fontWeight: 500 }}>{c.cat}</span>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{c.total} tCO₂e</span>
              </div>
              <div style={{ display: "flex", height: 14, borderRadius: 7, overflow: "hidden", background: T.gray, cursor: "pointer" }}>
                <div style={{ width: `${pv}%`, background: T.ok, transition: "width 0.3s" }} />
                <div style={{ width: `${pe}%`, background: T.warn }} />
                <div style={{ width: `${pp}%`, background: "#f97316" }} />
              </div>
              {hover === i && (
                <div style={{ position: "absolute", top: -8, right: 0, background: T.tx, color: "#fff", padding: "8px 12px", borderRadius: 8, fontSize: 11, zIndex: 9, boxShadow: "0 4px 12px rgba(0,0,0,0.2)", lineHeight: 1.8 }}>
                  <div>✅ Verified: {pv}% ({c.v}t)</div>
                  <div>🟡 Estimated: {pe}% ({c.e}t)</div>
                  <div>🟠 Pending: {pp}% ({c.p}t)</div>
                </div>
              )}
            </div>
          );
        })}
      </Card>
    </div>
  );
};

// ═══ SCREEN: Supplier Comparison (with methodology info) ═══
const BSuppliers = () => (
  <div>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
      <h1 style={{ fontSize: 22, fontWeight: 700 }}>Supplier Vergleich</h1>
      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        <InfoTip text={"Allokierte Emissionen = Supplier Scope 1+2 × (Ihr Spend / Supplier Revenue). Methode: Revenue-based (GHG Protocol). Quality basiert auf Supplier-Datenquelle (verified = primär, estimated = EEIO, pending = keine Daten)."} />
        <span style={{ fontSize: 12, color: T.txL }}>Methodik</span>
      </div>
    </div>
    <Card>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
        <thead><tr style={{ borderBottom: `2px solid ${T.brd}` }}>
          {["Supplier", "NACE", "Spend", "Allokiert (tCO₂e)", "Qualität", "Coverage", "Status"].map(h => <th key={h} style={{ textAlign: "left", padding: "8px 6px", color: T.txL, fontWeight: 600, fontSize: 11, textTransform: "uppercase" }}>{h}</th>)}
        </tr></thead>
        <tbody>{SUPPLIERS.map((s, i) => (
          <tr key={i} style={{ borderBottom: `1px solid ${T.brd}` }}>
            <td style={{ padding: "8px 6px", fontWeight: 500 }}>{s.name}</td>
            <td style={{ padding: "8px 6px", color: T.txL }}>{s.nace}</td>
            <td style={{ padding: "8px 6px" }}>{s.spend}</td>
            <td style={{ padding: "8px 6px", fontWeight: 600 }}>{s.co2e}</td>
            <td style={{ padding: "8px 6px" }}><QDot q={s.q} />{s.q}</td>
            <td style={{ padding: "8px 6px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 5 }}><div style={{ width: 50, height: 5, borderRadius: 3, background: T.gray, overflow: "hidden" }}><div style={{ width: `${s.cov}%`, height: "100%", background: s.cov > 80 ? T.ok : s.cov > 50 ? T.warn : T.err }} /></div><span style={{ fontSize: 10 }}>{s.cov}%</span></div>
            </td>
            <td style={{ padding: "8px 6px" }}><Badge v={s.status}>{s.status}</Badge></td>
          </tr>
        ))}</tbody>
      </table>
    </Card>
  </div>
);

// ═══ SCREEN: Allocation (with PCF explanation + manual override) ═══
const BAllocation = () => {
  const [overrideRow, setOverrideRow] = useState(null);
  const rows = [
    { name: "Stahl Müller AG", cat: "Cat 1 (NACE 24→Cat 1)", method: "Revenue", share: "CHF 2.1M / 18M = 11.7%", result: 312 },
    { name: "Thyssenkrupp CH", cat: "Cat 1 (NACE 24→Cat 1)", method: "Revenue", share: "CHF 1.4M / 42M = 3.3%", result: 208 },
    { name: "Logistik Weber", cat: "Cat 4 (NACE 49→Cat 4)", method: "Physical", share: "1'200t / 8'500t = 14.1%", result: 89 },
    { name: "Reisebüro Schmid", cat: "Cat 6 (NACE 79→Cat 6)", method: "Revenue", share: "CHF 95K / 2.8M = 3.4%", result: 42 },
    { name: "Entsorgung Zürich", cat: "Cat 5 (NACE 38→Cat 5)", method: "Physical", share: "85t / 12'000t = 0.7%", result: 38 },
  ];
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Allocation Settings</h1>
        <InfoTip text={"Allokationsmethoden (GHG Protocol):\n\n• Revenue-based: Ihr Spend ÷ Supplier Revenue × Supplier Scope 1+2\n• Physical: Ihre Menge ÷ Supplier Gesamtproduktion × Scope 1+2\n• PCF (Product Carbon Footprint): CO₂e pro Produkteinheit × eingekaufte Menge — genaueste Methode, erfordert Supplier-Daten"} />
      </div>
      <p style={{ color: T.txL, fontSize: 13, marginBottom: 16 }}>NACE→Scope 3 Zuordnung automatisch. Methode und Werte manuell anpassbar.</p>
      <Card>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
          <thead><tr style={{ borderBottom: `2px solid ${T.brd}` }}>
            {["Supplier", "Scope 3 Kat.", "Methode", "Berechnung", "tCO₂e", ""].map(h => <th key={h} style={{ textAlign: "left", padding: "8px 6px", color: T.txL, fontWeight: 600, fontSize: 11, textTransform: "uppercase" }}>{h}</th>)}
          </tr></thead>
          <tbody>{rows.map((r, i) => (
            <tr key={i} style={{ borderBottom: `1px solid ${T.brd}`, background: overrideRow === i ? T.priL : "transparent" }}>
              <td style={{ padding: "8px 6px", fontWeight: 500 }}>{r.name}</td>
              <td style={{ padding: "8px 6px", fontSize: 11 }}>{r.cat}</td>
              <td style={{ padding: "8px 6px" }}>
                <select defaultValue={r.method} style={{ padding: "3px 6px", borderRadius: 4, border: `1px solid ${T.brd}`, fontSize: 12 }}>
                  <option value="Revenue">Revenue-based</option><option value="Physical">Physical</option><option value="PCF">PCF (Product Carbon Footprint)</option>
                </select>
              </td>
              <td style={{ padding: "8px 6px", fontSize: 11, color: T.txL }}>{r.share}</td>
              <td style={{ padding: "8px 6px", fontWeight: 700 }}>
                {overrideRow === i ? <input defaultValue={r.result} style={{ width: 60, padding: "3px 6px", borderRadius: 4, border: `1px solid ${T.pri}`, fontSize: 12, fontWeight: 700 }} /> : r.result}
              </td>
              <td style={{ padding: "8px 6px" }}>
                {overrideRow === i ? <Btn small primary onClick={() => setOverrideRow(null)}><Save size={12} /> Save</Btn> : <Btn small onClick={() => setOverrideRow(i)}><Edit3 size={12} /> Override</Btn>}
              </td>
            </tr>
          ))}</tbody>
        </table>
      </Card>
    </div>
  );
};

// ═══ SCREEN: Report Generator ═══
const BReport = () => (
  <div>
    <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>Report Generator</h1>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
      {[{ s: "CSRD / ESRS E1", d: "EU-Pflicht. Scopes 1–3, Targets.", f: "PDF + XBRL" }, { s: "CDP Climate", d: "Investor-focused. C1–C12.", f: "XML + PDF" }, { s: "GRI 305", d: "305-1 bis 305-5.", f: "PDF" }, { s: "Swiss OR 964", d: "Art. 964a–c. CH-konform.", f: "PDF" }].map((r, i) => (
        <Card key={i} hover onClick={() => {}}><div style={{ display: "flex", justifyContent: "space-between" }}><div><h3 style={{ fontWeight: 700, fontSize: 14, marginBottom: 3 }}>{r.s}</h3><p style={{ fontSize: 12, color: T.txL, marginBottom: 6 }}>{r.d}</p><Badge>{r.f}</Badge></div><FileText size={22} color={T.pri} /></div></Card>
      ))}
    </div>
    <Card>
      <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Einstellungen</h3>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <div><label style={{ fontSize: 11, color: T.txL, display: "block", marginBottom: 3 }}>Consolidation Approach <InfoTip text={"GHG Protocol definiert 3 Ansätze:\n• Operational Control: 100% der operativ kontrollierten Betriebe (häufigste Wahl)\n• Equity Share: Proportional zum Eigentumsanteil (z.B. 50% bei JV)\n• Financial Control: Folgt Bilanzierungslogik"} /></label><select style={{ width: "100%", padding: "7px 10px", borderRadius: 6, border: `1px solid ${T.brd}`, fontSize: 13 }}><option>Operational Control</option><option>Equity Share</option><option>Financial Control</option></select></div>
        <div><label style={{ fontSize: 11, color: T.txL, display: "block", marginBottom: 3 }}>Schätzungen einschliessen?</label><select style={{ width: "100%", padding: "7px 10px", borderRadius: 6, border: `1px solid ${T.brd}`, fontSize: 13 }}><option>Ja (mit Unsicherheitsband)</option><option>Nur verifizierte</option></select></div>
      </div>
      <div style={{ marginTop: 14 }}><Btn primary><FileText size={14} /> Report generieren</Btn></div>
    </Card>
  </div>
);

// ═══ SCREEN: Connections (with search, invite, campaigns) ═══
const Connections = () => {
  const [tab, setTab] = useState("Aktive");
  const [searchQ, setSearchQ] = useState("");
  const tabs = ["Aktive", "Eingehend", "Ausgehend", "Kampagnen"];
  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>Connections Hub</h1>
      <div style={{ display: "flex", gap: 2, borderBottom: `2px solid ${T.brd}`, marginBottom: 16 }}>{tabs.map(t => <button key={t} onClick={() => setTab(t)} style={{ padding: "8px 16px", border: "none", background: "none", fontWeight: 600, fontSize: 13, color: tab === t ? T.pri : T.txL, borderBottom: tab === t ? `2px solid ${T.pri}` : "2px solid transparent", marginBottom: -2, cursor: "pointer" }}>{t}</button>)}</div>

      {tab === "Aktive" && SUPPLIERS.filter(s => s.status === "connected").map((s, i) => (
        <Card key={i} style={{ marginBottom: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}><Building2 size={18} color={T.txL} /><div><div style={{ fontWeight: 600, fontSize: 13 }}>{s.name}</div><div style={{ fontSize: 11, color: T.txL }}>NACE {s.nace} · {s.spend}</div></div></div>
            <div style={{ display: "flex", gap: 6 }}><Badge v="connected">Verbunden</Badge><Btn small>Disconnect</Btn></div>
          </div>
        </Card>
      ))}

      {tab === "Eingehend" && <Card style={{ textAlign: "center", padding: 30 }}><Bell size={28} color={T.txL} style={{ margin: "0 auto 10px" }} /><p style={{ color: T.txL, fontSize: 13 }}>Keine offenen eingehenden Anfragen</p></Card>}

      {tab === "Ausgehend" && (
        <div>
          <Card style={{ marginBottom: 12 }}>
            <h3 style={{ fontWeight: 600, fontSize: 14, marginBottom: 10 }}>Unternehmen suchen & einladen</h3>
            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
              <div style={{ flex: 1, position: "relative" }}>
                <Search size={16} color={T.txL} style={{ position: "absolute", left: 10, top: 9 }} />
                <input value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="Name, UID, oder NACE-Code suchen..." style={{ width: "100%", padding: "8px 10px 8px 32px", borderRadius: 8, border: `1px solid ${T.brd}`, fontSize: 13, boxSizing: "border-box" }} />
              </div>
              <Btn primary small><Search size={14} /> Suchen</Btn>
            </div>
            {searchQ && (
              <div style={{ background: T.gray, borderRadius: 8, padding: 10 }}>
                <div style={{ fontSize: 11, color: T.txL, marginBottom: 6 }}>Ergebnisse für "{searchQ}":</div>
                {[{ name: "Schrauben Keller AG", nace: "25.94", loc: "St. Gallen" }, { name: "Hydraulik Partner AG", nace: "28.12", loc: "Feldkirch, AT" }].map((r, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: i === 0 ? `1px solid ${T.brd}` : "none" }}>
                    <div><div style={{ fontWeight: 500, fontSize: 13 }}>{r.name}</div><div style={{ fontSize: 11, color: T.txL }}>NACE {r.nace} · {r.loc}</div></div>
                    <Btn small primary><Send size={12} /> Anfrage senden</Btn>
                  </div>
                ))}
              </div>
            )}
          </Card>
          <Card>
            <h3 style={{ fontWeight: 600, fontSize: 14, marginBottom: 10 }}>Per E-Mail einladen (nicht auf CarbonLink)</h3>
            <div style={{ display: "flex", gap: 8 }}>
              <input placeholder="firma@beispiel.ch" style={{ flex: 1, padding: "8px 10px", borderRadius: 8, border: `1px solid ${T.brd}`, fontSize: 13 }} />
              <Btn primary small><Mail size={14} /> Einladen</Btn>
            </div>
            <p style={{ fontSize: 11, color: T.txL, marginTop: 6 }}>Unternehmen erhält eine Einladungsmail mit Link zur kostenlosen Registrierung.</p>
          </Card>
          <div style={{ marginTop: 12 }}>
            {SUPPLIERS.filter(s => s.status === "invited").map((s, i) => (
              <Card key={i} style={{ marginBottom: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div><div style={{ fontWeight: 500, fontSize: 13 }}>{s.name}</div><div style={{ fontSize: 11, color: T.txL }}>Eingeladen am 12.01.2025</div></div>
                  <div style={{ display: "flex", gap: 6 }}><Badge v="invited">Ausstehend</Badge><Btn small><Send size={12} /> Erneut senden</Btn></div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "Kampagnen" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
            <p style={{ fontSize: 13, color: T.txL }}>Kampagnen senden Bulk-Einladungen an Gruppen von Suppliern — z.B. alle Lieferanten aus einer CSV-Liste.</p>
            <Btn primary small><Plus size={14} /> Neue Kampagne</Btn>
          </div>
          <Card>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}><span style={{ fontWeight: 600 }}>Kampagne "Zulieferer Q1 2025"</span><Badge v="new">Aktiv</Badge></div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 10, marginTop: 10 }}>
              {[{ l: "Eingeladen", v: 10 }, { l: "Registriert", v: 6 }, { l: "Verbunden", v: 4 }, { l: "Konversion", v: "40%" }].map(s => <div key={s.l} style={{ textAlign: "center", background: T.gray, borderRadius: 6, padding: 8 }}><div style={{ fontSize: 18, fontWeight: 700 }}>{s.v}</div><div style={{ fontSize: 11, color: T.txL }}>{s.l}</div></div>)}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

// ═══ SCREEN: Team ═══
const Team = () => (
  <div>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}><h1 style={{ fontSize: 22, fontWeight: 700 }}>Team Management</h1><Btn primary small><Plus size={14} /> Einladen</Btn></div>
    <Card>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
        <thead><tr style={{ borderBottom: `2px solid ${T.brd}` }}>{["Name", "Email", "Rolle", "Status", ""].map(h => <th key={h} style={{ textAlign: "left", padding: "8px 6px", color: T.txL, fontWeight: 600, fontSize: 11, textTransform: "uppercase" }}>{h}</th>)}</tr></thead>
        <tbody>{[
          { n: "Thomas Müller", e: "t.mueller@mueller-metall.ch", r: "Admin", s: "active" },
          { n: "Sarah Weber", e: "s.weber@mueller-metall.ch", r: "Editor", s: "active" },
          { n: "Marco Bianchi", e: "m.bianchi@mueller-metall.ch", r: "Viewer", s: "active" },
          { n: "Ernst & Young", e: "audit@ey.com", r: "Auditor", s: "pending" },
        ].map((m, i) => (
          <tr key={i} style={{ borderBottom: `1px solid ${T.brd}` }}>
            <td style={{ padding: "8px 6px", fontWeight: 500 }}>{m.n}</td><td style={{ padding: "8px 6px", color: T.txL }}>{m.e}</td>
            <td style={{ padding: "8px 6px" }}><select defaultValue={m.r} style={{ padding: "3px 6px", borderRadius: 4, border: `1px solid ${T.brd}`, fontSize: 12 }}><option>Admin</option><option>Editor</option><option>Viewer</option><option>Auditor</option></select></td>
            <td style={{ padding: "8px 6px" }}><Badge v={m.s === "active" ? "verified" : "pending"}>{m.s}</Badge></td>
            <td style={{ padding: "8px 6px" }}><Btn small disabled={m.r === "Admin"}>Entfernen</Btn></td>
          </tr>
        ))}</tbody>
      </table>
    </Card>
  </div>
);

// ═══ SCREEN: Account & Profile Settings ═══
const Account = () => {
  const [tab, setTab] = useState("Profil");
  const tabs = ["Profil", "Organisation", "Sicherheit", "Abonnement", "Benachrichtigungen", "API Keys"];
  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>Konto & Einstellungen</h1>
      <div style={{ display: "flex", gap: 2, borderBottom: `2px solid ${T.brd}`, marginBottom: 16 }}>{tabs.map(t => <button key={t} onClick={() => setTab(t)} style={{ padding: "8px 14px", border: "none", background: "none", fontWeight: 600, fontSize: 12, color: tab === t ? T.pri : T.txL, borderBottom: tab === t ? `2px solid ${T.pri}` : "2px solid transparent", marginBottom: -2, cursor: "pointer" }}>{t}</button>)}</div>

      {tab === "Profil" && (
        <Card>
          <h3 style={{ fontWeight: 600, marginBottom: 12 }}>Persönliches Profil</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {[{ l: "Vorname", v: "Thomas" }, { l: "Nachname", v: "Müller" }, { l: "E-Mail", v: "t.mueller@mueller-metall.ch" }, { l: "Telefon", v: "+41 52 234 56 78" }, { l: "Sprache", v: "Deutsch", type: "select" }, { l: "Position", v: "Geschäftsführer" }].map(f => (
              <div key={f.l}><label style={{ fontSize: 11, color: T.txL, display: "block", marginBottom: 3 }}>{f.l}</label>
                {f.type === "select" ? <select defaultValue={f.v} style={{ width: "100%", padding: "7px 10px", borderRadius: 6, border: `1px solid ${T.brd}`, fontSize: 13 }}><option>Deutsch</option><option>English</option><option>Français</option></select>
                : <input defaultValue={f.v} style={{ width: "100%", padding: "7px 10px", borderRadius: 6, border: `1px solid ${T.brd}`, fontSize: 13, boxSizing: "border-box" }} />}
              </div>
            ))}
          </div>
          <div style={{ marginTop: 14 }}><Btn primary><Save size={14} /> Speichern</Btn></div>
        </Card>
      )}

      {tab === "Organisation" && (
        <Card>
          <h3 style={{ fontWeight: 600, marginBottom: 12 }}>Unternehmensprofil</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {[{ l: "Firmenname", v: CO.name }, { l: "UID", v: "CHE-123.456.789" }, { l: "NACE-Code", v: "25.11" }, { l: "Mitarbeiter", v: "85" }, { l: "Standort", v: "Winterthur, CH" }, { l: "Branche", v: "Metallbau" }, { l: "Umsatz (CHF)", v: "12'000'000" }, { l: "Website", v: "www.mueller-metall.ch" }].map(f => (
              <div key={f.l}><label style={{ fontSize: 11, color: T.txL, display: "block", marginBottom: 3 }}>{f.l}</label><input defaultValue={f.v} style={{ width: "100%", padding: "7px 10px", borderRadius: 6, border: `1px solid ${T.brd}`, fontSize: 13, boxSizing: "border-box" }} /></div>
            ))}
          </div>
          <div style={{ marginTop: 14 }}><Btn primary><Save size={14} /> Speichern</Btn></div>
        </Card>
      )}

      {tab === "Sicherheit" && (
        <Card>
          <h3 style={{ fontWeight: 600, marginBottom: 12 }}>Sicherheitseinstellungen</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 12, background: T.gray, borderRadius: 8 }}><div><div style={{ fontWeight: 600, fontSize: 13 }}>Passwort ändern</div><div style={{ fontSize: 12, color: T.txL }}>Zuletzt geändert: 15.01.2025</div></div><Btn small><Lock size={14} /> Ändern</Btn></div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 12, background: T.gray, borderRadius: 8 }}><div><div style={{ fontWeight: 600, fontSize: 13 }}>Zwei-Faktor-Authentifizierung</div><div style={{ fontSize: 12, color: T.txL }}>Zusätzliche Sicherheitsebene</div></div><Btn small primary><Shield size={14} /> Aktivieren</Btn></div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 12, background: T.gray, borderRadius: 8 }}><div><div style={{ fontWeight: 600, fontSize: 13 }}>Aktive Sitzungen</div><div style={{ fontSize: 12, color: T.txL }}>2 aktive Geräte</div></div><Btn small>Alle abmelden</Btn></div>
          </div>
        </Card>
      )}

      {tab === "Abonnement" && (
        <Card>
          <h3 style={{ fontWeight: 600, marginBottom: 12 }}>Abonnement</h3>
          <div style={{ background: T.priL, borderRadius: 8, padding: 14, marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div><div style={{ fontWeight: 700, color: T.pri }}>Supplier Pro + Buyer Starter</div><div style={{ fontSize: 12, color: T.txL }}>Dual-Role · Bis zu 100 Supplier-Verbindungen</div></div>
            <Badge v="verified">Aktiv</Badge>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, fontSize: 13 }}>
            <div style={{ padding: 10, background: T.gray, borderRadius: 6 }}><div style={{ color: T.txL, fontSize: 11 }}>Nächste Rechnung</div><div style={{ fontWeight: 600 }}>01.03.2025 · CHF 199/mo</div></div>
            <div style={{ padding: 10, background: T.gray, borderRadius: 6 }}><div style={{ color: T.txL, fontSize: 11 }}>Zahlungsmethode</div><div style={{ fontWeight: 600 }}>Visa ····4242 (via Stripe)</div></div>
          </div>
          <div style={{ marginTop: 12, display: "flex", gap: 8 }}><Btn small><CreditCard size={14} /> Zahlung ändern</Btn><Btn small>Plan upgraden</Btn></div>
        </Card>
      )}

      {tab === "Benachrichtigungen" && (
        <Card>
          <h3 style={{ fontWeight: 600, marginBottom: 12 }}>Benachrichtigungen</h3>
          {[{ l: "Neue Verbindungsanfragen", on: true }, { l: "Supplier hat Daten aktualisiert", on: true }, { l: "Report bereit zum Download", on: true }, { l: "CSRD Readiness Updates", on: false }, { l: "Wöchentlicher Zusammenfassung", on: false }].map((n, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${T.brd}` }}>
              <span style={{ fontSize: 13 }}>{n.l}</span>
              <div onClick={() => {}} style={{ width: 42, height: 22, borderRadius: 11, background: n.on ? T.ok : T.brd, cursor: "pointer", position: "relative", transition: "all 0.2s" }}>
                <div style={{ width: 18, height: 18, borderRadius: 9, background: "#fff", position: "absolute", top: 2, left: n.on ? 22 : 2, transition: "all 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
              </div>
            </div>
          ))}
        </Card>
      )}

      {tab === "API Keys" && (
        <Card>
          <h3 style={{ fontWeight: 600, marginBottom: 12 }}>API Keys</h3>
          <p style={{ fontSize: 13, color: T.txL, marginBottom: 12 }}>REST API Keys für ERP-Integration (SAP, etc.)</p>
          <div style={{ background: T.gray, borderRadius: 8, padding: 12, display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div><div style={{ fontWeight: 500, fontSize: 13 }}>Production Key</div><code style={{ fontSize: 12, color: T.txL }}>cl_live_sk_••••••••••••mK4x</code></div>
            <div style={{ display: "flex", gap: 6 }}><Btn small><Eye size={12} /> Anzeigen</Btn><Btn small>Erneuern</Btn></div>
          </div>
          <Btn small primary><Plus size={14} /> Neuen Key erstellen</Btn>
          <p style={{ fontSize: 11, color: T.txL, marginTop: 10 }}>Docs: <a href="#" style={{ color: T.pri }}>api.carbonlink.ch/docs</a> · OpenAPI 3.1 Spec verfügbar.</p>
        </Card>
      )}
    </div>
  );
};

// ═══ MAIN APP ═══
export default function App() {
  const [screen, setScreen] = useState("s-dashboard");
  const [role, setRole] = useState("supplier");

  const screens = {
    "s-onboard": <SOnboard go={setScreen} />, "s-wizard": <SWizard go={setScreen} />, "s-upload": <SUpload go={setScreen} />,
    "s-profile": <SProfile />, "s-dashboard": <SDash />, "s-insights": <SInsights go={setScreen} />, "s-inventory": <SInventory />,
    "b-dashboard": <BDash />, "b-upload": <BUpload />, "b-coverage": <BCoverage />,
    "b-suppliers": <BSuppliers />, "b-allocation": <BAllocation />, "b-report": <BReport />,
    "connections": <Connections />, "team": <Team />, "account": <Account />,
  };

  return (
    <div style={{ display: "flex", fontFamily: "'DM Sans', 'Segoe UI', sans-serif", background: T.bg, minHeight: "100vh", color: T.tx }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      <Sidebar screen={screen} setScreen={setScreen} role={role} setRole={setRole} />
      <div style={{ flex: 1, padding: "20px 24px", overflowY: "auto", maxHeight: "100vh" }}>{screens[screen]}</div>
    </div>
  );
}
