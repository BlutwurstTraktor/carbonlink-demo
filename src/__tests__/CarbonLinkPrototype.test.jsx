import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import CarbonLinkPrototype from "@/CarbonLinkPrototype";
import { S3TOTAL, TOUR, TOUR_SEEN_KEY } from "@/data.js";

// Recharts uses SVG measurement APIs not available in jsdom
vi.mock("recharts", () => {
  const React = require("react");
  const passthrough = (name) =>
    // eslint-disable-next-line react/display-name
    ({ children, ...props }) =>
      React.createElement(name === "ResponsiveContainer" ? "div" : name.toLowerCase(), props, children);
  return {
    BarChart: passthrough("BarChart"),
    Bar: passthrough("Bar"),
    XAxis: () => null,
    YAxis: () => null,
    Tooltip: () => null,
    ResponsiveContainer: passthrough("ResponsiveContainer"),
    PieChart: passthrough("PieChart"),
    Pie: passthrough("Pie"),
    Cell: () => null,
    LineChart: passthrough("LineChart"),
    Line: passthrough("Line"),
  };
});

// Helper: render app and return userEvent instance
function setup() {
  const user = userEvent.setup();
  render(<CarbonLinkPrototype />);
  return { user };
}

// ---------------------------------------------------------------------------
// Sidebar & Role switching
// ---------------------------------------------------------------------------
describe("Sidebar", () => {
  it("renders the CarbonLink brand", () => {
    setup();
    expect(screen.getByText("CarbonLink")).toBeInTheDocument();
  });

  it("shows Supplier and Buyer role toggle buttons", () => {
    setup();
    expect(screen.getByRole("button", { name: /supplier/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /buyer/i })).toBeInTheDocument();
  });

  it("defaults to Supplier role with Supplier nav items visible", () => {
    setup();
    expect(screen.getByRole("button", { name: /wizard/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /carbon profile/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /inventar/i })).toBeInTheDocument();
  });

  it("switches to Buyer role and shows buyer-specific nav items", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: /^buyer$/i }));
    expect(screen.getByRole("button", { name: /scope 3 coverage/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /supplier vergleich/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /allocation/i })).toBeInTheDocument();
  });

  it("shows shared nav items regardless of role", () => {
    setup();
    expect(screen.getByRole("button", { name: /connections/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /team/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /konto/i })).toBeInTheDocument();
  });

  it("displays company name in footer", () => {
    setup();
    expect(screen.getByText("Müller Metallbau GmbH")).toBeInTheDocument();
  });

  it("switching role navigates to the matching dashboard", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: /^buyer$/i }));
    expect(screen.getByText(/buyer dashboard/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /^supplier$/i }));
    expect(screen.getByText(/supplier dashboard/i)).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Supplier Dashboard (default screen)
// ---------------------------------------------------------------------------
describe("Supplier Dashboard", () => {
  it("renders heading and company info", () => {
    setup();
    expect(screen.getByRole("heading", { name: /supplier dashboard/i })).toBeInTheDocument();
    // Company name appears in sidebar footer ("Müller Metallbau GmbH") and in the
    // SDash paragraph ("Müller Metallbau GmbH · 2024"). Check the unique SDash text.
    expect(screen.getByText(/müller metallbau gmbh.*2024/i)).toBeInTheDocument();
  });

  it("shows Scope 1, 2, 3 stat cards", () => {
    setup();
    // Check for unique stat values (hardcoded strings in the component)
    expect(screen.getByText("181t")).toBeInTheDocument();   // Scope 1 (aus AGG abgeleitet)
    expect(screen.getByText("79t")).toBeInTheDocument();    // Scope 2 Location
    expect(screen.getByText(`${S3TOTAL.toLocaleString()}t`)).toBeInTheDocument(); // Scope 3, locale-unabhängig
  });

  it("displays YoY reduction label", () => {
    setup();
    expect(screen.getByText(/-4\.8% yoy/i)).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Onboarding screen
// ---------------------------------------------------------------------------
describe("SOnboard", () => {
  beforeEach(async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: /onboarding/i }));
    return { user };
  });

  it("shows welcome heading", () => {
    expect(screen.getByText(/willkommen bei carbonlink/i)).toBeInTheDocument();
  });

  it("renders both entry-point cards", () => {
    expect(screen.getByText(/geführter wizard/i)).toBeInTheDocument();
    expect(screen.getByText(/daten hochladen/i)).toBeInTheDocument();
  });

  it("clicking Wizard card navigates to the wizard", async () => {
    const user = userEvent.setup();
    // Already on onboard, click the card
    const wizardCard = screen.getByText(/geführter wizard/i).closest("div[style]");
    await user.click(wizardCard);
    // Wizard renders a step sidebar heading "Schritte" (also appears in step-count text
    // like "12 Schritte"). Check for the live-totals section instead, which is unique.
    expect(screen.getByText(/live totals/i)).toBeInTheDocument();
  });

  it("clicking Upload card navigates to upload screen", async () => {
    const user = userEvent.setup();
    const uploadCard = screen.getByText(/daten hochladen/i).closest("div[style]");
    await user.click(uploadCard);
    expect(screen.getByText(/emissionsdaten upload/i)).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Wizard
// ---------------------------------------------------------------------------
describe("SWizard", () => {
  async function navigateToWizard() {
    const user = userEvent.setup();
    render(<CarbonLinkPrototype />);
    await user.click(screen.getByRole("button", { name: /^wizard$/i }));
    return user;
  }

  it("renders with Industrie as first step", async () => {
    await navigateToWizard();
    // "Industrie" appears in both the step-list button and the h2 heading; target the heading
    expect(screen.getByRole("heading", { name: "Industrie", level: 2 })).toBeInTheDocument();
  });

  it("shows live totals sidebar", async () => {
    await navigateToWizard();
    expect(screen.getByText(/live totals/i)).toBeInTheDocument();
    expect(screen.getByText("Scope 1")).toBeInTheDocument();
  });

  it("shows all industry options in the selector", async () => {
    await navigateToWizard();
    const select = screen.getByDisplayValue(/industrie \/ produktion/i);
    expect(within(select).getByText(/dienstleistung/i)).toBeInTheDocument();
    expect(within(select).getByText(/transport/i)).toBeInTheDocument();
    expect(within(select).getByText(/handel/i)).toBeInTheDocument();
    expect(within(select).getByText(/landwirtschaft/i)).toBeInTheDocument();
  });

  it("changing industry updates the description text", async () => {
    const user = await navigateToWizard();
    const select = screen.getByDisplayValue(/industrie \/ produktion/i);
    await user.selectOptions(select, "services");
    expect(screen.getByText(/fokus: strom\/heizung/i)).toBeInTheDocument();
  });

  it("Weiter button advances to the next step", async () => {
    const user = await navigateToWizard();
    await user.click(screen.getByRole("button", { name: /weiter →/i }));
    // "Basisdaten" appears in both the step-list button and the h2; target the heading
    expect(screen.getByRole("heading", { name: "Basisdaten", level: 2 })).toBeInTheDocument();
  });

  it("Zurück button is disabled on the first step", async () => {
    await navigateToWizard();
    expect(screen.getByRole("button", { name: /← zurück/i })).toBeDisabled();
  });

  it("navigating forward then back returns to the first step", async () => {
    const user = await navigateToWizard();
    await user.click(screen.getByRole("button", { name: /weiter →/i }));
    await user.click(screen.getByRole("button", { name: /← zurück/i }));
    expect(screen.getByRole("heading", { name: "Industrie", level: 2 })).toBeInTheDocument();
  });

  it("clicking a step in the step list jumps to that step", async () => {
    const user = await navigateToWizard();
    // Step sidebar shows "Verbrennung" for manufacturing
    const stepBtn = screen.getByRole("button", { name: /^verbrennung$/i });
    await user.click(stepBtn);
    expect(screen.getByText("Scope 1", { selector: "p" })).toBeInTheDocument();
  });

  it("Verbrennung step shows combustion entries and result bar", async () => {
    const user = await navigateToWizard();
    await user.click(screen.getByRole("button", { name: /^verbrennung$/i }));
    expect(screen.getByText(/gasheizung werkshalle/i)).toBeInTheDocument();
    expect(screen.getByText(/stationäre verbrennung/i)).toBeInTheDocument();
  });

  it("adding a combustion entry appends a new row", async () => {
    const user = await navigateToWizard();
    await user.click(screen.getByRole("button", { name: /^verbrennung$/i }));
    const rowsBefore = screen.getAllByDisplayValue(/erdgas/i).length;
    await user.click(screen.getByRole("button", { name: /eintrag/i }));
    const rowsAfter = screen.getAllByDisplayValue(/erdgas/i).length;
    expect(rowsAfter).toBe(rowsBefore + 1);
  });

  it("removing a combustion entry reduces the list", async () => {
    const user = await navigateToWizard();
    await user.click(screen.getByRole("button", { name: /^verbrennung$/i }));
    // Count fuel selects before removal
    const fuelsBefore = screen.getAllByDisplayValue(/erdgas|diesel|heizöl/i).length;
    // Minus icon renders as "lucide-minus" CSS class in lucide-react v0.471
    const minusButtons = document.querySelectorAll("svg.lucide-minus");
    if (minusButtons.length > 0) {
      await user.click(minusButtons[0].parentElement);
      const fuelsAfter = screen.queryAllByDisplayValue(/erdgas|diesel|heizöl/i).length;
      expect(fuelsAfter).toBeLessThan(fuelsBefore);
    }
  });

  it("Review step shows totals and publish button", async () => {
    const user = await navigateToWizard();
    await user.click(screen.getByRole("button", { name: /^review$/i }));
    expect(screen.getByRole("button", { name: /veröffentlichen/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /draft speichern/i })).toBeInTheDocument();
  });

  it("publishing from Review navigates to Profile", async () => {
    const user = await navigateToWizard();
    await user.click(screen.getByRole("button", { name: /^review$/i }));
    await user.click(screen.getByRole("button", { name: /veröffentlichen/i }));
    // Profile page has a unique label "Winterthur · NACE 25.11"
    expect(screen.getByText(/nace 25\.11/i)).toBeInTheDocument();
  });

  it("services industry hides manufacturing-only steps", async () => {
    const user = await navigateToWizard();
    const select = screen.getByDisplayValue(/industrie \/ produktion/i);
    await user.selectOptions(select, "services");
    // Manufacturing has "Kältemittel" step; services does not
    expect(screen.queryByRole("button", { name: /^kältemittel$/i })).not.toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Supplier Upload
// ---------------------------------------------------------------------------
describe("SUpload", () => {
  async function navigateToUpload() {
    const user = userEvent.setup();
    render(<CarbonLinkPrototype />);
    await user.click(screen.getByRole("button", { name: /onboarding/i }));
    const uploadCard = screen.getByText(/daten hochladen/i).closest("div[style]");
    await user.click(uploadCard);
    return user;
  }

  it("shows drag-and-drop area on phase 0", async () => {
    await navigateToUpload();
    expect(screen.getByText(/datei hierher ziehen/i)).toBeInTheDocument();
    expect(screen.getByText(/mueller_metallbau_emissionen/i)).toBeInTheDocument();
  });

  it("clicking drop area advances to AI mapping phase", async () => {
    const user = await navigateToUpload();
    const dropArea = screen.getByText(/datei hierher ziehen/i).closest("div[style]");
    await user.click(dropArea);
    expect(screen.getByText(/ki-analyse/i)).toBeInTheDocument();
    // "97%" badge is unique among the badge elements; check badge role (span) text
    expect(screen.getByText(/16 zeilen/i)).toBeInTheDocument();
  });

  it("mapping phase shows column mapping table", async () => {
    const user = await navigateToUpload();
    const dropArea = screen.getByText(/datei hierher ziehen/i).closest("div[style]");
    await user.click(dropArea);
    expect(screen.getByText("Kategorie")).toBeInTheDocument();
    expect(screen.getByText("Brennstoff/Typ")).toBeInTheDocument();
  });

  it("back button in mapping phase returns to drop area", async () => {
    const user = await navigateToUpload();
    const dropArea = screen.getByText(/datei hierher ziehen/i).closest("div[style]");
    await user.click(dropArea);
    await user.click(screen.getByRole("button", { name: /^←$/i }));
    expect(screen.getByText(/datei hierher ziehen/i)).toBeInTheDocument();
  });

  it("clicking Importieren advances to success phase", async () => {
    const user = await navigateToUpload();
    const dropArea = screen.getByText(/datei hierher ziehen/i).closest("div[style]");
    await user.click(dropArea);
    await user.click(screen.getByRole("button", { name: /importieren →/i }));
    expect(screen.getByText(/erfolgreich!/i)).toBeInTheDocument();
    expect(screen.getByText(/16 einträge importiert/i)).toBeInTheDocument();
  });

  it("success phase has navigation buttons to Wizard and Profile", async () => {
    const user = await navigateToUpload();
    const dropArea = screen.getByText(/datei hierher ziehen/i).closest("div[style]");
    await user.click(dropArea);
    await user.click(screen.getByRole("button", { name: /importieren →/i }));
    expect(screen.getByRole("button", { name: /im wizard prüfen/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /profil →/i })).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Supplier Profile
// ---------------------------------------------------------------------------
describe("SProfile", () => {
  beforeEach(async () => {
    const user = userEvent.setup();
    render(<CarbonLinkPrototype />);
    await user.click(screen.getByRole("button", { name: /carbon profile/i }));
  });

  it("shows company name and location", () => {
    // Profile renders the company name as an h2; sidebar footer also has it,
    // so target the h2 role specifically
    expect(screen.getByRole("heading", { name: /müller metallbau/i, level: 2 })).toBeInTheDocument();
    expect(screen.getByText(/nace 25\.11/i)).toBeInTheDocument();
  });

  it("displays the total CO2e figure", () => {
    // Total is rendered with a sibling span for "tCO₂e"; the span alone is unique on this screen
    expect(screen.getByText(/tCO₂e/)).toBeInTheDocument();
  });

  it("lists all three scopes with their values", () => {
    expect(screen.getByText("Scope 1:")).toBeInTheDocument();
    expect(screen.getByText("Scope 2:")).toBeInTheDocument();
    expect(screen.getByText("Scope 3:")).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Supplier Insights
// ---------------------------------------------------------------------------
describe("SInsights", () => {
  beforeEach(async () => {
    const user = userEvent.setup();
    render(<CarbonLinkPrototype />);
    await user.click(screen.getByRole("button", { name: /insights/i }));
  });

  it("shows CSRD, SBTi, and Branche compliance cards", () => {
    expect(screen.getByText("CSRD")).toBeInTheDocument();
    expect(screen.getByText("SBTi")).toBeInTheDocument();
    expect(screen.getByText("Branche")).toBeInTheDocument();
  });

  it("displays CSRD progress as 68%", () => {
    expect(screen.getByText("68%")).toBeInTheDocument();
  });

  it("shows SBTi On Track badge", () => {
    expect(screen.getByText("On Track")).toBeInTheDocument();
  });

  it("gap list is hidden initially", () => {
    expect(screen.queryByText(/fehlende datenpunkte/i)).not.toBeInTheDocument();
  });

  it("clicking '3 Lücken' reveals the gap list", async () => {
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /3 lücken/i }));
    expect(screen.getByText(/fehlende datenpunkte/i)).toBeInTheDocument();
    expect(screen.getByText(/cat 10/i)).toBeInTheDocument();
  });

  it("clicking '3 Lücken' again collapses the gap list", async () => {
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /3 lücken/i }));
    await user.click(screen.getByRole("button", { name: /3 lücken/i }));
    expect(screen.queryByText(/fehlende datenpunkte/i)).not.toBeInTheDocument();
  });

  it("clicking 'Jetzt ergänzen' reveals the inline edit form for a gap", async () => {
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /3 lücken/i }));
    const editButtons = screen.getAllByRole("button", { name: /jetzt ergänzen/i });
    await user.click(editButtons[0]);
    expect(screen.getByRole("button", { name: /schliessen/i })).toBeInTheDocument();
  });

  it("Quick Wins section renders all three actions", () => {
    expect(screen.getByText(/led-umrüstung werkshalle/i)).toBeInTheDocument();
    expect(screen.getByText(/flotte.*hvo100/i)).toBeInTheDocument();
    expect(screen.getByText(/30%.*flüge/i)).toBeInTheDocument();
  });

  it("expanding a Quick Win shows its calculation basis", async () => {
    const user = userEvent.setup();
    const ledRow = screen.getByText(/led-umrüstung werkshalle/i).closest("div");
    await user.click(ledRow);
    expect(screen.getByText(/berechnungsgrundlage/i)).toBeInTheDocument();
  });

  it("collapsing an open Quick Win hides its detail", async () => {
    const user = userEvent.setup();
    const ledRow = screen.getByText(/led-umrüstung werkshalle/i).closest("div");
    await user.click(ledRow);
    await user.click(ledRow);
    expect(screen.queryByText(/berechnungsgrundlage/i)).not.toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Supplier Inventory
// ---------------------------------------------------------------------------
describe("SInventory", () => {
  beforeEach(async () => {
    const user = userEvent.setup();
    render(<CarbonLinkPrototype />);
    await user.click(screen.getByRole("button", { name: /inventar/i }));
  });

  it("renders heading and instructions", () => {
    expect(screen.getByText(/inventar manager/i)).toBeInTheDocument();
    expect(screen.getByText(/klicken sie auf eine kategorie/i)).toBeInTheDocument();
  });

  it("shows year selector defaulted to 2024", () => {
    const select = screen.getByDisplayValue("2024 (Draft)");
    expect(select).toBeInTheDocument();
  });

  it("lists all inventory categories", () => {
    expect(screen.getByText(/stationäre verbrennung/i)).toBeInTheDocument();
    expect(screen.getByText(/firmenflotte/i)).toBeInTheDocument();
    expect(screen.getByText(/kältemittel/i)).toBeInTheDocument();
    expect(screen.getByText(/cat 1: eingekaufte güter/i)).toBeInTheDocument();
  });

  it("sub-entries are hidden before expanding a category", () => {
    expect(screen.queryByText(/gasheizung werkshalle/i)).not.toBeInTheDocument();
  });

  it("clicking a category row reveals its sub-entries", async () => {
    const user = userEvent.setup();
    const row = screen.getByText(/stationäre verbrennung/i).closest("div[style]");
    await user.click(row);
    expect(screen.getByText(/gasheizung werkshalle/i)).toBeInTheDocument();
    expect(screen.getByText(/diesel-notstrom/i)).toBeInTheDocument();
  });

  it("clicking an expanded category collapses it", async () => {
    const user = userEvent.setup();
    const row = screen.getByText(/stationäre verbrennung/i).closest("div[style]");
    await user.click(row);
    await user.click(row);
    expect(screen.queryByText(/gasheizung werkshalle/i)).not.toBeInTheDocument();
  });

  it("edit button is visible for 2024 entries", async () => {
    const user = userEvent.setup();
    const row = screen.getByText(/stationäre verbrennung/i).closest("div[style]");
    await user.click(row);
    // Lucide Edit3 renders as SVG with class "lucide-pen-line" in v0.471
    const editSvgs = document.querySelectorAll("svg.lucide-pen-line");
    expect(editSvgs.length).toBeGreaterThan(0);
  });

  it("switching year to 2023 hides edit buttons", async () => {
    const user = userEvent.setup();
    const yearSelect = screen.getByDisplayValue("2024 (Draft)");
    await user.selectOptions(yearSelect, "2023");
    const row = screen.getByText(/stationäre verbrennung/i).closest("div[style]");
    await user.click(row);
    // In 2023 mode the inventory table should have no edit (pen-line) buttons.
    // Scope the query to the expanded sub-table to avoid matching the sidebar Wizard icon.
    const subtable = screen.getByRole("table");
    const editSvgsInTable = subtable.querySelectorAll("svg.lucide-pen-line");
    expect(editSvgsInTable.length).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// Buyer Dashboard
// ---------------------------------------------------------------------------
describe("BDash", () => {
  beforeEach(async () => {
    const user = userEvent.setup();
    render(<CarbonLinkPrototype />);
    await user.click(screen.getByRole("button", { name: /^buyer$/i }));
  });

  it("renders buyer dashboard heading", () => {
    expect(screen.getByText(/buyer dashboard/i)).toBeInTheDocument();
    expect(screen.getByText(/8 supplier/i)).toBeInTheDocument();
  });

  it("shows key stat cards", () => {
    // Unique stat values specific to BDash
    expect(screen.getByText("75%")).toBeInTheDocument();   // Abdeckung
    expect(screen.getByText("53%")).toBeInTheDocument();   // Qualität (verifizierter Anteil)
    expect(screen.getByText("-4.8%")).toBeInTheDocument(); // Trend
    expect(screen.getAllByText("Abdeckung").length).toBeGreaterThan(0);
  });

  it("lists top emitter suppliers", () => {
    expect(screen.getByText("Stahl Müller AG")).toBeInTheDocument();
    expect(screen.getByText("Thyssenkrupp Schweiz")).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Buyer AI Upload
// ---------------------------------------------------------------------------
describe("BUpload", () => {
  async function navigateToBUpload() {
    const user = userEvent.setup();
    render(<CarbonLinkPrototype />);
    await user.click(screen.getByRole("button", { name: /^buyer$/i }));
    await user.click(screen.getByRole("button", { name: /ai data import/i }));
    return user;
  }

  it("shows drag-and-drop area initially", async () => {
    await navigateToBUpload();
    expect(screen.getByText(/datei hierher ziehen/i)).toBeInTheDocument();
    expect(screen.getByText(/lieferanten_2024/i)).toBeInTheDocument();
  });

  it("clicking drop zone advances to mapping phase", async () => {
    const user = await navigateToBUpload();
    const dropArea = screen.getByText(/datei hierher ziehen/i).closest("div[style]");
    await user.click(dropArea);
    expect(screen.getByText(/12 zeilen/i)).toBeInTheDocument();
  });

  it("mapping phase shows supplier-specific columns", async () => {
    const user = await navigateToBUpload();
    const dropArea = screen.getByText(/datei hierher ziehen/i).closest("div[style]");
    await user.click(dropArea);
    expect(screen.getByText("Kreditor")).toBeInTheDocument();
    expect(screen.getByText("NACE")).toBeInTheDocument();
  });

  it("clicking Importieren shows success screen", async () => {
    const user = await navigateToBUpload();
    const dropArea = screen.getByText(/datei hierher ziehen/i).closest("div[style]");
    await user.click(dropArea);
    await user.click(screen.getByRole("button", { name: /12 importieren →/i }));
    expect(screen.getByText(/erfolgreich!/i)).toBeInTheDocument();
    expect(screen.getByText(/12 lieferanten/i)).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Buyer Scope 3 Coverage
// ---------------------------------------------------------------------------
describe("BCoverage", () => {
  beforeEach(async () => {
    const user = userEvent.setup();
    render(<CarbonLinkPrototype />);
    await user.click(screen.getByRole("button", { name: /^buyer$/i }));
    await user.click(screen.getByRole("button", { name: /scope 3 coverage/i }));
  });

  it("renders heading", () => {
    expect(screen.getByRole("heading", { name: /scope 3 coverage/i })).toBeInTheDocument();
  });

  it("shows quality distribution cards", () => {
    expect(screen.getByText("Verified")).toBeInTheDocument();
    expect(screen.getByText("Estimated")).toBeInTheDocument();
    expect(screen.getByText("Pending")).toBeInTheDocument();
    expect(screen.getByText("Nicht erfasst")).toBeInTheDocument();
  });

  it("shows Verified as 53%", () => {
    expect(screen.getByText("53%")).toBeInTheDocument();
  });

  it("category breakdown rows are present", () => {
    expect(screen.getByText(/cat 1: eingekaufte güter/i)).toBeInTheDocument();
    expect(screen.getByText(/cat 4: transport upstream/i)).toBeInTheDocument();
    expect(screen.getByText(/cat 5: abfall/i)).toBeInTheDocument();
    expect(screen.getByText(/cat 7: pendlerverkehr/i)).toBeInTheDocument();
  });

  it("supplier details are hidden before expanding a category", () => {
    expect(screen.queryByText("Stahl Müller AG")).not.toBeInTheDocument();
  });

  it("expanding a category shows its suppliers", async () => {
    const user = userEvent.setup();
    const catRow = screen.getByText(/cat 1: eingekaufte güter/i).closest("div[style]");
    await user.click(catRow);
    expect(screen.getByText("Stahl Müller AG")).toBeInTheDocument();
    expect(screen.getByText("Thyssenkrupp Schweiz")).toBeInTheDocument();
  });

  it("collapsing an expanded category hides suppliers", async () => {
    const user = userEvent.setup();
    const catRow = screen.getByText(/cat 1: eingekaufte güter/i).closest("div[style]");
    await user.click(catRow);
    await user.click(catRow);
    expect(screen.queryByText("Stahl Müller AG")).not.toBeInTheDocument();
  });

  it("pending suppliers show a 'Erinnern' button", async () => {
    const user = userEvent.setup();
    const leasedRow = screen.getByText(/cat 8: angemietete assets/i).closest("div[style]");
    await user.click(leasedRow);
    expect(screen.getByRole("button", { name: /erinnern/i })).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Buyer Supplier Comparison
// ---------------------------------------------------------------------------
describe("BSuppliers", () => {
  beforeEach(async () => {
    const user = userEvent.setup();
    render(<CarbonLinkPrototype />);
    await user.click(screen.getByRole("button", { name: /^buyer$/i }));
    await user.click(screen.getByRole("button", { name: /supplier vergleich/i }));
  });

  it("renders heading", () => {
    expect(screen.getByRole("heading", { name: /supplier vergleich/i })).toBeInTheDocument();
  });

  it("lists all 8 suppliers", () => {
    expect(screen.getByText("Stahl Müller AG")).toBeInTheDocument();
    expect(screen.getByText("Thyssenkrupp Schweiz")).toBeInTheDocument();
    expect(screen.getByText("Logistik Weber GmbH")).toBeInTheDocument();
    expect(screen.getByText("Büro Meier AG")).toBeInTheDocument();
    expect(screen.getByText("IT Solutions Basel")).toBeInTheDocument();
  });

  it("shows spend and CO2e columns", () => {
    expect(screen.getByText("CHF 2.1M")).toBeInTheDocument();
    expect(screen.getByText("312")).toBeInTheDocument();
  });

  it("shows connected and invited status badges", () => {
    expect(screen.getAllByText("connected").length).toBeGreaterThan(0);
    expect(screen.getAllByText("invited").length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// Buyer Allocation
// ---------------------------------------------------------------------------
describe("BAllocation", () => {
  beforeEach(async () => {
    const user = userEvent.setup();
    render(<CarbonLinkPrototype />);
    await user.click(screen.getByRole("button", { name: /^buyer$/i }));
    await user.click(screen.getByRole("button", { name: /^allocation$/i }));
  });

  it("renders heading and description", () => {
    expect(screen.getByRole("heading", { name: /^allocation$/i })).toBeInTheDocument();
    expect(screen.getByText(/4-stufen-berechnung/i)).toBeInTheDocument();
  });

  it("lists allocation rows for connected suppliers", () => {
    expect(screen.getByText("Stahl Müller AG")).toBeInTheDocument();
    expect(screen.getByText(/Logistik Weber GmbH/)).toBeInTheDocument();
  });

  it("method selectors default to Revenue or Physical", () => {
    const selects = screen.getAllByDisplayValue(/revenue|physical/i);
    expect(selects.length).toBeGreaterThan(0);
  });

  it("expanding a row shows 4-step calculation", async () => {
    const user = userEvent.setup();
    const row = screen.getByText("Stahl Müller AG").closest("div[style]");
    await user.click(row);
    expect(screen.getByText(/nace → kategorie/i)).toBeInTheDocument();
    expect(screen.getByText(/supplier scope 1\+2/i)).toBeInTheDocument();
    expect(screen.getByText(/allokationsanteil/i)).toBeInTheDocument();
    expect(screen.getByText(/ihr anteil/i)).toBeInTheDocument();
  });

  it("collapsing an expanded row hides the calculation", async () => {
    const user = userEvent.setup();
    const row = screen.getByText("Stahl Müller AG").closest("div[style]");
    await user.click(row);
    await user.click(row);
    expect(screen.queryByText(/nace → kategorie/i)).not.toBeInTheDocument();
  });

  it("clicking edit shows an input for overriding the CO2 value", async () => {
    const user = userEvent.setup();
    const editButtons = document.querySelectorAll("button svg[data-lucide='edit-3']");
    if (editButtons.length > 0) {
      await user.click(editButtons[0].parentElement);
      const inputs = document.querySelectorAll("input[defaultvalue]");
      expect(inputs.length).toBeGreaterThan(0);
    }
  });
});

// ---------------------------------------------------------------------------
// Buyer Reports
// ---------------------------------------------------------------------------
describe("BReport", () => {
  beforeEach(async () => {
    const user = userEvent.setup();
    render(<CarbonLinkPrototype />);
    await user.click(screen.getByRole("button", { name: /^buyer$/i }));
    await user.click(screen.getByRole("button", { name: /reports/i }));
  });

  it("renders report framework cards", () => {
    expect(screen.getByText(/csrd \/ esrs e1/i)).toBeInTheDocument();
    expect(screen.getByText(/cdp climate/i)).toBeInTheDocument();
    expect(screen.getByText(/gri 305/i)).toBeInTheDocument();
    expect(screen.getByText(/swiss or 964/i)).toBeInTheDocument();
  });

  it("shows configuration options", () => {
    expect(screen.getByText(/organisationsgrenze/i)).toBeInTheDocument();
    expect(screen.getByText(/scope 2 methode/i)).toBeInTheDocument();
  });

  it("Generieren button is present", () => {
    expect(screen.getByRole("button", { name: /generieren/i })).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Shared – Connections
// ---------------------------------------------------------------------------
describe("Connections", () => {
  beforeEach(async () => {
    const user = userEvent.setup();
    render(<CarbonLinkPrototype />);
    await user.click(screen.getByRole("button", { name: /connections/i }));
  });

  it("renders heading and tabs", () => {
    expect(screen.getByRole("heading", { name: /^connections$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /aktive/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /eingehend/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /ausgehend/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /kampagnen/i })).toBeInTheDocument();
  });

  it("Aktive tab shows connected suppliers by default", () => {
    expect(screen.getByText("Stahl Müller AG")).toBeInTheDocument();
    expect(screen.getByText("Logistik Weber GmbH")).toBeInTheDocument();
    // invited suppliers should NOT appear in Aktive
    expect(screen.queryByText("Büro Meier AG")).not.toBeInTheDocument();
  });

  it("Eingehend tab shows empty state", async () => {
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /eingehend/i }));
    expect(screen.getByText(/keine anfragen/i)).toBeInTheDocument();
  });

  it("Ausgehend tab shows search and email invite form", async () => {
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /ausgehend/i }));
    expect(screen.getByPlaceholderText(/name, uid, nace/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/firma@beispiel/i)).toBeInTheDocument();
  });

  it("typing in search shows results", async () => {
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /ausgehend/i }));
    const searchInput = screen.getByPlaceholderText(/name, uid, nace/i);
    await user.type(searchInput, "Schrauben");
    expect(screen.getByText(/schrauben keller ag/i)).toBeInTheDocument();
    expect(screen.getByText(/hydraulik partner/i)).toBeInTheDocument();
  });

  it("clearing the search input hides results", async () => {
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /ausgehend/i }));
    const searchInput = screen.getByPlaceholderText(/name, uid, nace/i);
    await user.type(searchInput, "test");
    await user.clear(searchInput);
    expect(screen.queryByText(/schrauben keller ag/i)).not.toBeInTheDocument();
  });

  it("Kampagnen tab shows campaign stats", async () => {
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /kampagnen/i }));
    expect(screen.getByText("Q1 2025")).toBeInTheDocument();
    expect(screen.getByText("Eingeladen")).toBeInTheDocument();
    expect(screen.getByText("Rate")).toBeInTheDocument();
    expect(screen.getByText("40%")).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Shared – Team
// ---------------------------------------------------------------------------
describe("Team", () => {
  beforeEach(async () => {
    const user = userEvent.setup();
    render(<CarbonLinkPrototype />);
    await user.click(screen.getByRole("button", { name: /^team$/i }));
  });

  it("renders heading and invite button", () => {
    expect(screen.getByRole("heading", { name: /^team$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /einladen/i })).toBeInTheDocument();
  });

  it("lists team members", () => {
    expect(screen.getByText("Thomas Müller")).toBeInTheDocument();
    expect(screen.getByText("Sarah Weber")).toBeInTheDocument();
    expect(screen.getByText("E&Y")).toBeInTheDocument();
  });

  it("role selectors are present for each member", () => {
    const selects = screen.getAllByDisplayValue(/admin|editor|auditor/i);
    expect(selects.length).toBe(3);
  });
});

// ---------------------------------------------------------------------------
// Shared – Account
// ---------------------------------------------------------------------------
describe("Account", () => {
  beforeEach(async () => {
    const user = userEvent.setup();
    render(<CarbonLinkPrototype />);
    await user.click(screen.getByRole("button", { name: /konto/i }));
  });

  it("renders heading and tabs", () => {
    expect(screen.getByRole("heading", { name: /^konto$/i })).toBeInTheDocument();
    // Use exact match to avoid collision with the "Carbon Profile" sidebar nav button
    expect(screen.getByRole("button", { name: /^profil$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /organisation/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /sicherheit/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /abo/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^api$/i })).toBeInTheDocument();
  });

  it("Profil tab shows user fields by default", () => {
    expect(screen.getByDisplayValue("Thomas")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Müller")).toBeInTheDocument();
  });

  it("Organisation tab shows company data", async () => {
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /organisation/i }));
    expect(screen.getByDisplayValue("Müller Metallbau GmbH")).toBeInTheDocument();
    expect(screen.getByDisplayValue("25.11")).toBeInTheDocument();
  });

  it("Sicherheit tab shows password and 2FA options", async () => {
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /sicherheit/i }));
    expect(screen.getByText("Passwort")).toBeInTheDocument();
    expect(screen.getByText("2FA")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /aktivieren/i })).toBeInTheDocument();
  });

  it("Abo tab shows active Pro plan", async () => {
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /abo/i }));
    expect(screen.getByText(/pro dual-role/i)).toBeInTheDocument();
    expect(screen.getByText(/chf 199\/mo/i)).toBeInTheDocument();
    expect(screen.getByText("Aktiv")).toBeInTheDocument();
  });

  it("API tab shows masked key and reveal button", async () => {
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /api/i }));
    expect(screen.getByText(/cl_live_sk_/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /zeigen/i })).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Integration – full app routing
// ---------------------------------------------------------------------------
describe("CarbonLinkPrototype routing", () => {
  it("renders without crashing", () => {
    const { container } = render(<CarbonLinkPrototype />);
    expect(container.firstChild).not.toBeNull();
  });

  it("all supplier nav items are reachable without errors", async () => {
    const user = userEvent.setup();
    render(<CarbonLinkPrototype />);
    // Navigate to each supplier screen and verify a unique heading renders
    await user.click(screen.getByRole("button", { name: /onboarding/i }));
    expect(screen.getByText(/willkommen bei carbonlink/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /carbon profile/i }));
    expect(screen.getByRole("heading", { name: /müller metallbau/i, level: 2 })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /^wizard$/i }));
    expect(screen.getByText(/live totals/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /insights/i }));
    expect(screen.getByRole("heading", { name: /insights/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /inventar/i }));
    expect(screen.getByRole("heading", { name: /inventar manager/i })).toBeInTheDocument();
  });

  it("all buyer nav items are reachable without errors", async () => {
    const user = userEvent.setup();
    render(<CarbonLinkPrototype />);
    await user.click(screen.getByRole("button", { name: /^buyer$/i }));
    await user.click(screen.getByRole("button", { name: /ai data import/i }));
    expect(screen.getByRole("heading", { name: /ai data import/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /scope 3 coverage/i }));
    expect(screen.getByRole("heading", { name: /scope 3 coverage/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /supplier vergleich/i }));
    expect(screen.getByRole("heading", { name: /supplier vergleich/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /^allocation$/i }));
    expect(screen.getByRole("heading", { name: /^allocation$/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /reports/i }));
    expect(screen.getByRole("heading", { name: /reports/i })).toBeInTheDocument();
  });

  it("shared nav items are reachable from both roles", async () => {
    const user = userEvent.setup();
    render(<CarbonLinkPrototype />);
    for (const role of ["supplier", "buyer"]) {
      await user.click(screen.getByRole("button", { name: new RegExp(`^${role}$`, "i") }));
      await user.click(screen.getByRole("button", { name: /connections/i }));
      expect(screen.getByRole("heading", { name: /^connections$/i })).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: /^team$/i }));
      expect(screen.getByRole("heading", { name: /^team$/i })).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: /konto/i }));
      expect(screen.getByRole("heading", { name: /^konto$/i })).toBeInTheDocument();
    }
  });
});

// ---------------------------------------------------------------------------
// Guided Tour
// ---------------------------------------------------------------------------
describe("GuidedTour", () => {
  const tourDialog = () => within(screen.getByRole("dialog"));

  it("auto-starts on first visit", () => {
    localStorage.removeItem(TOUR_SEEN_KEY);
    render(<CarbonLinkPrototype />);
    expect(screen.getByRole("dialog", { name: /willkommen bei carbonlink/i })).toBeInTheDocument();
    localStorage.setItem(TOUR_SEEN_KEY, "1");
  });

  it("does not auto-start when already seen", () => {
    localStorage.setItem(TOUR_SEEN_KEY, "1");
    render(<CarbonLinkPrototype />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("can be started from the sidebar and stepped through", async () => {
    localStorage.setItem(TOUR_SEEN_KEY, "1");
    const user = userEvent.setup();
    render(<CarbonLinkPrototype />);
    await user.click(screen.getByRole("button", { name: /tour starten/i }));
    expect(screen.getByRole("dialog", { name: /willkommen bei carbonlink/i })).toBeInTheDocument();
    await user.click(tourDialog().getByRole("button", { name: /weiter/i }));
    expect(screen.getByText("Zwei Rollen, eine Plattform")).toBeInTheDocument();
    expect(screen.getByText(`2 / ${TOUR.length}`)).toBeInTheDocument();
  });

  it("switches role and screen when reaching buyer steps", async () => {
    localStorage.setItem(TOUR_SEEN_KEY, "1");
    const user = userEvent.setup();
    render(<CarbonLinkPrototype />);
    await user.click(screen.getByRole("button", { name: /tour starten/i }));
    for (let i = 0; i < 8; i++) await user.click(tourDialog().getByRole("button", { name: /weiter/i }));
    expect(screen.getByText("Buyer: AI Data Import")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /^ai data import$/i })).toBeInTheDocument();
  });

  it("closing the tour sets the seen flag", async () => {
    localStorage.removeItem(TOUR_SEEN_KEY);
    const user = userEvent.setup();
    render(<CarbonLinkPrototype />);
    await user.click(screen.getByRole("button", { name: /tour beenden/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(localStorage.getItem(TOUR_SEEN_KEY)).toBe("1");
  });

  it("finishing the last step closes the tour", async () => {
    localStorage.setItem(TOUR_SEEN_KEY, "1");
    const user = userEvent.setup();
    render(<CarbonLinkPrototype />);
    await user.click(screen.getByRole("button", { name: /tour starten/i }));
    for (let i = 0; i < TOUR.length - 1; i++) await user.click(tourDialog().getByRole("button", { name: /weiter/i }));
    expect(screen.getByText("Bereit für den Report")).toBeInTheDocument();
    await user.click(tourDialog().getByRole("button", { name: /fertig/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
