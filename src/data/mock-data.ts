/**
 * Paytm Liquidity Mesh — single source of mock data and the maths behind every screen.
 * Prototype only: nothing here is real, live or connected to a payment system.
 */

/* ---------- Defaults (editable in the UI) ---------- */

export const DEFAULTS = {
  fxRate: 23.5, // 1 AED = ₹23.5 (assumption)
  nriSendAed: 20000,
  smbInvoiceInr: 500000,
  nettingOn: true,
  gmvGrowthPct: 12,
  seasonalityWeight: 1,
};

/* ---------- Formatting ---------- */

export function formatINR(value: number): string {
  const rounded = Math.round(Math.abs(value));
  const digits = String(rounded);
  const last3 = digits.slice(-3);
  const rest = digits.slice(0, -3);
  const grouped = rest ? `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",")},${last3}` : last3;
  return `${value < 0 ? "−" : ""}₹${grouped}`;
}

export function formatAED(value: number): string {
  const rounded = String(Math.round(Math.abs(value)));
  return `${value < 0 ? "−" : ""}AED ${rounded.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
}

export function formatPct(value: number, digits = 1): string {
  return `${value.toFixed(digits)}%`;
}

export function ordinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  const suffix = { 1: "st", 2: "nd", 3: "rd" }[n % 10] ?? "th";
  return `${n}${suffix}`;
}

/* ---------- Overview ---------- */

export const OVERVIEW = {
  hero: "Zero-SWIFT corridor netting for India ↔ UAE.",
  heroSub: "Net the corridor, don't just move money.",
  values: [
    {
      title: "Zero-SWIFT netting",
      metric: "< 0.4%",
      metricLabel: "all-in cost",
      body: "Opposite flows are matched inside the corridor, so most money never touches a correspondent bank.",
    },
    {
      title: "NRI-backed SMB credit",
      metric: "9–11%",
      metricLabel: "yield on 30-day export invoices",
      body: "Dubai NRIs fund verified export invoices of Indian SMBs instead of parking money idle.",
    },
    {
      title: "Auto compliance",
      metric: "1 click",
      metricLabel: "e-FIRA + FX shield",
      body: "Purpose codes, e-FIRA drafts and anomaly checks are prepared before the transfer settles.",
    },
  ],
  stats: [
    { value: "$180B+", label: "annual India cross-border flows" },
    { value: "3.5M+", label: "Indian diaspora in UAE" },
    { value: "3.6725", label: "AED pegged to USD" },
  ],
};

/* ---------- Corridor Simulator ---------- */

export const ROUTE_RATES = {
  legacy: { name: "Legacy remit wallet", feePct: 6.36, time: "2–4 days" },
  swift: { name: "Traditional SWIFT wire", feePct: 4.2, time: "3–5 days" },
  mesh: { name: "Paytm Liquidity Mesh", feePct: 0.4, time: "~1.4 seconds" },
} as const;

export type CorridorInput = {
  fxRate: number;
  nriSendAed: number;
  smbInvoiceInr: number;
  nettingOn: boolean;
};

export function computeCorridor(input: CorridorInput) {
  const inflowInr = Math.max(0, input.nriSendAed) * input.fxRate;
  const outflowInr = Math.max(0, input.smbInvoiceInr);
  const largerLeg = Math.max(inflowInr, outflowInr);
  const matchedInr = input.nettingOn ? Math.min(inflowInr, outflowInr) : 0;
  const matchedPct = largerLeg > 0 ? (matchedInr / largerLeg) * 100 : 0;

  // With netting off, the Mesh route falls back to SWIFT pricing and timing.
  const meshFeePct = input.nettingOn ? ROUTE_RATES.mesh.feePct : ROUTE_RATES.swift.feePct;
  const meshTime = input.nettingOn ? ROUTE_RATES.mesh.time : ROUTE_RATES.swift.time;

  const fee = (pct: number) => Math.round((outflowInr * pct) / 100);
  const fees = {
    legacy: fee(ROUTE_RATES.legacy.feePct),
    swift: fee(ROUTE_RATES.swift.feePct),
    mesh: fee(meshFeePct),
  };

  return {
    inflowInr,
    outflowInr,
    largerLeg,
    matchedInr,
    matchedPct,
    partnerBankPct: 100 - matchedPct,
    meshFeePct,
    meshTime,
    fees,
    savingsVsSwift: fees.swift - fees.mesh,
  };
}

/* ---------- Flow Forecaster ---------- */

export const FORECAST_EVENTS = [
  { day: 1, label: "Payday", amp: 70 },
  { day: 12, label: "Eid", amp: 110 },
  { day: 23, label: "Diwali", amp: 150 },
  { day: 30, label: "Month-end payday", amp: 60 },
];

/** Standing operating float kept in the pool regardless of the forecast (₹ lakh). */
const OPERATING_FLOAT_LAKH = 600;

export type ForecastInput = { gmvGrowthPct: number; seasonalityWeight: number; fxRate: number };

function eventBoost(day: number, weight: number) {
  return FORECAST_EVENTS.reduce(
    (sum, e) => sum + weight * e.amp * Math.exp(-((day - e.day) ** 2) / (2 * 1.2 ** 2)),
    0,
  );
}

function forecastSeries(gmvGrowthPct: number, weight: number) {
  return Array.from({ length: 30 }, (_, i) => {
    const day = i + 1;
    // ₹ lakh per day
    const aedToInr = 420 + 30 * Math.sin(day / 4.5) + eventBoost(day, weight);
    const inrToAed = 400 * (1 + (gmvGrowthPct / 100) * 0.5) + 20 * Math.cos(day / 6);
    const imbalance = aedToInr - inrToAed;
    const half = 30 + 1.2 * day; // uncertainty widens with horizon
    return {
      day,
      aedToInr: Math.round(aedToInr),
      inrToAed: Math.round(inrToAed),
      imbalance: Math.round(imbalance),
      band: [Math.round(imbalance - half), Math.round(imbalance + half)] as [number, number],
      need: Math.abs(imbalance) + half,
    };
  });
}

function peak(series: ReturnType<typeof forecastSeries>) {
  return series.reduce((best, p) => (p.need > best.need ? p : best), { day: 1, need: 0 });
}

export function computeForecast(input: ForecastInput) {
  const series = forecastSeries(input.gmvGrowthPct, input.seasonalityWeight);
  const baseline = forecastSeries(input.gmvGrowthPct, 0);
  const top = peak(series);
  const bufferLakh = OPERATING_FLOAT_LAKH + top.need;
  const baselineLakh = OPERATING_FLOAT_LAKH + peak(baseline).need;
  const upliftPct = (bufferLakh / baselineLakh - 1) * 100;
  const bufferInr = Math.round(bufferLakh) * 100000;

  const driver = FORECAST_EVENTS.reduce<{ label: string; day: number; pull: number } | null>(
    (best, e) => {
      const pull = e.amp * Math.exp(-((top.day - e.day) ** 2) / (2 * 1.2 ** 2));
      return !best || pull > best.pull ? { label: e.label, day: e.day, pull } : best;
    },
    null,
  );

  const explanation =
    upliftPct >= 1 && driver
      ? `${driver.label} spike expected on the ${ordinal(driver.day)}; buffer raised by ${Math.round(upliftPct)}%.`
      : "No event spike is driving the peak; buffer held at the baseline level.";

  return {
    series,
    bufferInr,
    bufferAed: bufferInr / input.fxRate,
    upliftPct,
    peakDay: top.day,
    explanation,
  };
}

/* ---------- Invoice Credit ---------- */

export const SAMPLE_INVOICE = {
  fileName: "export-invoice-ST-2291.pdf",
  number: "ST/EXP/2291",
  exporter: "Sample Textiles Pvt Ltd",
  buyer: "Dubai Trading LLC",
  amountInr: 1200000,
  termsDays: 30,
};

export const DOCUMENT_CHECKS = [
  { label: "Invoice matches purchase order", ok: true, detail: "Match" },
  { label: "Shipping document matches", ok: true, detail: "Match" },
  { label: "Buyer on watchlist", ok: false, detail: "Not found" },
];

export const RISK_FACTORS = [
  { name: "GST filing consistency", score: 88, weight: 0.3, note: "22 of 24 months filed on time" },
  {
    name: "Bank inflow regularity",
    score: 84,
    weight: 0.3,
    note: "Via Account Aggregator (mock)",
  },
  { name: "Soundbox sales trend", score: 79, weight: 0.2, note: "+14% over last 90 days" },
  { name: "Buyer history", score: 72, weight: 0.2, note: "4 paid invoices, 1 paid late" },
];

export const CREDIT_TERMS = {
  advancePct: 95,
  yieldPct: 10.2,
  originationFeePct: 1.5,
  lender: "Lender of record: partner NBFC (placeholder)",
};

export function computeCredit() {
  const riskScore = Math.round(RISK_FACTORS.reduce((sum, f) => sum + f.score * f.weight, 0));
  const approvedInr = Math.round((SAMPLE_INVOICE.amountInr * CREDIT_TERMS.advancePct) / 100);
  return { riskScore, approvedInr };
}

/** Illustrative comparison rates for the yield vs cost-of-capital chart. */
export const YIELD_COMPARISON = [
  { name: "UAE bank deposit", rate: 4.5, group: "NRI investor yield" },
  { name: "NRE fixed deposit", rate: 6.8, group: "NRI investor yield" },
  { name: "Mesh invoice yield", rate: 10.2, group: "NRI investor yield" },
  { name: "Mesh financing", rate: 11.7, group: "SMB cost of capital" },
  { name: "Bank overdraft", rate: 14, group: "SMB cost of capital" },
  { name: "Unsecured NBFC loan", rate: 20, group: "SMB cost of capital" },
];

/* ---------- Compliance Copilot ---------- */

export const COMPLIANCE_DEFAULTS = {
  sender: "R. Menon (Dubai NRI)",
  purpose: "Family maintenance for parents in Kochi",
};

export const PURPOSE_EXAMPLES = [
  "Family maintenance for parents in Kochi",
  "Payment for export invoice of cotton fabric",
  "Import of machine spares from Dubai",
  "Software consulting services",
];

const PURPOSE_RULES = [
  {
    keywords: ["family", "maintenance", "parents", "savings", "household"],
    code: "P1301",
    label: "Inward remittance for family maintenance and savings",
    confidence: 94,
    reason: "The sender is an NRI and the description mentions supporting family at home.",
  },
  {
    keywords: ["export", "shipment", "fabric", "textile", "goods sold"],
    code: "P0102",
    label: "Realisation of export bills (goods)",
    confidence: 91,
    reason: "The description refers to payment for goods exported from India against an invoice.",
  },
  {
    keywords: ["import", "spares", "purchase from", "supplier"],
    code: "S0102",
    label: "Payment towards imports — settlement of invoice",
    confidence: 89,
    reason: "The description refers to paying an overseas supplier for imported goods.",
  },
  {
    keywords: ["software", "consult", "it services", "development"],
    code: "P0802",
    label: "Software consultancy / implementation",
    confidence: 87,
    reason:
      "The description refers to software or consulting services billed to an overseas client.",
  },
];

export function suggestPurposeCode(purpose: string) {
  const text = purpose.toLowerCase();
  const match = PURPOSE_RULES.find((rule) => rule.keywords.some((k) => text.includes(k)));
  if (match) {
    return {
      code: match.code,
      label: match.label,
      confidence: match.confidence,
      reason: match.reason,
    };
  }
  return {
    code: "P1099",
    label: "Other services not included elsewhere",
    confidence: 41,
    reason: "The description is too general to classify confidently. Flagged for manual review.",
  };
}

export const EFIRA_META = {
  reference: "EFIRA-DRAFT-2026-000184",
  date: "17 Dec 2026",
  beneficiary: "Beneficiary account in India (mock)",
  bank: "Partner AD bank (placeholder)",
};

export const ANOMALY_ALERTS = [
  {
    id: "structuring",
    severity: "High",
    title: "Structuring pattern",
    detail: "3 transfers just below threshold in 24h from one sender.",
  },
  {
    id: "purpose-mismatch",
    severity: "Medium",
    title: "Purpose mismatch",
    detail: "Declared family maintenance, but beneficiary is a trading company.",
  },
  {
    id: "velocity",
    severity: "Low",
    title: "Unusual velocity",
    detail: "New sender moved 4× their 30-day average in a single day.",
  },
];

/* ---------- Pilot Dashboard ---------- */

export const PILOT = {
  totalDays: 60,
  currentDay: 23,
  targetMatchPct: 30,
  killMatchPct: 15,
  defaultRatePct: 1.2,
  defaultThresholdPct: 2,
  livePair: { smb: "Kochi Spice Importers", nri: "R. Menon · Dubai" },
  pairs: [
    { smb: "Surat Fabric House", nri: "A. Shah · Dubai", volumeInr: 800000, matchedPct: 33 },
    { smb: "Jaipur Gems Co", nri: "F. Khan · Sharjah", volumeInr: 350000, matchedPct: 24 },
    { smb: "Pune Auto Parts", nri: "S. Iyer · Abu Dhabi", volumeInr: 600000, matchedPct: 30 },
    { smb: "Ludhiana Knitwear", nri: "H. Singh · Dubai", volumeInr: 250000, matchedPct: 12 },
    { smb: "Chennai Electronics", nri: "P. Nair · Ajman", volumeInr: 400000, matchedPct: 20 },
  ],
};

export type PilotStatus = "On track" | "At risk" | "Kill criteria met";

export function pilotStatus(netMatchPct: number, defaultRatePct: number): PilotStatus {
  if (netMatchPct < PILOT.killMatchPct || defaultRatePct > PILOT.defaultThresholdPct) {
    return "Kill criteria met";
  }
  if (netMatchPct < PILOT.targetMatchPct) return "At risk";
  return "On track";
}

function pairStatus(matchedPct: number) {
  if (matchedPct < PILOT.killMatchPct) return "Below kill line";
  if (matchedPct < PILOT.targetMatchPct) return "At risk";
  return "On track";
}

/** The first pair is the one being edited live in the Corridor Simulator. */
export function computePilot(input: CorridorInput) {
  const corridor = computeCorridor(input);
  const pairs = [
    {
      smb: PILOT.livePair.smb,
      nri: PILOT.livePair.nri,
      volumeInr: corridor.largerLeg,
      matchedPct: corridor.matchedPct,
      live: true,
    },
    ...PILOT.pairs.map((p) => ({ ...p, live: false })),
  ].map((p) => ({ ...p, status: pairStatus(p.matchedPct) }));

  const totalVolume = pairs.reduce((sum, p) => sum + p.volumeInr, 0);
  const matchedVolume = pairs.reduce((sum, p) => sum + (p.volumeInr * p.matchedPct) / 100, 0);
  const netMatchPct = totalVolume > 0 ? (matchedVolume / totalVolume) * 100 : 0;

  // Mock history that ramps up to today's live value.
  const history = Array.from({ length: PILOT.currentDay }, (_, i) => {
    const day = i + 1;
    const progress = day / PILOT.currentDay;
    const start = 11;
    const wiggle = day === PILOT.currentDay ? 0 : 1.6 * Math.sin(day * 1.3);
    const value = start + (netMatchPct - start) * progress ** 0.7 + wiggle;
    return { day, matchRate: Math.max(0, Math.round(value * 10) / 10) };
  });

  return {
    pairs,
    netMatchPct,
    history,
    status: pilotStatus(netMatchPct, PILOT.defaultRatePct),
  };
}
