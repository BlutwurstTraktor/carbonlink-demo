import { useState, useEffect, useMemo, useCallback } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import {
  Building2, Upload, Wand2, BarChart3, FileText, Users, Link2, Settings, ChevronRight,
  CheckCircle2, AlertCircle, Clock, ArrowRight, Info, Edit3, Eye, Shield, Zap, Target,
  TrendingDown, Award, Globe, ArrowUpDown, Leaf, Factory, Truck, Plane, Trash2,
  ShoppingCart, Plus, Search, Bell, X, ChevronDown, ChevronUp, Star, Save,
  User, Mail, Lock, CreditCard, LogOut, HelpCircle, ExternalLink, Send, Filter, Minus
} from "lucide-react";

const T = {
  bg: "#f8fafb", card: "#fff", pri: "#0f766e", priL: "#ccfbf1",
  sec: "#0ea5e9", acc: "#8b5cf6", tx: "#1e293b", txL: "#64748b",
  brd: "#e2e8f0", ok: "#10b981", warn: "#f59e0b", err: "#ef4444",
  g1: "#0f766e", g2: "#0ea5e9", gray: "#f1f5f9",
};

// Demo-Daten: zentrales Modell in src/data.js (Single Source of Truth).
import {
  CO, EF, BASE, calc, R, AGG, INDUSTRIES, SUPPLIERS,
  S3CATS, S3TOTAL, S3BARS, S3QUALITY, PIE, TOTAL, YOY, YOY_DELTA,
  ALLOC, TARGET_2030, TARGETS_DATA, INITIATIVES, TOUR, TOUR_SEEN_KEY,
} from "./data.js";

// UI Primitives
const Badge = ({ children, v = "default" }) => {
  const s = { verified: { b: "#dcfce7", c: "#166534" }, estimated: { b: "#fef9c3", c: "#854d0e" }, pending: { b: "#fee2e2", c: "#991b1b" }, connected: { b: "#dbeafe", c: "#1e40af" }, invited: { b: "#f3e8ff", c: "#6b21a8" }, default: { b: "#f1f5f9", c: "#475569" }, new: { b: T.priL, c: T.pri } }[v] || { b: "#f1f5f9", c: "#475569" };
  return <span style={{ padding: "2px 10px", borderRadius: 99, fontSize: 11, fontWeight: 600, background: s.b, color: s.c, display: "inline-flex", alignItems: "center" }}>{children}</span>;
};
const Card = ({ children, style, onClick, ...rest }) => (
  <div {...rest} onClick={onClick} style={{ background: T.card, borderRadius: 12, border: `1px solid ${T.brd}`, padding: 20, boxShadow: "0 1px 3px rgba(0,0,0,0.04)", cursor: onClick ? "pointer" : "default", transition: "all 0.15s", ...style }}
    onMouseEnter={e => { if (onClick) { e.currentTarget.style.borderColor = T.pri; e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.08)"; } }}
    onMouseLeave={e => { e.currentTarget.style.borderColor = T.brd; e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.04)"; }}>{children}</div>
);
const Btn = ({ children, primary, small, onClick, disabled, style: s }) => (
  <button disabled={disabled} onClick={onClick} style={{ padding: small ? "6px 14px" : "10px 20px", borderRadius: 8, border: primary ? "none" : `1px solid ${T.brd}`, background: primary ? `linear-gradient(135deg, ${T.g1}, ${T.g2})` : "#fff", color: primary ? "#fff" : T.tx, fontWeight: 600, fontSize: small ? 12 : 13, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : 1, display: "inline-flex", alignItems: "center", gap: 6, transition: "all 0.15s", ...s }}>{children}</button>
);
const Stat = ({ label, value, sub, icon: Icon, color }) => (
  <Card><div style={{ display: "flex", justifyContent: "space-between" }}><div><div style={{ fontSize: 11, color: T.txL, marginBottom: 4, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</div><div style={{ fontSize: 26, fontWeight: 700 }}>{value}</div>{sub && <div style={{ fontSize: 12, color: T.txL, marginTop: 2 }}>{sub}</div>}</div>{Icon && <div style={{ width: 38, height: 38, borderRadius: 10, background: color || T.priL, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon size={18} color={color ? "#fff" : T.pri} /></div>}</div></Card>
);
const QDot = ({ q }) => <span style={{ width: 8, height: 8, borderRadius: 4, background: q === "verified" ? T.ok : q === "estimated" ? T.warn : T.err, display: "inline-block", marginRight: 6 }} />;
const Tip = ({ text }) => { const [show, setShow] = useState(false); return <span style={{ position: "relative", display: "inline-flex" }} onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}><HelpCircle size={14} color={T.txL} style={{ cursor: "help" }} />{show && <div style={{ position: "absolute", bottom: 22, left: -140, width: 300, background: T.tx, color: "#fff", padding: "10px 12px", borderRadius: 8, fontSize: 11, lineHeight: 1.6, zIndex: 99, boxShadow: "0 4px 12px rgba(0,0,0,0.3)", whiteSpace: "pre-wrap" }}>{text}</div>}</span>; };
const fmt = (n) => n != null ? n.toFixed(1) : "–";

// Sidebar
const Sidebar = ({ screen, setScreen, role, setRole, startTour }) => {
  const sNav = [{ id: "s-onboard", label: "Onboarding", icon: Wand2 }, { id: "s-wizard", label: "Wizard", icon: Edit3 }, { id: "s-profile", label: "Carbon Profile", icon: Leaf }, { id: "s-dashboard", label: "Dashboard", icon: BarChart3 }, { id: "s-insights", label: "Insights", icon: Zap }, { id: "s-inventory", label: "Inventar", icon: Settings }, { id: "s-targets", label: "Ziele", icon: Target }];
  const bNav = [{ id: "b-dashboard", label: "Dashboard", icon: BarChart3 }, { id: "b-upload", label: "AI Data Import", icon: Upload }, { id: "b-coverage", label: "Scope 3 Coverage", icon: Eye }, { id: "b-suppliers", label: "Supplier Vergleich", icon: ArrowUpDown }, { id: "b-allocation", label: "Allocation", icon: Settings }, { id: "b-report", label: "Reports", icon: FileText }];
  const shNav = [{ id: "connections", label: "Connections", icon: Link2 }, { id: "team", label: "Team", icon: Users }, { id: "account", label: "Konto", icon: User }];
  const nav = role === "supplier" ? sNav : bNav;
  const NB = ({ item }) => { const a = screen === item.id; return <button onClick={() => setScreen(item.id)} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "9px 12px", borderRadius: 8, border: "none", background: a ? "rgba(255,255,255,0.1)" : "transparent", color: a ? "#fff" : "rgba(255,255,255,0.5)", fontSize: 13, fontWeight: a ? 600 : 400, cursor: "pointer", marginBottom: 1, textAlign: "left" }}><item.icon size={16} />{item.label}</button>; };
  return (
    <div style={{ width: 230, background: "#0f172a", color: "#fff", display: "flex", flexDirection: "column", height: "100vh", flexShrink: 0 }}>
      <div style={{ padding: "18px 14px 10px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}><div style={{ width: 30, height: 30, borderRadius: 8, background: `linear-gradient(135deg, ${T.g1}, ${T.g2})`, display: "flex", alignItems: "center", justifyContent: "center" }}><Leaf size={16} color="#fff" /></div><span style={{ fontSize: 16, fontWeight: 700 }}>CarbonLink</span></div>
        <div data-tour="role-toggle" style={{ display: "flex", borderRadius: 8, background: "rgba(255,255,255,0.06)", padding: 3 }}>{["supplier", "buyer"].map(r => <button key={r} onClick={() => { setRole(r); setScreen(r === "supplier" ? "s-dashboard" : "b-dashboard"); }} style={{ flex: 1, padding: "7px 0", borderRadius: 6, border: "none", fontSize: 12, fontWeight: 600, cursor: "pointer", background: role === r ? `linear-gradient(135deg, ${T.g1}, ${T.g2})` : "transparent", color: role === r ? "#fff" : "rgba(255,255,255,0.4)" }}>{r === "supplier" ? "Supplier" : "Buyer"}</button>)}</div>
      </div>
      <div style={{ padding: "6px 6px", flex: 1, overflowY: "auto" }}>
        <div style={{ fontSize: 10, fontWeight: 600, color: "rgba(255,255,255,0.25)", padding: "10px 8px 4px", textTransform: "uppercase", letterSpacing: 1 }}>{role}</div>
        {nav.map(i => <NB key={i.id} item={i} />)}
        <div style={{ fontSize: 10, fontWeight: 600, color: "rgba(255,255,255,0.25)", padding: "14px 8px 4px", textTransform: "uppercase", letterSpacing: 1 }}>Gemeinsam</div>
        {shNav.map(i => <NB key={i.id} item={i} />)}
      </div>
      <button onClick={startTour} style={{ margin: "0 14px 10px", padding: "8px 0", borderRadius: 8, border: "1px solid rgba(255,255,255,0.15)", background: "transparent", color: "rgba(255,255,255,0.6)", fontSize: 12, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}><HelpCircle size={14} /> Tour starten</button>
      <div style={{ padding: "10px 14px", borderTop: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", gap: 8, fontSize: 11, color: "rgba(255,255,255,0.35)" }}><Building2 size={14} /><div><div style={{ color: "rgba(255,255,255,0.6)", fontWeight: 500, fontSize: 12 }}>{CO.name}</div><div>Dual-Role · {CO.city}</div></div></div>
    </div>
  );
};

const SOnboard = ({ go }) => (<div style={{ maxWidth: 680, margin: "40px auto", textAlign: "center" }}><h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 6 }}>Willkommen bei CarbonLink</h1><p style={{ color: T.txL, fontSize: 14, marginBottom: 28 }}>Erstellen Sie Ihr CO₂-Profil.</p><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}><Card onClick={() => go("s-wizard")}><div style={{ padding: "20px 0" }}><Wand2 size={28} color={T.pri} style={{ margin: "0 auto 12px", display: "block" }} /><h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Geführter Wizard</h3><p style={{ fontSize: 13, color: T.txL }}>Schritt für Schritt</p><Badge v="new">~15 Min.</Badge></div></Card><Card onClick={() => go("s-upload")}><div style={{ padding: "20px 0" }}><Upload size={28} color={T.acc} style={{ margin: "0 auto 12px", display: "block" }} /><h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Daten hochladen</h3><p style={{ fontSize: 13, color: T.txL }}>CSV/Excel — KI erkennt Format</p><Badge v="new">~5 Min.</Badge></div></Card></div></div>);

// WIZARD with dynamic calcs, industry selector, custom entries, prefill
const SWizard = ({ go, forceStep }) => {
  const [step, setStep] = useState(0);
  // Erlaubt der Tour, direkt einen bestimmten Wizard-Schritt zu zeigen.
  useEffect(() => { if (forceStep != null) setStep(forceStep); }, [forceStep]);
  const [industry, setIndustry] = useState("manufacturing");
  const ind = INDUSTRIES[industry];
  // Defaults aus dem zentralen Datenmodell — identisch mit dem Inventar.
  const [combustion, setCombustion] = useState(BASE.combustion.map(i => ({ ...i })));
  const [energy, setEnergy] = useState(BASE.energy.map(i => ({ ...i })));
  const [fleet, setFleet] = useState(BASE.fleet.map(i => ({ ...i })));
  const [refrig, setRefrig] = useState(BASE.refrig.map(i => ({ ...i })));
  const [travel, setTravel] = useState(BASE.travel.map(i => ({ ...i })));
  const [waste, setWaste] = useState(BASE.waste.map(i => ({ ...i })));
  const [commute, setCommute] = useState({ ...BASE.commuting });

  const tComb = calc.combustion(combustion);
  const tEnergyLoc = calc.energyLoc(energy);
  const tEnergyMkt = calc.energyMkt(energy);
  const tFleet = calc.fleet(fleet);
  const tRefrig = calc.refrig(refrig);
  const tTravel = calc.travel(travel);
  const tWaste = calc.waste(waste);
  const tCommute = calc.commuting(commute);
  // Nur Schritte zählen, die im gewählten Industrie-Flow sichtbar sind —
  // sonst fliessen ausgeblendete Quellen in die Totals ein.
  const has = (id) => ind.steps.includes(id);
  const scope1 = (has(2) ? tComb : 0) + (has(4) ? tFleet : 0) + (has(5) ? tRefrig : 0);
  const scope2L = has(3) ? tEnergyLoc : 0;
  const scope2M = has(3) ? tEnergyMkt : 0;
  const s3Collected = (has(8) ? tTravel : 0) + (has(10) ? tWaste : 0) + (has(9) ? tCommute : 0);
  // Nicht im Wizard erhoben: Cat 1-4, 8, 9 (Buyer-Seite / EEIO / auto-abgeleitet).
  const s3Static = S3CATS.filter(c => !["Cat 5", "Cat 6", "Cat 7"].includes(c.cat)).reduce((s, c) => s + c.value, 0);

  const STEPS = [{ id: 0, label: "Industrie", icon: Factory, scope: "Setup" }, { id: 1, label: "Basisdaten", icon: Building2, scope: "Setup" }, { id: 2, label: "Verbrennung", icon: Zap, scope: "Scope 1" }, { id: 3, label: "Energie", icon: Zap, scope: "Scope 2" }, { id: 4, label: "Flotte", icon: Truck, scope: "Scope 1" }, { id: 5, label: "Kältemittel", icon: Factory, scope: "Scope 1" }, { id: 6, label: "Einkauf", icon: ShoppingCart, scope: "Scope 3" }, { id: 7, label: "Transport", icon: Truck, scope: "Scope 3" }, { id: 8, label: "Reisen", icon: Plane, scope: "Scope 3" }, { id: 9, label: "Pendler", icon: Users, scope: "Scope 3" }, { id: 10, label: "Abfall", icon: Trash2, scope: "Scope 3" }, { id: 11, label: "Review", icon: CheckCircle2, scope: "Total" }];
  const vis = STEPS.filter(s => ind.steps.includes(s.id));
  const cur = STEPS[step];
  const nextS = () => { const idx = vis.findIndex(s => s.id === step); if (idx < vis.length - 1) setStep(vis[idx + 1].id); };
  const prevS = () => { const idx = vis.findIndex(s => s.id === step); if (idx > 0) setStep(vis[idx - 1].id); };
  const upd = (list, setList, id, k, v) => setList(list.map(i => i.id === id ? { ...i, [k]: v } : i));
  const rem = (list, setList, id) => setList(list.filter(i => i.id !== id));
  const add = (list, setList, tpl) => setList([...list, { ...tpl, id: Math.max(0, ...list.map(i => i.id)) + 1 }]);
  const ResultBar = ({ label, value, sub }) => <div style={{ background: T.priL, borderRadius: 8, padding: "10px 14px", marginTop: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ fontSize: 13, fontWeight: 600, color: T.pri }}>{label}</span><div style={{ textAlign: "right" }}><span style={{ fontSize: 16, fontWeight: 700, color: T.pri }}>{fmt(value)} tCO₂e</span>{sub && <div style={{ fontSize: 11, color: T.txL }}>{sub}</div>}</div></div>;
  const EntryRow = ({ item, fields, onChange, onRemove }) => (<div style={{ background: T.gray, borderRadius: 8, padding: 12, marginBottom: 8 }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}><span style={{ fontWeight: 600, fontSize: 13 }}>{item.label || "Neu"}</span><button onClick={onRemove} style={{ background: "none", border: "none", cursor: "pointer", color: T.err }}><Minus size={14} /></button></div><div style={{ display: "grid", gridTemplateColumns: `repeat(${fields.length}, 1fr)`, gap: 10 }}>{fields.map(f => <div key={f.key}><label style={{ fontSize: 11, color: T.txL, display: "block", marginBottom: 2 }}>{f.label}</label>{f.type === "select" ? <select value={item[f.key]} onChange={e => onChange(f.key, e.target.value)} style={{ width: "100%", padding: "6px 8px", borderRadius: 6, border: `1px solid ${T.brd}`, fontSize: 12, boxSizing: "border-box" }}>{f.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select> : <input type={f.type || "text"} value={item[f.key]} onChange={e => onChange(f.key, f.type === "number" ? parseFloat(e.target.value) || 0 : e.target.value)} style={{ width: "100%", padding: "6px 8px", borderRadius: 6, border: `1px solid ${T.brd}`, fontSize: 12, boxSizing: "border-box" }} />}</div>)}</div></div>);

  return (
    <div style={{ display: "flex", gap: 20 }}>
      <div style={{ width: 180, flexShrink: 0 }}>
        <Card style={{ padding: 10 }}><div style={{ fontSize: 10, fontWeight: 600, color: T.txL, textTransform: "uppercase", letterSpacing: 0.5, padding: "4px 8px 6px" }}>Schritte</div>{vis.map(s => <button key={s.id} onClick={() => setStep(s.id)} style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "7px 8px", borderRadius: 6, border: "none", cursor: "pointer", textAlign: "left", background: step === s.id ? T.priL : "transparent", fontSize: 12, fontWeight: step === s.id ? 600 : 400, color: step === s.id ? T.pri : T.tx }}>{step === s.id ? <div style={{ width: 13, height: 13, borderRadius: 7, border: `2px solid ${T.pri}` }} /> : <div style={{ width: 13, height: 13, borderRadius: 7, border: `2px solid ${T.brd}` }} />}<span style={{ flex: 1 }}>{s.label}</span></button>)}</Card>
        <Card data-tour="wizard-totals" style={{ marginTop: 10, padding: 12 }}><div style={{ fontSize: 10, fontWeight: 600, color: T.txL, textTransform: "uppercase", marginBottom: 6 }}>Live Totals</div><div style={{ fontSize: 12 }}><div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}><span>Scope 1</span><strong>{fmt(scope1)}t</strong></div><div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}><span>S2 (Loc)</span><strong>{fmt(scope2L)}t</strong></div><div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}><span>S2 (Mkt)</span><strong>{fmt(scope2M)}t</strong></div><div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}><span>S3 (erhoben)</span><strong>{fmt(s3Collected)}t</strong></div><div style={{ borderTop: `1px solid ${T.brd}`, paddingTop: 4, marginTop: 4, display: "flex", justifyContent: "space-between" }}><span style={{ fontWeight: 600 }}>Total (Loc)</span><strong>{fmt(scope1 + scope2L + s3Collected)}t</strong></div></div></Card>
      </div>
      <div style={{ flex: 1 }}><Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}><div><h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 2 }}>{cur?.label}</h2><p style={{ color: T.txL, fontSize: 13 }}>{cur?.scope}</p></div><Badge v="new">{cur?.scope}</Badge></div>

        {step === 0 && <div>
          <div style={{ background: "#dbeafe", borderRadius: 8, padding: 12, marginBottom: 14, display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#1e40af" }}><Info size={15} />Aus Registrierung übernommen — bitte prüfen.</div>
          <div style={{ marginBottom: 12 }}><label style={{ fontSize: 12, color: T.txL, display: "block", marginBottom: 4 }}>NACE-Code</label><input defaultValue="25.11 — Herstellung von Metallkonstruktionen" style={{ width: "100%", padding: "8px 10px", borderRadius: 6, border: `1px solid ${T.brd}`, fontSize: 13, background: "#f0f9ff", boxSizing: "border-box" }} /></div>
          <div style={{ marginBottom: 12 }}><label style={{ fontSize: 12, color: T.txL, display: "block", marginBottom: 4 }}>Industrie-Typ <Tip text={"Bestimmt Wizard-Schritte, EF-Datenbanken und materielle Scope 3 Kategorien.\nBasiert auf GHG Protocol Sector Guidance."} /></label><select value={industry} onChange={e => setIndustry(e.target.value)} style={{ width: "100%", padding: "8px 10px", borderRadius: 6, border: `1px solid ${T.brd}`, fontSize: 13 }}>{Object.entries(INDUSTRIES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select><div style={{ marginTop: 6, padding: 10, background: T.gray, borderRadius: 6, fontSize: 12, color: T.txL }}><strong>{ind.label}:</strong> {ind.desc}<br /><span style={{ color: T.pri }}>→ {ind.steps.length} Schritte · Cat {ind.s3Material.join(", ")} material</span></div></div>
        </div>}

        {step === 1 && <div>
          <div style={{ background: "#dbeafe", borderRadius: 8, padding: 12, marginBottom: 14, display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#1e40af" }}><Info size={15} />Aus Registrierung — bitte prüfen.</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>{[{ l: "Firmenname", v: CO.name }, { l: "Standort", v: "Winterthur, CH" }, { l: "Mitarbeiter", v: "85" }, { l: "Umsatz (CHF)", v: "12'000'000" }, { l: "UID", v: "CHE-123.456.789" }, { l: "Gebäudefläche (m²)", v: "3'200" }].map(f => <div key={f.l}><label style={{ fontSize: 11, color: T.txL }}>{f.l}</label><input defaultValue={f.v} style={{ width: "100%", padding: "7px 10px", borderRadius: 6, border: `1px solid ${T.brd}`, fontSize: 13, background: "#f0f9ff", boxSizing: "border-box" }} /></div>)}</div>
        </div>}

        {step === 2 && <div>{combustion.map(item => <EntryRow key={item.id} item={item} onRemove={() => rem(combustion, setCombustion, item.id)} onChange={(k, v) => upd(combustion, setCombustion, item.id, k, v)} fields={[{ key: "label", label: "Bezeichnung", type: "text" }, { key: "fuel", label: "Brennstoff", type: "select", options: [{ value: "erdgas", label: "Erdgas (m³)" }, { value: "diesel", label: "Diesel (L)" }, { value: "heizoel", label: "Heizöl (L)" }] }, { key: "amount", label: "Menge/Jahr", type: "number" }]} />)}<Btn small onClick={() => add(combustion, setCombustion, { label: "", fuel: "erdgas", amount: 0 })}><Plus size={14} /> Eintrag</Btn><ResultBar label="Stationäre Verbrennung" value={tComb} /></div>}

        {step === 3 && <div>{energy.map(item => <div key={item.id} style={{ background: T.gray, borderRadius: 8, padding: 12, marginBottom: 8 }}><div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}><span style={{ fontWeight: 600, fontSize: 13 }}>{item.label}</span><button onClick={() => rem(energy, setEnergy, item.id)} style={{ background: "none", border: "none", cursor: "pointer", color: T.err }}><Minus size={14} /></button></div>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 10, marginBottom: 6 }}><div><label style={{ fontSize: 11, color: T.txL }}>Typ</label><select value={item.type} onChange={e => upd(energy, setEnergy, item.id, "type", e.target.value)} style={{ width: "100%", padding: "6px 8px", borderRadius: 6, border: `1px solid ${T.brd}`, fontSize: 12 }}><option value="strom">Strom</option><option value="fernwaerme">Fernwärme</option></select></div><div><label style={{ fontSize: 11, color: T.txL }}>kWh/Jahr</label><input type="number" value={item.amount} onChange={e => upd(energy, setEnergy, item.id, "amount", parseFloat(e.target.value) || 0)} style={{ width: "100%", padding: "6px 8px", borderRadius: 6, border: `1px solid ${T.brd}`, fontSize: 12, boxSizing: "border-box" }} /></div><div><label style={{ fontSize: 11, color: T.txL }}>Location</label><div style={{ padding: "6px 8px", background: "#fff", borderRadius: 6, border: `1px solid ${T.brd}`, fontSize: 12, fontWeight: 600 }}>{fmt(item.amount * (item.type === "strom" ? EF.strom_loc.value : EF.fernwaerme.value))}t</div></div></div>
          {item.type === "strom" && <div style={{ background: "#fff", borderRadius: 6, padding: 10, border: `1px solid ${T.brd}` }}><div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 10 }}><div><label style={{ fontSize: 11, color: T.txL }}>Anbieter <Tip text={"Market-based EF gemäss Stromprodukt.\n0 = 100% erneuerbar mit Herkunftsnachweis (HKN).\nZertifikate müssen die GHG Protocol Scope 2\nQuality Criteria erfüllen (retired, Region, Vintage,\nverifiziert). Ohne Produktnachweis: Residual Mix\ndes Landes verwenden, nicht den Verbrauchermix."} /></label><input value={item.provider || ""} onChange={e => upd(energy, setEnergy, item.id, "provider", e.target.value)} style={{ width: "100%", padding: "6px 8px", borderRadius: 6, border: `1px solid ${T.brd}`, fontSize: 12, boxSizing: "border-box" }} /></div><div><label style={{ fontSize: 11, color: T.txL }}>Market EF</label><input type="number" step="0.00001" value={item.marketEF || 0} onChange={e => upd(energy, setEnergy, item.id, "marketEF", parseFloat(e.target.value) || 0)} style={{ width: "100%", padding: "6px 8px", borderRadius: 6, border: `1px solid ${T.brd}`, fontSize: 12, boxSizing: "border-box" }} /></div><div><label style={{ fontSize: 11, color: T.txL }}>Market</label><div style={{ padding: "6px 8px", background: T.priL, borderRadius: 6, fontSize: 12, fontWeight: 600, color: T.pri }}>{fmt(item.amount * (item.marketEF || 0))}t</div></div></div></div>}
        </div>)}<Btn small onClick={() => add(energy, setEnergy, { label: "Neue Quelle", type: "strom", amount: 0, marketEF: 0, provider: "" })}><Plus size={14} /> Eintrag</Btn><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 8 }}><ResultBar label="Scope 2 Location" value={scope2L} /><ResultBar label="Scope 2 Market" value={scope2M} /></div></div>}

        {step === 4 && <div>{fleet.map(item => <EntryRow key={item.id} item={item} onRemove={() => rem(fleet, setFleet, item.id)} onChange={(k, v) => upd(fleet, setFleet, item.id, k, v)} fields={[{ key: "label", label: "Fahrzeug" }, { key: "fuel", label: "Kraftstoff", type: "select", options: [{ value: "diesel", label: "Diesel" }, { value: "benzin", label: "Benzin" }] }, { key: "km", label: "km/Jahr", type: "number" }, { key: "cons", label: "L/100km", type: "number" }]} />)}<Btn small onClick={() => add(fleet, setFleet, { label: "", fuel: "diesel", km: 0, cons: 0 })}><Plus size={14} /> Fahrzeug</Btn><ResultBar label="Firmenflotte" value={tFleet} /></div>}

        {step === 5 && <div>{refrig.map(item => <EntryRow key={item.id} item={item} onRemove={() => rem(refrig, setRefrig, item.id)} onChange={(k, v) => upd(refrig, setRefrig, item.id, k, v)} fields={[{ key: "label", label: "Bezeichnung" }, { key: "type", label: "Typ", type: "select", options: [{ value: "r410a", label: "R-410A (GWP100 1924)" }, { value: "r134a", label: "R-134a (GWP100 1300)" }] }, { key: "amount", label: "kg Nachfüllung", type: "number" }]} />)}<Btn small onClick={() => add(refrig, setRefrig, { label: "", type: "r410a", amount: 0 })}><Plus size={14} /> Eintrag</Btn><ResultBar label="Kältemittel" value={tRefrig} /></div>}

        {step === 6 && <div><div style={{ background: "#dbeafe", borderRadius: 8, padding: 12, marginBottom: 12, fontSize: 12, color: "#1e40af" }}><Info size={14} style={{ verticalAlign: "middle", marginRight: 6 }} />Cat 1+2 kommen primär über Buyer-Seite (EEIO/Connections). Hier: manuelle Ergänzung.</div>{[{ l: "Stahl & Metall", v: 522, ef: "Supplier-Daten alloziert (Revenue)" }, { l: "Elektro", v: 76, ef: "EXIOBASE NACE 27" }, { l: "Sonstige", v: 84, ef: "EXIOBASE Ø Mfg" }, { l: "Kapital (Cat 2)", v: 145, ef: "EXIOBASE Capital" }].map((g, i) => <div key={i} style={{ background: T.gray, borderRadius: 8, padding: 10, marginBottom: 6, display: "flex", justifyContent: "space-between" }}><div><div style={{ fontWeight: 500, fontSize: 13 }}>{g.l}</div><div style={{ fontSize: 11, color: T.txL }}>{g.ef}</div></div><div style={{ fontWeight: 700 }}>{g.v} tCO₂e</div></div>)}<ResultBar label="Cat 1+2" value={S3CATS[0].value + S3CATS[1].value} sub="Wird durch Supplier-Daten verfeinert" /></div>}

        {step === 7 && <div>{[{ l: "Upstream (tkm)", v: S3CATS[3].value }, { l: "Downstream (tkm)", v: S3CATS[8].value }].map((t, i) => <div key={i} style={{ background: T.gray, borderRadius: 8, padding: 10, marginBottom: 6, display: "flex", justifyContent: "space-between" }}><span style={{ fontWeight: 500 }}>{t.l}</span><span style={{ fontWeight: 700 }}>{t.v} tCO₂e</span></div>)}<ResultBar label="Cat 4+9" value={S3CATS[3].value + S3CATS[8].value} /></div>}

        {step === 8 && <div>{travel.map(item => <EntryRow key={item.id} item={item} onRemove={() => rem(travel, setTravel, item.id)} onChange={(k, v) => upd(travel, setTravel, item.id, k, v)} fields={[{ key: "label", label: "Beschreibung" }, { key: "type", label: "Typ", type: "select", options: [{ value: "flug_kurz", label: "Flug Kurz" }, { value: "flug_lang", label: "Flug Lang" }, { value: "hotel", label: "Hotel" }] }, { key: "amount", label: item.type === "hotel" ? "Nächte" : "Anzahl", type: "number" }, ...(item.type !== "hotel" ? [{ key: "dist", label: "km (Hin+Rück)", type: "number" }] : [])]} />)}<Btn small onClick={() => add(travel, setTravel, { label: "", type: "flug_kurz", amount: 0, dist: 1000 })}><Plus size={14} /> Eintrag</Btn><ResultBar label="Cat 6 Reisen" value={tTravel} /></div>}

        {step === 9 && <div><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>{[{ l: "Mitarbeiter", k: "employees" }, { l: "Ø km einfach", k: "kmOneWay" }, { l: "Arbeitstage", k: "workdays" }].map(f => <div key={f.k} style={{ background: T.gray, borderRadius: 8, padding: 10 }}><label style={{ fontSize: 11, color: T.txL }}>{f.l}</label><input type="number" value={commute[f.k]} onChange={e => setCommute({ ...commute, [f.k]: parseFloat(e.target.value) || 0 })} style={{ width: "100%", padding: "6px 8px", borderRadius: 6, border: `1px solid ${T.brd}`, fontSize: 13, marginTop: 3, boxSizing: "border-box" }} /></div>)}</div><ResultBar label="Cat 7 Pendler" value={tCommute} sub="pkm × 74 g CO₂e/pkm (BAFU Modal-Mix CH)" /></div>}

        {step === 10 && <div>{waste.map(item => <EntryRow key={item.id} item={item} onRemove={() => rem(waste, setWaste, item.id)} onChange={(k, v) => upd(waste, setWaste, item.id, k, v)} fields={[{ key: "label", label: "Abfallart" }, { key: "type", label: "Entsorgung", type: "select", options: [{ value: "recyc_metal", label: "Metall Recycling" }, { value: "kvaMuell", label: "KVA" }, { value: "recyc_karton", label: "Karton Recycling" }] }, { key: "amount", label: "Tonnen", type: "number" }]} />)}<Btn small onClick={() => add(waste, setWaste, { label: "", type: "kvaMuell", amount: 0 })}><Plus size={14} /> Eintrag</Btn><ResultBar label="Cat 5 Abfall" value={tWaste} /></div>}

        {step === 11 && <div data-tour="wizard-review"><div style={{ background: T.priL, borderRadius: 8, padding: 16, marginBottom: 14, textAlign: "center" }}><CheckCircle2 size={28} color={T.ok} style={{ margin: "0 auto 6px" }} /><div style={{ fontSize: 26, fontWeight: 800 }}>{fmt(scope1 + scope2L + s3Collected + s3Static)} tCO₂e <span style={{ fontSize: 13, fontWeight: 400, color: T.txL }}>(Total, Scope 2 location-based)</span></div><div style={{ fontSize: 13, color: T.txL }}>{CO.name} · 2024 · S1 {fmt(scope1)}t · S2 Loc {fmt(scope2L)}t / Mkt {fmt(scope2M)}t · S3 {fmt(s3Collected + s3Static)}t</div></div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 14 }}>{[{ l: "Verbrennung", v: tComb, s: "S1" }, { l: "Flotte", v: tFleet, s: "S1" }, { l: "Kältemittel", v: tRefrig, s: "S1" }, { l: "Energie (Loc)", v: scope2L, s: "S2" }, { l: "Energie (Mkt)", v: scope2M, s: "S2" }, { l: "Reisen (Cat 6)", v: tTravel, s: "S3" }, { l: "Abfall (Cat 5)", v: tWaste, s: "S3" }, { l: "Pendler (Cat 7)", v: tCommute, s: "S3" }, { l: "Lieferkette (Cat 1-4, 8, 9)", v: s3Static, s: "S3" }].map((r, i) => <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 10px", background: T.gray, borderRadius: 6 }}><span style={{ fontSize: 12 }}>{r.l} <Badge v="default">{r.s}</Badge></span><strong style={{ fontSize: 12 }}>{fmt(r.v)}t</strong></div>)}</div>
          <div style={{ display: "flex", gap: 8 }}><Btn primary onClick={() => go("s-profile")}><CheckCircle2 size={14} /> Veröffentlichen</Btn><Btn>Draft speichern</Btn></div>
        </div>}

        {step !== 11 && <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16 }}><Btn onClick={prevS} disabled={vis[0]?.id === step}>← Zurück</Btn><Btn primary onClick={nextS}>Weiter →</Btn></div>}
      </Card></div>
    </div>
  );
};

// Supplier Upload
const SUpload = ({ go }) => { const [ph, setPh] = useState(0); const maps = [{ o: "Kategorie", m: "Activity Category", c: 96, p: "Stationäre Verbrennung" }, { o: "Beschreibung", m: "Description", c: 92, p: "Gasheizung" }, { o: "Brennstoff/Typ", m: "Fuel Type", c: 97, p: "Erdgas" }, { o: "Menge", m: "Amount", c: 99, p: "38500" }, { o: "Einheit", m: "Unit", c: 99, p: "m³" }, { o: "Standort", m: "Facility", c: 88, p: "Winterthur" }]; return (<div><h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>Emissionsdaten Upload</h1>{ph === 0 && <Card onClick={() => setPh(1)} style={{ maxWidth: 550, margin: "0 auto", textAlign: "center", padding: 36, border: `2px dashed ${T.brd}`, cursor: "pointer" }}><Upload size={36} color={T.txL} style={{ margin: "0 auto 12px" }} /><h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>Datei hierher ziehen</h3><p style={{ fontSize: 13, color: T.txL }}><code>mueller_metallbau_emissionen_2024.csv</code></p></Card>}{ph === 1 && <Card><div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}><Zap size={20} color={T.pri} /><div><div style={{ fontWeight: 600 }}>KI-Analyse · 16 Zeilen · 2.1s</div></div><Badge v="verified">97%</Badge></div><table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, marginBottom: 14 }}><thead><tr style={{ background: T.gray }}>{["Spalte", "", "Mapping", "%", "Vorschau"].map(h => <th key={h} style={{ padding: "6px 8px", textAlign: "left", fontWeight: 600, color: T.txL, fontSize: 11 }}>{h}</th>)}</tr></thead><tbody>{maps.map((r, i) => <tr key={i} style={{ borderBottom: `1px solid ${T.brd}` }}><td style={{ padding: "6px 8px", fontWeight: 500 }}>{r.o}</td><td><ArrowRight size={12} color={T.txL} /></td><td><select defaultValue={r.m} style={{ padding: "2px 6px", borderRadius: 4, border: `1px solid ${T.brd}`, fontSize: 12, background: r.c >= 90 ? "#dcfce7" : "#fef9c3" }}><option>{r.m}</option></select></td><td style={{ fontWeight: 600, color: r.c >= 90 ? T.ok : T.warn }}>{r.c}%</td><td style={{ color: T.txL }}>{r.p}</td></tr>)}</tbody></table><div style={{ display: "flex", justifyContent: "space-between" }}><Btn onClick={() => setPh(0)}>←</Btn><Btn primary onClick={() => setPh(2)}>Importieren →</Btn></div></Card>}{ph === 2 && <Card style={{ textAlign: "center", padding: 36 }}><CheckCircle2 size={44} color={T.ok} style={{ margin: "0 auto 12px" }} /><h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Erfolgreich!</h2><p style={{ color: T.txL }}>16 Einträge importiert</p><div style={{ marginTop: 12, display: "flex", gap: 8, justifyContent: "center" }}><Btn onClick={() => go("s-wizard")}>Im Wizard prüfen</Btn><Btn primary onClick={() => go("s-profile")}>Profil →</Btn></div></Card>}</div>); };

// Profile
const SProfile = () => (<div style={{ maxWidth: 650, margin: "0 auto" }}><Card><div style={{ textAlign: "center", marginBottom: 14 }}><div style={{ width: 56, height: 56, borderRadius: 14, background: `linear-gradient(135deg, ${T.g1}, ${T.g2})`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 10px" }}><Building2 size={26} color="#fff" /></div><h2 style={{ fontSize: 20, fontWeight: 700 }}>{CO.name}</h2><p style={{ color: T.txL, fontSize: 13 }}>{CO.city} · NACE {CO.nace}</p></div><div style={{ display: "flex", gap: 12, alignItems: "center", padding: "12px 0", borderTop: `1px solid ${T.brd}`, borderBottom: `1px solid ${T.brd}`, marginBottom: 12 }}><div style={{ width: 120, height: 120 }}><ResponsiveContainer><PieChart><Pie data={PIE} dataKey="value" cx="50%" cy="50%" innerRadius={32} outerRadius={52} strokeWidth={2}>{PIE.map((e, i) => <Cell key={i} fill={e.color} />)}</Pie></PieChart></ResponsiveContainer></div><div style={{ flex: 1 }}><div style={{ fontSize: 28, fontWeight: 800 }}>{TOTAL.toLocaleString()} <span style={{ fontSize: 13, fontWeight: 400, color: T.txL }}>tCO₂e</span></div>{PIE.map(s => <div key={s.name} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, marginBottom: 3 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: s.color }} /><span style={{ color: T.txL, width: 55 }}>{s.name}:</span><strong>{s.value}t</strong></div>)}<div style={{ marginTop: 6, fontSize: 11, color: T.txL }}>Scope 2: Location {R(AGG.s2L)}t · Market {R(AGG.s2M)}t</div></div></div></Card></div>);

// Dashboard
const SDash = () => (<div><h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Supplier Dashboard</h1><p style={{ color: T.txL, fontSize: 13, marginBottom: 16 }}>{CO.name} · 2024</p><div data-tour="dash-stats" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 12, marginBottom: 16 }}><Stat label="Total" value={`${TOTAL.toLocaleString()}t`} sub={`${YOY_DELTA}% YoY`} icon={Leaf} /><Stat label="Scope 1" value={`${R(AGG.s1)}t`} icon={Factory} color="#0ea5e9" /><Stat label="Scope 2 (Loc)" value={`${R(AGG.s2L)}t`} sub={`Market: ${R(AGG.s2M)}t`} icon={Zap} color="#8b5cf6" /><Stat label="Scope 3" value={`${S3TOTAL.toLocaleString()}t`} sub={`${((S3TOTAL / TOTAL) * 100).toFixed(1)}%`} icon={Globe} color="#10b981" /></div><div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12 }}><Card><h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Scope 3</h3><ResponsiveContainer width="100%" height={220}><BarChart data={S3BARS} layout="vertical" margin={{ left: 80 }}><XAxis type="number" tick={{ fontSize: 10 }} /><YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={75} /><Tooltip formatter={v => `${v} tCO₂e`} /><Bar dataKey="value" fill={T.pri} radius={[0, 4, 4, 0]} /></BarChart></ResponsiveContainer></Card><Card><h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>YoY</h3><ResponsiveContainer width="100%" height={220}><LineChart data={YOY}><XAxis dataKey="year" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} /><Tooltip /><Line type="monotone" dataKey="s1" stroke="#0ea5e9" strokeWidth={2} name="S1" /><Line type="monotone" dataKey="s2" stroke="#8b5cf6" strokeWidth={2} name="S2" /><Line type="monotone" dataKey="s3" stroke="#10b981" strokeWidth={2} name="S3" /></LineChart></ResponsiveContainer></Card></div></div>);

// Insights with inline gap forms
const SInsights = ({ go }) => {
  const [showGaps, setShowGaps] = useState(false);
  const [editGap, setEditGap] = useState(null);
  const [expQW, setExpQW] = useState(null);
  const gaps = [{ id: 0, f: "Cat 10: Verarbeitung verkaufter Produkte", h: "~45 tCO₂e", inputs: [{ l: "Verarbeitungsart", v: "" }, { l: "Vol. (t)", v: "" }] }, { id: 1, f: "Cat 11: Nutzung verkaufter Produkte", h: "Ggf. nicht material", inputs: [{ l: "Begründung", v: "Metallkonstruktionen — keine Nutzungsemission" }] }, { id: 2, f: "Cat 8: Angemietete Assets (Lagerhalle West)", h: "~28 tCO₂e ausstehend", inputs: [{ l: "Fläche (m²)", v: "" }, { l: "Energieträger", v: "Erdgas (Vermieter-Abrechnung anfragen)" }] }];
  const qw = [{ a: "LED-Umrüstung Werkshalle", s: 12, p: 15, c: "CHF 8K", roi: "1.5J", sc: "S2", d: "485'000 kWh → −20% = 388'000 kWh\n58.2t → 46.6t = −11.6t (location-based)\nMarket-based bereits 0t (EKZ Naturstrom) —\nWirkung erscheint nur im Location-Ausweis.\nEF: IEA CH 0.12 kgCO₂e/kWh" }, { a: "Diesel-Flotte → HVO100", s: 58, p: 80, c: "+CHF 4.2K/yr", roi: "Sofort", sc: "S1", d: "Fossiler S1-Anteil der Flotte (72t) sinkt ~80%.\nTTW wird biogen (separat ausgewiesen),\nVorkette wandert nach Scope 3 Cat 3.\nNetto über den Lebenszyklus (WTW): ca. −80%.\nDrop-in, kein Umbau." }, { a: "30% Flüge → Video-Calls", s: 4, p: 30, c: "CHF 0", roi: "Sofort", sc: "S3", d: "Flüge 2024: 14.5t (Europa 7.5t, Interkont. 7.0t)\n−30% = −4.3t bei 0 Investition.\nEF: DEFRA pkm, Cat 6." }];
  return (<div><h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>Insights</h1>
    <div data-tour="insights-cards" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 16 }}>
      <Card><div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}><Target size={16} color={T.pri} /><span style={{ fontWeight: 600, fontSize: 13 }}>CSRD</span></div><div style={{ height: 10, background: T.gray, borderRadius: 5, overflow: "hidden", marginBottom: 6 }}><div style={{ width: "68%", height: "100%", background: `linear-gradient(90deg, ${T.g1}, ${T.g2})` }} /></div><div style={{ fontSize: 22, fontWeight: 700 }}>68%</div><button onClick={() => setShowGaps(!showGaps)} style={{ fontSize: 12, color: T.pri, background: "none", border: "none", cursor: "pointer", fontWeight: 600, marginTop: 4, display: "flex", alignItems: "center", gap: 4 }}>{showGaps ? <ChevronUp size={14} /> : <ChevronDown size={14} />}3 Lücken</button></Card>
      <Card><div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}><TrendingDown size={16} color={T.ok} /><span style={{ fontWeight: 600, fontSize: 13 }}>SBTi</span></div><div style={{ fontSize: 22, fontWeight: 700 }}>-4.2%/yr</div><p style={{ fontSize: 12, color: T.txL }}>Aktuell: {YOY_DELTA}% <Badge v="verified">On Track</Badge></p></Card>
      <Card><div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}><Star size={16} color={T.warn} /><span style={{ fontWeight: 600, fontSize: 13 }}>Branche</span></div><div style={{ fontSize: 22, fontWeight: 700 }}>Top 25%</div><p style={{ fontSize: 12, color: T.txL }}>NACE 25.1 DACH</p></Card>
    </div>
    {showGaps && <Card style={{ marginBottom: 16, borderColor: T.pri }}><h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>⚠️ Fehlende Datenpunkte</h3>{gaps.map(g => <div key={g.id} style={{ borderBottom: `1px solid ${T.brd}`, paddingBottom: 10, marginBottom: 10 }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div><div style={{ fontWeight: 500, fontSize: 13 }}>{g.f}</div><div style={{ fontSize: 12, color: T.txL }}>{g.h}</div></div><Btn small primary={editGap !== g.id} onClick={() => setEditGap(editGap === g.id ? null : g.id)}>{editGap === g.id ? "Schliessen" : "Jetzt ergänzen"}</Btn></div>{editGap === g.id && <div style={{ marginTop: 10, background: T.gray, borderRadius: 8, padding: 12 }}>{g.inputs.map((inp, i) => <div key={i} style={{ marginBottom: 8 }}><label style={{ fontSize: 11, color: T.txL }}>{inp.l}</label><input defaultValue={inp.v} style={{ width: "100%", padding: "6px 10px", borderRadius: 6, border: `1px solid ${T.brd}`, fontSize: 13, marginTop: 2, boxSizing: "border-box" }} /></div>)}<Btn small primary><Save size={12} /> Speichern → Inventar</Btn></div>}</div>)}</Card>}
    <Card><h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>🚀 Quick Wins</h3>{qw.map((w, i) => <div key={i} style={{ borderBottom: i < qw.length - 1 ? `1px solid ${T.brd}` : "none" }}><div onClick={() => setExpQW(expQW === i ? null : i)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", cursor: "pointer" }}><div style={{ display: "flex", alignItems: "center", gap: 8 }}>{expQW === i ? <ChevronUp size={14} /> : <ChevronDown size={14} />}<div><div style={{ fontWeight: 600, fontSize: 13 }}>{w.a}</div><div style={{ fontSize: 12, color: T.txL }}>{w.sc} · {w.c}</div></div></div><div style={{ textAlign: "right" }}><div style={{ fontWeight: 700, color: T.ok }}>-{w.s}t/yr</div><div style={{ fontSize: 11, color: T.txL }}>-{w.p}% · ROI: {w.roi}</div></div></div>{expQW === i && <div style={{ background: T.gray, borderRadius: 8, padding: 12, marginBottom: 10, fontSize: 12, whiteSpace: "pre-wrap", lineHeight: 1.7 }}><div style={{ fontWeight: 600, color: T.pri, marginBottom: 4 }}>📊 Berechnungsgrundlage</div>{w.d}</div>}</div>)}</Card>
  </div>);
};

// Inventory with drill-down
const SInventory = () => {
  const [year, setYear] = useState("2024");
  const [exp, setExp] = useState(null);
  const [editing, setEditing] = useState(null);
  // Abgeleitet aus BASE × EF — identisch mit Wizard-Defaults und Dashboards.
  const cat1Efs = { "Stahl Müller AG": "Revenue-Allok. CHF 2.1M ÷ 18M", "Thyssenkrupp Schweiz": "Revenue-Allok. CHF 1.4M ÷ 42M", "Elektro Huber AG": "EEIO NACE 27", "Diverse (EEIO)": "EXIOBASE Ø" };
  const inv = [
    { scope: "Scope 1", cat: "Stationäre Verbrennung", value: R(AGG.comb), q: "verified", subs: BASE.combustion.map(i => ({ l: i.label, v: +(i.amount * EF[i.fuel].value).toFixed(1), ef: `${i.amount.toLocaleString("de-CH")} ${EF[i.fuel].unit.split("/")[1]} · ${EF[i.fuel].source}`, q: i.q })) },
    { scope: "Scope 1", cat: "Firmenflotte", value: R(AGG.fleet), q: "verified", subs: BASE.fleet.map(i => ({ l: i.label, v: +((i.km * i.cons / 100) * EF[i.fuel].value).toFixed(1), ef: `${i.km.toLocaleString("de-CH")} km · ${i.cons} L/100km`, q: i.q })) },
    { scope: "Scope 1", cat: "Kältemittel (fugitiv)", value: R(AGG.refrig), q: "estimated", subs: BASE.refrig.map(i => ({ l: `${i.label} (${i.type === "r410a" ? "R-410A" : "R-134a"})`, v: +(i.amount * EF[i.type].value).toFixed(1), ef: `${i.amount} kg · ${EF[i.type].source}`, q: i.q })) },
    { scope: "Scope 2", cat: "Strom (location-based)", value: R(BASE.energy.filter(e => e.type === "strom").reduce((s, e) => s + e.amount * EF.strom_loc.value, 0)), q: "verified", subs: BASE.energy.filter(e => e.type === "strom").map(i => ({ l: i.label, v: +(i.amount * EF.strom_loc.value).toFixed(1), ef: `${i.amount.toLocaleString("de-CH")} kWh · Mkt: ${fmt(i.amount * (i.marketEF || 0))}t (${i.provider})`, q: i.q })) },
    { scope: "Scope 2", cat: "Fernwärme", value: R(BASE.energy.filter(e => e.type === "fernwaerme").reduce((s, e) => s + e.amount * EF.fernwaerme.value, 0)), q: "verified", subs: BASE.energy.filter(e => e.type === "fernwaerme").map(i => ({ l: i.label, v: +(i.amount * EF.fernwaerme.value).toFixed(1), ef: `${i.amount.toLocaleString("de-CH")} kWh · 0.17 kg/kWh`, q: i.q })) },
    { scope: "Scope 3", cat: "Cat 1: Eingekaufte Güter", value: S3CATS[0].value, q: "verified", subs: S3CATS[0].sups.map(s => ({ l: s.n, v: s.co2e, ef: cat1Efs[s.n] || "EEIO", q: s.q })) },
    { scope: "Scope 3", cat: "Cat 5: Abfall", value: S3CATS[4].value, q: "verified", subs: BASE.waste.map(i => ({ l: i.label, v: +(i.amount * EF[i.type].value).toFixed(1), ef: `${i.amount} t · ${EF[i.type].source}`, q: i.q })) },
    { scope: "Scope 3", cat: "Cat 6: Geschäftsreisen", value: S3CATS[5].value, q: "estimated", subs: BASE.travel.map(i => ({ l: i.label, v: +((i.type === "hotel" ? i.amount * EF.hotel.value : i.amount * i.dist * EF[i.type].value)).toFixed(1), ef: i.type === "hotel" ? `${i.amount} Nächte` : `${(i.amount * i.dist).toLocaleString("de-CH")} pkm`, q: i.q })) },
  ];
  return (<div>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}><div><h1 style={{ fontSize: 22, fontWeight: 700 }}>Inventar Manager</h1><p style={{ color: T.txL, fontSize: 13 }}>Klicken Sie auf eine Kategorie für Einzeleinträge</p></div><select value={year} onChange={e => { setYear(e.target.value); setExp(null); }} style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${T.brd}`, fontSize: 13, fontWeight: 600 }}><option value="2024">2024 (Draft)</option><option value="2023">2023 (Final)</option></select></div>
    <Card data-tour="inventory-table" style={{ padding: 0 }}>{inv.map((r, i) => <div key={i}><div onClick={() => setExp(exp === i ? null : i)} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 20px", borderBottom: `1px solid ${T.brd}`, cursor: "pointer", background: exp === i ? T.priL : "transparent" }}><div style={{ display: "flex", alignItems: "center", gap: 8 }}>{exp === i ? <ChevronUp size={14} color={T.pri} /> : <ChevronDown size={14} color={T.txL} />}<div><span style={{ fontSize: 11, color: T.txL }}>{r.scope}</span><br /><span style={{ fontWeight: 600, fontSize: 13 }}>{r.cat}</span></div></div><div style={{ display: "flex", alignItems: "center", gap: 16 }}><span style={{ fontWeight: 700 }}>{r.value}t</span><QDot q={r.q} /><span style={{ fontSize: 11, color: T.txL }}>{r.subs.length}</span></div></div>
      {exp === i && <div style={{ background: T.gray, padding: "8px 20px 12px 48px" }}><table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}><thead><tr>{["Eintrag", "tCO₂e", "Grundlage", "Qualität", ""].map(h => <th key={h} style={{ textAlign: "left", padding: "6px 8px", color: T.txL, fontWeight: 600, fontSize: 10, textTransform: "uppercase" }}>{h}</th>)}</tr></thead><tbody>{r.subs.map((s, j) => <tr key={j} style={{ borderBottom: `1px solid ${T.brd}` }}><td style={{ padding: "6px 8px", fontWeight: 500 }}>{s.l} {s.tag && <Badge v="default">{s.tag}</Badge>}</td><td style={{ padding: "6px 8px", fontWeight: 600 }}>{editing === `${i}-${j}` ? <input defaultValue={s.v} style={{ width: 60, padding: "3px 6px", borderRadius: 4, border: `1px solid ${T.pri}`, fontSize: 12, fontWeight: 600 }} /> : s.v}</td><td style={{ padding: "6px 8px", color: T.txL }}>{s.ef}</td><td style={{ padding: "6px 8px" }}><QDot q={s.q} /><span style={{ fontSize: 11 }}>{s.q}</span></td><td style={{ padding: "6px 8px" }}>{year === "2024" && (editing === `${i}-${j}` ? <Btn small primary onClick={() => setEditing(null)}><Save size={10} /></Btn> : <Btn small onClick={() => setEditing(`${i}-${j}`)}><Edit3 size={10} /></Btn>)}</td></tr>)}</tbody></table>{year === "2024" && <Btn small style={{ marginTop: 6 }}><Plus size={12} /> Eintrag</Btn>}</div>}
    </div>)}</Card>
  </div>);
};

// BUYER screens
const BDash = () => (<div><h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Buyer Dashboard</h1><p style={{ color: T.txL, fontSize: 13, marginBottom: 16 }}>{CO.name} · 8 Supplier · 2024</p><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 12, marginBottom: 16 }}><Stat label="Scope 3" value={`${S3TOTAL.toLocaleString()}t`} icon={Globe} color="#10b981" /><Stat label="Abdeckung" value={`${R((SUPPLIERS.filter(s => s.status === "connected").length / SUPPLIERS.length) * 100)}%`} sub={`${SUPPLIERS.filter(s => s.status === "connected").length}/${SUPPLIERS.length}`} icon={Link2} /><Stat label="Qualität" value={`${S3QUALITY.pctV}%`} sub="verifizierter Anteil" icon={Shield} /><Stat label="Trend" value={`${YOY_DELTA}%`} icon={TrendingDown} color="#10b981" /></div><div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 12 }}><Card><h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Scope 3</h3><ResponsiveContainer width="100%" height={200}><BarChart data={S3BARS.slice(0, 7)}><XAxis dataKey="cat" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} /><Tooltip formatter={v => `${v} tCO₂e`} /><Bar dataKey="value" radius={[4, 4, 0, 0]}>{S3BARS.slice(0, 7).map((e, i) => <Cell key={i} fill={e.q === "verified" ? T.ok : e.q === "estimated" ? T.warn : T.err} />)}</Bar></BarChart></ResponsiveContainer></Card><Card><h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Top Emitters</h3>{[...SUPPLIERS].sort((a, b) => b.co2e - a.co2e).slice(0, 5).map((s, i) => <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: i < 4 ? `1px solid ${T.brd}` : "none" }}><div><div style={{ fontSize: 13, fontWeight: 500 }}>{s.name}</div><div style={{ fontSize: 11, color: T.txL }}>{s.spend}</div></div><div style={{ textAlign: "right" }}><div style={{ fontWeight: 600 }}>{s.co2e}t</div><Badge v={s.q}>{s.q}</Badge></div></div>)}</Card></div></div>);

const BUpload = () => { const [ph, setPh] = useState(0); const maps = [{ o: "Kreditor", m: "Supplier Name", c: 99, p: "Stahl Müller AG" }, { o: "Kred.-Nr.", m: "Supplier ID", c: 92, p: "K-10042" }, { o: "Netto CHF", m: "Spend", c: 97, p: "2'100'000" }, { o: "NACE", m: "NACE Code", c: 96, p: "24.10" }, { o: "Land", m: "Country", c: 98, p: "CH" }, { o: "Jahr", m: "Year", c: 99, p: "2024" }]; return (<div><h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>AI Data Import</h1>{ph === 0 && <Card data-tour="upload-drop" onClick={() => setPh(1)} style={{ maxWidth: 550, margin: "0 auto", textAlign: "center", padding: 36, border: `2px dashed ${T.brd}`, cursor: "pointer" }}><Upload size={36} color={T.txL} style={{ margin: "0 auto 12px" }} /><h3 style={{ fontSize: 16, fontWeight: 600 }}>Datei hierher ziehen</h3><p style={{ fontSize: 13, color: T.txL }}><code>mueller_metallbau_lieferanten_2024.csv</code></p></Card>}{ph === 1 && <Card><div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}><Zap size={20} color={T.pri} /><div style={{ fontWeight: 600 }}>12 Zeilen · 9 Spalten · 2.3s</div><Badge v="verified">98%</Badge></div><table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, marginBottom: 14 }}><thead><tr style={{ background: T.gray }}>{["Spalte", "", "Mapping", "%", "Vorschau"].map(h => <th key={h} style={{ padding: "6px 8px", textAlign: "left", fontWeight: 600, color: T.txL, fontSize: 11 }}>{h}</th>)}</tr></thead><tbody>{maps.map((r, i) => <tr key={i} style={{ borderBottom: `1px solid ${T.brd}` }}><td style={{ padding: "6px 8px", fontWeight: 500 }}>{r.o}</td><td><ArrowRight size={12} color={T.txL} /></td><td><select defaultValue={r.m} style={{ padding: "2px 6px", borderRadius: 4, border: `1px solid ${T.brd}`, fontSize: 12, background: r.c >= 90 ? "#dcfce7" : "#fef9c3" }}><option>{r.m}</option></select></td><td style={{ fontWeight: 600, color: r.c >= 90 ? T.ok : T.warn }}>{r.c}%</td><td style={{ color: T.txL }}>{r.p}</td></tr>)}</tbody></table><div style={{ display: "flex", justifyContent: "space-between" }}><Btn onClick={() => setPh(0)}>←</Btn><Btn primary onClick={() => setPh(2)}>12 importieren →</Btn></div></Card>}{ph === 2 && <Card style={{ textAlign: "center", padding: 36 }}><CheckCircle2 size={44} color={T.ok} style={{ margin: "0 auto 12px" }} /><h2 style={{ fontSize: 18, fontWeight: 700 }}>Erfolgreich!</h2><p style={{ color: T.txL }}>12 Lieferanten · 5 connected</p><div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 12 }}><Badge v="connected">5</Badge><Badge v="invited">4</Badge><Badge v="estimated">3</Badge></div></Card>}</div>); };

// Coverage with supplier drill-down
const BCoverage = () => {
  const [hover, setHover] = useState(null);
  const [exp, setExp] = useState(null);
  // Direkt aus S3CATS — Pendler ist korrekt Cat 7, Reisen aktivitätsbasiert Cat 6.
  const cats = [...S3CATS].sort((a, b) => b.value - a.value).map(c => ({ cat: c.de, total: c.value, v: c.split.v, e: c.split.e, p: c.split.p, sups: c.sups }));
  return (<div><h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>Scope 3 Coverage</h1>
    <div data-tour="coverage-cards" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 10, marginBottom: 16 }}>{[{ l: "Verified", p: `${S3QUALITY.pctV}%`, c: T.ok }, { l: "Estimated", p: `${S3QUALITY.pctE}%`, c: T.warn }, { l: "Pending", p: `${S3QUALITY.pctP}%`, c: "#f97316" }, { l: "Nicht erfasst", p: "Cat 10–15", c: T.err }].map(c => <Card key={c.l}><div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 4 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: c.c }} /><span style={{ fontSize: 12, fontWeight: 600 }}>{c.l}</span></div><div style={{ fontSize: c.p.length > 5 ? 16 : 22, fontWeight: 700, paddingTop: c.p.length > 5 ? 5 : 0 }}>{c.p}</div></Card>)}</div>
    <Card style={{ padding: 0 }}><div style={{ padding: "14px 20px 0" }}><h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Klicken für Supplier-Details</h3></div>
      {cats.map((c, i) => { const pv = (c.v / c.total * 100).toFixed(0), pe = (c.e / c.total * 100).toFixed(0), pp = (c.p / c.total * 100).toFixed(0); return (<div key={i}><div onClick={() => setExp(exp === i ? null : i)} style={{ padding: "10px 20px", cursor: "pointer", position: "relative" }} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}><div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}><span style={{ fontSize: 13, fontWeight: 500, display: "flex", alignItems: "center", gap: 6 }}>{exp === i ? <ChevronUp size={13} /> : <ChevronDown size={13} />}{c.cat}</span><span style={{ fontWeight: 600 }}>{c.total}t</span></div><div style={{ display: "flex", height: 14, borderRadius: 7, overflow: "hidden", background: T.gray }}><div style={{ width: `${pv}%`, background: T.ok }} /><div style={{ width: `${pe}%`, background: T.warn }} /><div style={{ width: `${pp}%`, background: "#f97316" }} /></div>{hover === i && <div style={{ position: "absolute", top: -4, right: 20, background: T.tx, color: "#fff", padding: "8px 12px", borderRadius: 8, fontSize: 11, zIndex: 9, lineHeight: 1.8 }}>✅ Verified: {pv}% ({c.v}t)<br />🟡 Estimated: {pe}% ({c.e}t)<br />🟠 Pending: {pp}% ({c.p}t)</div>}</div>
        {exp === i && <div style={{ background: T.gray, padding: "8px 20px 12px 44px" }}><table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}><tbody>{c.sups.map((s, j) => <tr key={j} style={{ borderBottom: `1px solid ${T.brd}` }}><td style={{ padding: "6px 8px", fontWeight: 500 }}>{s.n}</td><td style={{ padding: "6px 8px", fontWeight: 600 }}>{s.co2e}t</td><td style={{ padding: "6px 8px" }}><QDot q={s.q} />{s.q}</td><td style={{ padding: "6px 8px", textAlign: "right" }}>{s.q === "pending" && <Btn small primary><Send size={10} /> Erinnern</Btn>}{s.q === "estimated" && <Btn small>Anfragen</Btn>}</td></tr>)}</tbody></table></div>}
      </div>); })}
    </Card>
  </div>);
};

const BSuppliers = () => (<div><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}><h1 style={{ fontSize: 22, fontWeight: 700 }}>Supplier Vergleich</h1><Tip text={"Methodology (GHG Protocol Scope 3):\n\n① NACE → Scope 3 Kategorie: Auto\n② Supplier S1+S2: Verified=primär, Est.=EEIO\n③ Allokation: Revenue (default) / Physical / PCF\n④ Quality: verified > estimated > pending\n\nCoverage = % Primärdaten\n\nLimitation: Allokation nutzt Supplier-S1+S2 ohne\nderen Vorkette (cradle-to-gate unvollständig) —\ntendenziell untererfasst, bis PCF-Daten vorliegen."} /></div><Card><table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}><thead><tr style={{ borderBottom: `2px solid ${T.brd}` }}>{["Supplier", "NACE", "Spend", "tCO₂e", "Qualität", "Coverage", "Status"].map(h => <th key={h} style={{ textAlign: "left", padding: "8px 6px", color: T.txL, fontWeight: 600, fontSize: 11 }}>{h}</th>)}</tr></thead><tbody>{SUPPLIERS.map((s, i) => <tr key={i} style={{ borderBottom: `1px solid ${T.brd}` }}><td style={{ padding: "8px 6px", fontWeight: 500 }}>{s.name}</td><td style={{ padding: "8px 6px", color: T.txL }}>{s.nace}</td><td style={{ padding: "8px 6px" }}>{s.spend}</td><td style={{ padding: "8px 6px", fontWeight: 600 }}>{s.co2e}</td><td style={{ padding: "8px 6px" }}><QDot q={s.q} />{s.q}</td><td style={{ padding: "8px 6px" }}><div style={{ display: "flex", alignItems: "center", gap: 5 }}><div style={{ width: 50, height: 5, borderRadius: 3, background: T.gray, overflow: "hidden" }}><div style={{ width: `${s.cov}%`, height: "100%", background: s.cov > 80 ? T.ok : s.cov > 50 ? T.warn : T.err }} /></div><span style={{ fontSize: 10 }}>{s.cov}%</span></div></td><td style={{ padding: "8px 6px" }}><Badge v={s.status}>{s.status}</Badge></td></tr>)}</tbody></table></Card></div>);

// Allocation with 4-step transparency
const BAllocation = () => {
  const [expR, setExpR] = useState(null);
  const [ovr, setOvr] = useState(null);
  // Zeilen inkl. berechnetem Resultat aus data.js — Anzeige = Rechnung.
  const rows = ALLOC;
  return (<div>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}><h1 style={{ fontSize: 22, fontWeight: 700 }}>Allocation</h1><Tip text={"Methoden (GHG Protocol):\n• Revenue: Spend ÷ Rev × S1+S2\n• Physical: Menge ÷ Total × S1+S2\n• PCF (Product Carbon Footprint):\n  CO₂e pro Produkt × Menge\n  Genaueste, erfordert Supplier-Daten"} /></div>
    <p style={{ color: T.txL, fontSize: 13, marginBottom: 14 }}>Klick zeigt 4-Stufen-Berechnung. Override möglich.</p>
    <Card data-tour="alloc-table" style={{ padding: 0 }}>{rows.map((r, i) => { const sh = r.share; return (<div key={i}><div onClick={() => setExpR(expR === i ? null : i)} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr auto", alignItems: "center", padding: "10px 20px", borderBottom: `1px solid ${T.brd}`, cursor: "pointer", background: expR === i ? T.priL : "transparent", fontSize: 13 }}><span style={{ fontWeight: 500 }}>{expR === i ? <ChevronUp size={12} /> : <ChevronDown size={12} />} {r.name}</span><span style={{ color: T.txL, fontSize: 12 }}>{r.cat}</span><select defaultValue={r.method} onClick={e => e.stopPropagation()} style={{ padding: "3px 6px", borderRadius: 4, border: `1px solid ${T.brd}`, fontSize: 12 }}><option>Revenue</option><option>Physical</option><option>PCF</option></select><span style={{ fontSize: 12, color: T.txL }}>{(sh * 100).toFixed(1)}%</span><span style={{ fontWeight: 700 }}>{ovr === i ? <input defaultValue={r.result} onClick={e => e.stopPropagation()} style={{ width: 55, padding: "3px 6px", borderRadius: 4, border: `1px solid ${T.pri}`, fontSize: 12, fontWeight: 700 }} /> : `${r.result}t`}</span><div onClick={e => { e.stopPropagation(); setOvr(ovr === i ? null : i); }}>{ovr === i ? <Btn small primary><Save size={10} /></Btn> : <Btn small><Edit3 size={10} /></Btn>}</div></div>
      {expR === i && <div style={{ background: T.gray, padding: "12px 20px 12px 44px" }}><div style={{ fontSize: 12, fontWeight: 600, color: T.pri, marginBottom: 8 }}>4-Stufen Berechnung</div><div style={{ display: "grid", gridTemplateColumns: "auto 1fr 1fr", gap: "6px 16px", fontSize: 12 }}><span style={{ fontWeight: 700, color: T.pri }}>①</span><span>NACE → Kategorie</span><span>NACE {r.nace} → <strong>{r.cat}</strong></span><span style={{ fontWeight: 700, color: T.pri }}>②</span><span>Supplier Scope 1+2</span><span><strong>{r.sTotal.toLocaleString()} tCO₂e</strong></span><span style={{ fontWeight: 700, color: T.pri }}>③</span><span>Allokationsanteil ({r.method})</span><span>{r.method === "Physical" ? `${r.phys.toLocaleString("de-CH")} ÷ ${r.physTotal.toLocaleString("de-CH")} ${r.physUnit}` : `CHF ${(r.spend / 1000).toFixed(0)}K ÷ ${(r.sRev / 1e6).toFixed(0)}M`} = <strong>{(sh * 100).toFixed(1)}%</strong></span><span style={{ fontWeight: 700, color: T.pri }}>④</span><span>Ihr Anteil</span><span>{r.sTotal.toLocaleString()} × {(sh * 100).toFixed(1)}% = <strong>{r.result} tCO₂e</strong></span></div></div>}
    </div>); })}</Card>
    <p style={{ fontSize: 11, color: T.txL, marginTop: 8, lineHeight: 1.6 }}>Cat 6 (Geschäftsreisen) wird aktivitätsbasiert berechnet (pkm × EF) — Reisebüro-Spend wird nicht alloziert, da die Flüge nicht in dessen S1+S2 liegen. Limitation: Die Allokation nutzt Supplier-S1+S2 ohne deren Vorkette; PCF-Daten ersetzen dies schrittweise.</p>
  </div>);
};

// Report with Location/Market selector
const BReport = () => (<div><h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>Reports</h1><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>{[{ s: "CSRD / ESRS E1", d: "Beide S2 Methoden Pflicht", n: "Loc+Mkt" }, { s: "CDP Climate", d: "Beide S2 Methoden abgefragt", n: "Loc+Mkt" }, { s: "GRI 305", d: "305-1 bis 305-5", n: "Loc+Mkt" }, { s: "Swiss OR 964", d: "Art. 964a–c", n: "Flexibel" }].map((r, i) => <Card key={i}><h3 style={{ fontWeight: 700, fontSize: 14, marginBottom: 3 }}>{r.s}</h3><p style={{ fontSize: 12, color: T.txL, marginBottom: 6 }}>{r.d}</p><div style={{ display: "flex", gap: 4 }}><Badge>PDF</Badge><Badge v="new">{r.n}</Badge></div></Card>)}</div>
  <Card><h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Einstellungen</h3><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}><div><label style={{ fontSize: 11, color: T.txL, display: "block", marginBottom: 3 }}>Organisationsgrenze <Tip text={"Im Inventar festgelegt: Operational Control.\nEin Wechsel (Equity Share / Financial Control) ist eine\nInventar-Entscheidung und erfordert Neuberechnung\ninkl. Basisjahr-Restatement (Consistency-Prinzip) —\ndarum kein Report-Toggle."} /></label><div style={{ width: "100%", padding: "7px 10px", borderRadius: 6, border: `1px solid ${T.brd}`, fontSize: 13, background: T.gray, boxSizing: "border-box" }}>Operational Control</div></div><div><label style={{ fontSize: 11, color: T.txL, display: "block", marginBottom: 3 }}>Scope 2 Methode <Tip text="CSRD/GRI: Beide Pflicht\nCDP: Market bevorzugt\nSwiss OR: Keine Vorschrift" /></label><select style={{ width: "100%", padding: "7px 10px", borderRadius: 6, border: `1px solid ${T.brd}`, fontSize: 13 }}><option>Beide (CSRD-konform)</option><option>Location primär</option><option>Market primär</option></select></div><div><label style={{ fontSize: 11, color: T.txL, display: "block", marginBottom: 3 }}>Schätzungen <Tip text={"Ausschluss von Schätzungen würde das\nCompleteness-Prinzip verletzen. Schätzungen werden\neingeschlossen und im Report gekennzeichnet."} /></label><select style={{ width: "100%", padding: "7px 10px", borderRadius: 6, border: `1px solid ${T.brd}`, fontSize: 13 }}><option>Einschliessen & kennzeichnen</option><option>Einschliessen ohne Kennzeichnung</option></select></div></div><div style={{ marginTop: 12 }}><Btn primary><FileText size={14} /> Generieren</Btn></div></Card>
</div>);

// Shared: Connections, Team, Account
const Connections = () => { const [tab, setTab] = useState("Aktive"); const [sq, setSq] = useState(""); return (<div><h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>Connections</h1><div style={{ display: "flex", gap: 2, borderBottom: `2px solid ${T.brd}`, marginBottom: 16 }}>{["Aktive", "Eingehend", "Ausgehend", "Kampagnen"].map(t => <button key={t} onClick={() => setTab(t)} style={{ padding: "8px 16px", border: "none", background: "none", fontWeight: 600, fontSize: 13, color: tab === t ? T.pri : T.txL, borderBottom: tab === t ? `2px solid ${T.pri}` : "2px solid transparent", marginBottom: -2, cursor: "pointer" }}>{t}</button>)}</div>{tab === "Aktive" && SUPPLIERS.filter(s => s.status === "connected").map((s, i) => <Card key={i} style={{ marginBottom: 8 }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ display: "flex", gap: 10, alignItems: "center" }}><Building2 size={18} color={T.txL} /><div><div style={{ fontWeight: 600, fontSize: 13 }}>{s.name}</div><div style={{ fontSize: 11, color: T.txL }}>NACE {s.nace}</div></div></div><Badge v="connected">✓</Badge></div></Card>)}{tab === "Eingehend" && <Card style={{ textAlign: "center", padding: 30 }}><Bell size={28} color={T.txL} style={{ margin: "0 auto 10px" }} /><p style={{ color: T.txL }}>Keine Anfragen</p></Card>}{tab === "Ausgehend" && <div><Card style={{ marginBottom: 12 }}><h3 style={{ fontWeight: 600, marginBottom: 10 }}>Suchen & Einladen</h3><div style={{ display: "flex", gap: 8, marginBottom: 10 }}><div style={{ flex: 1, position: "relative" }}><Search size={16} color={T.txL} style={{ position: "absolute", left: 10, top: 9 }} /><input value={sq} onChange={e => setSq(e.target.value)} placeholder="Name, UID, NACE..." style={{ width: "100%", padding: "8px 10px 8px 32px", borderRadius: 8, border: `1px solid ${T.brd}`, fontSize: 13, boxSizing: "border-box" }} /></div><Btn primary small><Search size={14} /></Btn></div>{sq && <div style={{ background: T.gray, borderRadius: 8, padding: 10 }}>{[{ n: "Schrauben Keller AG", x: "25.94" }, { n: "Hydraulik Partner", x: "28.12" }].map((r, i) => <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: i === 0 ? `1px solid ${T.brd}` : "none" }}><div><div style={{ fontWeight: 500 }}>{r.n}</div><div style={{ fontSize: 11, color: T.txL }}>NACE {r.x}</div></div><Btn small primary><Send size={12} /> Anfragen</Btn></div>)}</div>}</Card><Card><h3 style={{ fontWeight: 600, marginBottom: 10 }}>Per E-Mail</h3><div style={{ display: "flex", gap: 8 }}><input placeholder="firma@beispiel.ch" style={{ flex: 1, padding: "8px 10px", borderRadius: 8, border: `1px solid ${T.brd}`, fontSize: 13 }} /><Btn primary small><Mail size={14} /></Btn></div></Card></div>}{tab === "Kampagnen" && <Card><div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}><span style={{ fontWeight: 600 }}>Q1 2025</span><Badge v="new">Aktiv</Badge></div><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8 }}>{[{ l: "Eingeladen", v: 10 }, { l: "Registriert", v: 6 }, { l: "Verbunden", v: 4 }, { l: "Rate", v: "40%" }].map(s => <div key={s.l} style={{ textAlign: "center", background: T.gray, borderRadius: 6, padding: 8 }}><div style={{ fontSize: 18, fontWeight: 700 }}>{s.v}</div><div style={{ fontSize: 11, color: T.txL }}>{s.l}</div></div>)}</div></Card>}</div>); };

const Team = () => (<div><div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}><h1 style={{ fontSize: 22, fontWeight: 700 }}>Team</h1><Btn primary small><Plus size={14} /> Einladen</Btn></div><Card><table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}><thead><tr style={{ borderBottom: `2px solid ${T.brd}` }}>{["Name", "Rolle", "Status"].map(h => <th key={h} style={{ textAlign: "left", padding: "8px 6px", color: T.txL, fontWeight: 600, fontSize: 11 }}>{h}</th>)}</tr></thead><tbody>{[{ n: "Thomas Müller", r: "Admin", s: "active" }, { n: "Sarah Weber", r: "Editor", s: "active" }, { n: "E&Y", r: "Auditor", s: "pending" }].map((m, i) => <tr key={i} style={{ borderBottom: `1px solid ${T.brd}` }}><td style={{ padding: "8px 6px", fontWeight: 500 }}>{m.n}</td><td style={{ padding: "8px 6px" }}><select defaultValue={m.r} style={{ padding: "3px 6px", borderRadius: 4, border: `1px solid ${T.brd}`, fontSize: 12 }}><option>Admin</option><option>Editor</option><option>Viewer</option><option>Auditor</option></select></td><td><Badge v={m.s === "active" ? "verified" : "pending"}>{m.s}</Badge></td></tr>)}</tbody></table></Card></div>);

const Account = () => { const [tab, setTab] = useState("Profil"); return (<div><h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>Konto</h1><div style={{ display: "flex", gap: 2, borderBottom: `2px solid ${T.brd}`, marginBottom: 16 }}>{["Profil", "Organisation", "Sicherheit", "Abo", "API"].map(t => <button key={t} onClick={() => setTab(t)} style={{ padding: "8px 14px", border: "none", background: "none", fontWeight: 600, fontSize: 12, color: tab === t ? T.pri : T.txL, borderBottom: tab === t ? `2px solid ${T.pri}` : "2px solid transparent", marginBottom: -2, cursor: "pointer" }}>{t}</button>)}</div>{tab === "Profil" && <Card><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>{[{ l: "Vorname", v: "Thomas" }, { l: "Nachname", v: "Müller" }, { l: "E-Mail", v: "t.mueller@mueller-metall.ch" }, { l: "Tel", v: "+41 52 234 56 78" }].map(f => <div key={f.l}><label style={{ fontSize: 11, color: T.txL }}>{f.l}</label><input defaultValue={f.v} style={{ width: "100%", padding: "7px 10px", borderRadius: 6, border: `1px solid ${T.brd}`, fontSize: 13, boxSizing: "border-box" }} /></div>)}</div><div style={{ marginTop: 12 }}><Btn primary><Save size={14} /> Speichern</Btn></div></Card>}{tab === "Organisation" && <Card><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>{[{ l: "Name", v: CO.name }, { l: "UID", v: "CHE-123.456.789" }, { l: "NACE", v: CO.nace }, { l: "Standort", v: CO.city }].map(f => <div key={f.l}><label style={{ fontSize: 11, color: T.txL }}>{f.l}</label><input defaultValue={f.v} style={{ width: "100%", padding: "7px 10px", borderRadius: 6, border: `1px solid ${T.brd}`, fontSize: 13, boxSizing: "border-box" }} /></div>)}</div></Card>}{tab === "Sicherheit" && <Card>{[{ l: "Passwort", d: "Zuletzt 15.01.2025" }, { l: "2FA", d: "Nicht aktiviert" }].map((s, i) => <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: 12, background: T.gray, borderRadius: 8, marginBottom: 8 }}><div><div style={{ fontWeight: 600 }}>{s.l}</div><div style={{ fontSize: 12, color: T.txL }}>{s.d}</div></div><Btn small>{s.l === "2FA" ? "Aktivieren" : "Ändern"}</Btn></div>)}</Card>}{tab === "Abo" && <Card><div style={{ background: T.priL, borderRadius: 8, padding: 14, display: "flex", justifyContent: "space-between" }}><div><div style={{ fontWeight: 700, color: T.pri }}>Pro Dual-Role</div><div style={{ fontSize: 12, color: T.txL }}>CHF 199/mo</div></div><Badge v="verified">Aktiv</Badge></div></Card>}{tab === "API" && <Card><div style={{ background: T.gray, borderRadius: 8, padding: 12, display: "flex", justifyContent: "space-between" }}><code style={{ fontSize: 12, color: T.txL }}>cl_live_sk_••••mK4x</code><Btn small><Eye size={12} /> Zeigen</Btn></div></Card>}</div>); };

// Supplier: Reduction Targets (s-targets) — Zielpfad & Massnahmen aus data.js.

const STargets = () => {
  const [tab, setTab] = useState("Übersicht");
  const frameworks = [
    { name: "SBTi 1.5°C", status: "committed", deadline: "2026-12-31", reduction: "S1+S2 −42% / S3 −25% bis 2030", scope: "S1+S2+S3", badge: "verified" },
    { name: "CSRD / ESRS E1", status: "in progress", deadline: "2025-06-30", reduction: "Transitionsplan", scope: "S1+S2+S3", badge: "estimated" },
    { name: "Swiss CO₂-Gesetz", status: "compliant", deadline: "2030-12-31", reduction: "Net Zero 2050", scope: "S1+S2", badge: "verified" },
  ];
  // Massnahmen aus data.js. Bereits Umgesetztes (z.B. Grünstrom-Vertrag 2024)
  // steckt in der Baseline und zählt nicht nochmals zur Pipeline (kein Double Counting).
  const initiatives = INITIATIVES;

  const totalSaving = initiatives.reduce((s, i) => s + i.saving, 0);
  const gap2030 = TOTAL - TARGET_2030;
  const pctToTarget = Math.round((totalSaving / gap2030) * 100);
  const byScope = [{ label: "Scope 1", color: T.sec }, { label: "Scope 2", color: T.pri }, { label: "Scope 3", color: T.acc }].map(s => ({ ...s, pct: Math.round((initiatives.filter(i => i.scope === s.label).reduce((a, i) => a + i.saving, 0) / totalSaving) * 100) }));

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Reduktionsziele</h1>
          <p style={{ color: T.txL, fontSize: 13 }}>SBTi-Committed · Basisjahr 2024 · 1.5°C-Pfad</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Badge v="verified">SBTi Committed</Badge>
          <Btn small primary><Target size={13} /> Ziel einreichen</Btn>
        </div>
      </div>

      {/* KPI row */}
      <div data-tour="targets-kpis" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 20 }}>
        <Stat label="Baseline 2024" value={`${TOTAL.toLocaleString()}t`} sub="tCO₂e (S2 location-based)" icon={Factory} />
        <Stat label="Ziel 2030" value={`${TARGET_2030.toLocaleString()}t`} sub={`−${Math.round((1 - TARGET_2030 / TOTAL) * 100)}% vs. Baseline`} icon={Target} color={T.ok} />
        <Stat label="Massnahmen-Pipeline" value={`${totalSaving}t`} sub={`${pctToTarget}% des Ziels gedeckt`} icon={TrendingDown} color={T.sec} />
        <Stat label="Verbleibend" value={`${gap2030 - totalSaving}t`} sub="Lücke zu 2030-Ziel" icon={AlertCircle} color={T.warn} />
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 2, borderBottom: `2px solid ${T.brd}`, marginBottom: 16 }}>
        {["Übersicht", "Massnahmen", "Rahmenwerke"].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ padding: "8px 16px", border: "none", background: "none", fontWeight: 600, fontSize: 13, color: tab === t ? T.pri : T.txL, borderBottom: tab === t ? `2px solid ${T.pri}` : "2px solid transparent", marginBottom: -2, cursor: "pointer" }}>{t}</button>
        ))}
      </div>

      {tab === "Übersicht" && (
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16 }}>
          <Card>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>Emissionspfad vs. SBTi-Ziel</h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={TARGETS_DATA} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
                <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} unit="t" domain={["dataMin - 100", "dataMax + 100"]} />
                <Tooltip formatter={(v) => v ? `${v} tCO₂e` : "—"} />
                <Line type="monotone" dataKey="target" stroke={T.pri} strokeWidth={2} strokeDasharray="5 4" dot={{ r: 3 }} name="SBTi-Pfad" />
                <Line type="monotone" dataKey="actual" stroke={T.sec} strokeWidth={2.5} dot={{ r: 4 }} name="Ist" connectNulls={false} />
              </LineChart>
            </ResponsiveContainer>
            <div style={{ display: "flex", gap: 16, marginTop: 8, fontSize: 11, color: T.txL }}>
              <span style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ width: 20, height: 2, background: T.pri, display: "inline-block", borderTop: `2px dashed ${T.pri}` }} />SBTi-Pfad</span>
              <span style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ width: 20, height: 2, background: T.sec, display: "inline-block" }} />Ist-Emissionen</span>
            </div>
          </Card>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Card>
              <div style={{ fontSize: 11, fontWeight: 600, color: T.txL, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 }}>Fortschritt 2030</div>
              <div style={{ marginBottom: 6 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                  <span>Pipeline deckt Ziel</span><strong style={{ color: T.pri }}>{pctToTarget}%</strong>
                </div>
                <div style={{ height: 8, borderRadius: 4, background: T.gray, overflow: "hidden" }}>
                  <div style={{ width: `${Math.min(pctToTarget, 100)}%`, height: "100%", background: `linear-gradient(90deg, ${T.g1}, ${T.g2})`, borderRadius: 4 }} />
                </div>
              </div>
              <div style={{ fontSize: 11, color: T.txL, marginTop: 8 }}>Noch {gap2030 - totalSaving}t ungedeckt — neue Massnahmen nötig.</div>
            </Card>
            <Card>
              <div style={{ fontSize: 11, fontWeight: 600, color: T.txL, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 }}>Reduktion nach Scope</div>
              {byScope.map(s => (
                <div key={s.label} style={{ marginBottom: 8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 3 }}>
                    <span>{s.label}</span><span style={{ color: s.color, fontWeight: 600 }}>{s.pct}%</span>
                  </div>
                  <div style={{ height: 5, borderRadius: 3, background: T.gray, overflow: "hidden" }}>
                    <div style={{ width: `${s.pct}%`, height: "100%", background: s.color, borderRadius: 3 }} />
                  </div>
                </div>
              ))}
            </Card>
          </div>
        </div>
      )}

      {tab === "Massnahmen" && (
        <Card style={{ padding: 0 }}>
          <div style={{ padding: "12px 20px", borderBottom: `1px solid ${T.brd}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>Massnahmen-Pipeline</span>
            <Btn small primary><Plus size={13} /> Massnahme</Btn>
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${T.brd}` }}>
                {["Massnahme", "Scope", "Einsparung", "Investition", "Jahr", "Status"].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "10px 20px", color: T.txL, fontWeight: 600, fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {initiatives.map((item, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${T.brd}` }}>
                  <td style={{ padding: "10px 20px", fontWeight: 500 }}>{item.name}</td>
                  <td style={{ padding: "10px 20px" }}><Badge>{item.scope}</Badge></td>
                  <td style={{ padding: "10px 20px", fontWeight: 700, color: T.ok }}>−{item.saving}t</td>
                  <td style={{ padding: "10px 20px", color: T.txL }}>{item.cost}</td>
                  <td style={{ padding: "10px 20px", color: T.txL }}>{item.year}</td>
                  <td style={{ padding: "10px 20px" }}>
                    <Badge v={item.status === "abgeschlossen" ? "verified" : item.status === "in Umsetzung" ? "estimated" : "pending"}>
                      {item.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ padding: "12px 20px", background: T.gray, borderTop: `1px solid ${T.brd}`, display: "flex", justifyContent: "space-between", fontSize: 13 }}>
            <span style={{ color: T.txL }}>Total Pipeline</span>
            <strong style={{ color: T.ok }}>−{totalSaving}t CO₂e/yr</strong>
          </div>
        </Card>
      )}

      {tab === "Rahmenwerke" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {frameworks.map((fw, i) => (
            <Card key={i}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <Shield size={16} color={T.pri} />
                    <h3 style={{ fontSize: 15, fontWeight: 700 }}>{fw.name}</h3>
                    <Badge v={fw.badge}>{fw.status}</Badge>
                  </div>
                  <div style={{ display: "flex", gap: 20, fontSize: 12, color: T.txL }}>
                    <span><strong style={{ color: T.tx }}>Reduktion:</strong> {fw.reduction}</span>
                    <span><strong style={{ color: T.tx }}>Scope:</strong> {fw.scope}</span>
                    <span><strong style={{ color: T.tx }}>Deadline:</strong> {fw.deadline}</span>
                  </div>
                </div>
                <Btn small><ExternalLink size={12} /> Details</Btn>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

// Geführte Tour: Overlay mit Spotlight auf data-tour-Elemente plus Popover.
const GuidedTour = ({ step, onNext, onPrev, onClose }) => {
  const t = TOUR[step];
  const [rect, setRect] = useState(null);
  useEffect(() => {
    if (!t.target) { setRect(null); return; }
    const measure = () => {
      const el = document.querySelector(`[data-tour="${t.target}"]`);
      if (!el) { setRect(null); return; }
      if (typeof el.scrollIntoView === "function") { try { el.scrollIntoView({ block: "center", inline: "nearest" }); } catch { /* jsdom */ } }
      const r = el.getBoundingClientRect();
      setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
    };
    // Kurz warten, bis der Ziel-Screen gerendert und gescrollt ist.
    const timer = setTimeout(measure, 80);
    window.addEventListener("resize", measure);
    return () => { clearTimeout(timer); window.removeEventListener("resize", measure); };
  }, [step, t.target]);

  const P = 8, popW = 340, popH = 240;
  let popStyle;
  if (!rect) popStyle = { top: "50%", left: "50%", transform: "translate(-50%, -50%)" };
  else if (window.innerWidth - (rect.left + rect.width) > popW + 48) popStyle = { top: Math.max(16, Math.min(rect.top, window.innerHeight - popH - 16)), left: rect.left + rect.width + 24 };
  else if (rect.top > popH + 32) popStyle = { top: rect.top - popH - 4, left: Math.max(16, Math.min(rect.left, window.innerWidth - popW - 24)) };
  else popStyle = { top: Math.min(rect.top + rect.height + 20, window.innerHeight - popH - 16), left: Math.max(16, Math.min(rect.left, window.innerWidth - popW - 24)) };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000 }}>
      {rect
        ? <div style={{ position: "fixed", top: rect.top - P, left: rect.left - P, width: rect.width + 2 * P, height: rect.height + 2 * P, borderRadius: 12, border: `2px solid ${T.pri}`, boxShadow: "0 0 0 9999px rgba(15,23,42,0.55)", pointerEvents: "none", transition: "all 0.25s ease" }} />
        : <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.55)" }} />}
      <div role="dialog" aria-modal="true" aria-label={t.title} style={{ position: "fixed", width: popW, background: "#fff", borderRadius: 12, padding: 18, boxShadow: "0 12px 40px rgba(0,0,0,0.35)", ...popStyle }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: T.pri }}>{step + 1} / {TOUR.length}</span>
          <button onClick={onClose} aria-label="Tour beenden" style={{ background: "none", border: "none", cursor: "pointer", color: T.txL, padding: 2 }}><X size={16} /></button>
        </div>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>{t.title}</h3>
        <p style={{ fontSize: 13, lineHeight: 1.65, color: T.tx, marginBottom: 14 }}>{t.body}</p>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <Btn small onClick={onPrev} disabled={step === 0}>← Zurück</Btn>
          <Btn small primary onClick={step === TOUR.length - 1 ? onClose : onNext}>{step === TOUR.length - 1 ? "Fertig" : "Weiter →"}</Btn>
        </div>
      </div>
    </div>
  );
};

// MAIN APP
export default function CarbonLinkPrototype() {
  const [screen, setScreen] = useState("s-dashboard");
  const [role, setRole] = useState("supplier");
  const [tourStep, setTourStep] = useState(null);
  const [wizardForceStep, setWizardForceStep] = useState(null);

  const endTour = () => {
    setTourStep(null); setWizardForceStep(null);
    try { localStorage.setItem(TOUR_SEEN_KEY, "1"); } catch { /* Storage nicht verfügbar */ }
  };
  const gotoTour = (i) => {
    if (i < 0 || i >= TOUR.length) return endTour();
    const t = TOUR[i];
    setRole(t.role); setScreen(t.screen);
    setWizardForceStep(t.wizardStep != null ? t.wizardStep : null);
    setTourStep(i);
  };
  // Auto-Start beim ersten Öffnen (bzw. nach Hochzählen von TOUR_SEEN_KEY).
  useEffect(() => { try { if (!localStorage.getItem(TOUR_SEEN_KEY)) gotoTour(0); } catch { /* noop */ } }, []);

  const screens = {
    "s-onboard": <SOnboard go={setScreen} />, "s-wizard": <SWizard go={setScreen} forceStep={wizardForceStep} />, "s-upload": <SUpload go={setScreen} />,
    "s-profile": <SProfile />, "s-dashboard": <SDash />, "s-insights": <SInsights go={setScreen} />, "s-inventory": <SInventory />, "s-targets": <STargets />,
    "b-dashboard": <BDash />, "b-upload": <BUpload />, "b-coverage": <BCoverage />,
    "b-suppliers": <BSuppliers />, "b-allocation": <BAllocation />, "b-report": <BReport />,
    "connections": <Connections />, "team": <Team />, "account": <Account />,
  };
  return (
    <div style={{ display: "flex", fontFamily: "'DM Sans', 'Segoe UI', sans-serif", background: T.bg, minHeight: "100vh", color: T.tx }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      <Sidebar screen={screen} setScreen={setScreen} role={role} setRole={setRole} startTour={() => gotoTour(0)} />
      <div style={{ flex: 1, padding: "20px 24px", overflowY: "auto", maxHeight: "100vh" }}>{screens[screen]}</div>
      {tourStep != null && <GuidedTour step={tourStep} onNext={() => gotoTour(tourStep + 1)} onPrev={() => gotoTour(tourStep - 1)} onClose={endTour} />}
    </div>
  );
}
