# Rupee Dirham Flow

Build a clickable web prototype called "Paytm Liquidity Mesh" — a cross-border
payments app for India ↔ UAE. This is a hackathon demo: use MOCK DATA ONLY, no real
APIs or payments. Show a persistent banner: "Prototype · Mock data · Not a live product."

DESIGN
- Colours: navy #002A6E (primary), blue #0052B4 (secondary), cyan #00B8F0 (accent),
  light background #F4F7FC, white cards with soft shadow, rounded-xl corners.
- Fonts: Montserrat for headings, Inter for body, JetBrains Mono for numbers.
- Clean fintech look. Responsive (mobile and desktop). Use shadcn/ui and Recharts.
- Currency: show ₹ for INR and AED for dirhams. Default FX rate: 1 AED = ₹23.5
  (editable input, labelled "assumption").

NAVIGATION (top nav with tabs): Overview · Corridor Simulator · Flow Forecaster ·
Invoice Credit · Compliance Copilot · Pilot Dashboard

1. OVERVIEW
- Hero: "Zero-SWIFT corridor netting for India ↔ UAE. Net the corridor, don't just move money."
- Three value cards: Zero-SWIFT netting (under 0.4% cost), NRI-backed SMB credit
  (9–11% yield on 30-day export invoices), Auto compliance (one-click e-FIRA + FX shield).
- A stat row: "$180B+ annual India cross-border flows", "3.5M+ Indian diaspora in UAE",
  "AED pegged at 3.6725 to USD".
- A "How it works" strip: UAE pool (AED) ↔ FIFO netting engine ↔ India pool (INR).

2. CORRIDOR SIMULATOR (core demo)
- Inputs: "Dubai NRI sends" (default AED 20,000) and "Indian SMB import invoice"
  (default ₹5,00,000). Use the FX rate above.
- Show three cost bars side by side, updating live:
  · Legacy remit wallet: 6.36% · 2–4 days
  · Traditional SWIFT wire: 4.20% · 3–5 days
  · Paytm Liquidity Mesh: 0.40% · ~1.4 seconds
- Compute: fee in ₹ for each route, and savings vs SWIFT. For the default ₹5L
  transfer the savings must show ₹19,000.
- Netting visual: animated arrows showing AED inflow matched against INR outflow.
  Show "Matched internally: X%" and "Settled via partner bank: 100 − X%".
- Include a toggle "Netting ON / OFF". When OFF, show the matched % at 0 and the fee at SWIFT rates.
- Add a small note: "AI Flow Forecaster sets the treasury buffer for this match."

3. FLOW FORECASTER (AI engine 1)
- Line chart: 30-day forecast of directional flow imbalance (AED→INR vs INR→AED)
  with a shaded confidence band.
- Event markers: Diwali, Eid, month-end payday spikes.
- Panel "Recommended treasury buffer": a number in ₹ and AED, with an
  explanation sentence like "Payday spike expected on the 1st; buffer raised by 18%."
- Sliders: "Soundbox GMV growth %" and "Remittance seasonality weight". Buffer updates.
- Label clearly: "Why AI is core: without this forecast, the netting pool cannot be sized."

4. INVOICE CREDIT (AI engine 2)
- Left: upload-style card "Upload export invoice (PDF)". On click, fill a
  pre-loaded sample invoice: exporter "Sample Textiles Pvt Ltd", buyer "Dubai Trading LLC",
  amount ₹12,00,000, 30-day terms.
- Show a "Document AI check" with ticks: invoice matches PO ✓, shipping doc matches ✓,
  buyer on watchlist ✗ (not found).
- Risk scorecard (0–100) with factors: GST filing consistency, bank inflow regularity
  (via Account Aggregator, mock), Soundbox sales trend, buyer history.
- Output: "Approved for financing: ₹11,40,000 (95% advance)", yield offered 10.2%,
  origination fee 1.5%, and a note "Lender of record: partner NBFC (placeholder)".
- Chart: NRI investor yield vs SMB cost of capital.

5. COMPLIANCE COPILOT (AI engine 3)
- Input form for a transfer (amount, sender, purpose). AI fills suggested
  "FEMA purpose code" with a confidence score and a plain-English reason.
- Button "Generate e-FIRA draft" showing a formatted, read-only summary card.
- Anomaly panel: list 3 mock alerts, e.g., "Structuring pattern: 3 transfers just below
  threshold in 24h", with a "Review" and "Dismiss" button (dismiss removes the alert).
- Consent panel: toggles for "Account Aggregator data consent" and
  "Soundbox telemetry consent (DPDP)". Show "Underwriting paused without consent."

6. PILOT DASHBOARD
- 60-day pilot tracker (day counter, current day).
- Big KPI: Net-match rate, current value with target line at 30% and kill line at 15%.
- Secondary KPI: credit default rate vs 2% threshold.
- Status badge: "On track" / "At risk" / "Kill criteria met" (driven by the values).
- Table of 6 pilot pairs (SMB, NRI sender, matched %, status) with mock data.

Make all values come from one shared mock-data file so that changing a value in the
Simulator updates the Pilot Dashboard match rate. Keep copy concise and jury-friendly.
No lorem ipsum. No login is needed.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/62633692-aad9-48a8-a20e-9ecdf62faf04).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
