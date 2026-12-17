# Liquidity Mesh

**Zero-SWIFT corridor netting and NRI-backed SMB export credit for India ↔ UAE.**

Liquidity Mesh is a cross-border fintech concept. It nets opposing money flows inside Paytm's own local pools, so NRIs and Indian SMBs can move money between India and the UAE without a SWIFT hop, and it funds Indian export invoices with NRI capital.

## The problem

- **Inbound NRI friction:** Remittances to India cost around 4.9% on average, and NRI NRE deposits sit idle.
- **Outbound SMB leakage:** SWIFT transfers cost around 4.2% and take 3–5 days. Exporters wait 30 days for buyer payment with no working capital.
- **Consumer wallet trap:** Digital wallets burn cash against entrenched incumbents.

## The solution

| Component | What it does |
|---|---|
| **Zero-SWIFT netting** | Matches AED inflows from Dubai with INR outflows in India through a FIFO netting engine. A treasury buffer absorbs directional spikes. |
| **NRI-backed credit** | Funds 30-day Indian export invoices at a 9–11% yield, with a partner NBFC as lender of record. |
| **Auto compliance** | Generates e-FIRA drafts and FEMA purpose codes, and flags AML anomalies. |

### AI is the core, not an add-on

| AI engine | Role | If removed |
|---|---|---|
| **Flow Forecaster** | Predicts directional flow imbalance per corridor and sets the treasury buffer | Netting breaks at payday and festival spikes |
| **Invoice Underwriter** | Scores exporters using GST, bank inflows (Account Aggregator, with consent), Soundbox sales data, and document matching | No basis for pricing credit |
| **Compliance Copilot** | Suggests purpose codes and flags structuring patterns | Manual ops cost erodes the 0.4% fee |

## Market

- **Corridor:** India ↔ UAE, with a 3.5M+ Indian diaspora in the UAE and high two-way SMB trade.
- **Flows:** India's annual cross-border flows are estimated at $180B+ (inbound remittances plus outbound LRS). *Verify against RBI and World Bank data.*
- **Currency:** The AED is pegged at 3.6725 per USD, which keeps pool netting stable.
- **Year-2 target (assumption):** $1B netted volume and a $300M invoice credit book, for roughly $8–9M annual revenue.

## Why Paytm

- **Rails:** UPI, NEFT, and Soundbox devices on the India side remove acquisition cost.
- **Data:** Soundbox sales telemetry and merchant KYC support underwriting that a new entrant would not have.
- **Presence:** Active overseas units in the UAE and Singapore provide the second leg.

## Regulatory and partner route

| Leg | Route |
|---|---|
| Inbound (UAE → India) | Settled through an AD-I/AD-II partner bank. Not routed through Paytm Payments Bank for new deposits. |
| Netting | Bank-level settlement under current-account rules and purpose codes |
| Trade leg | Follows export realisation timelines under FEMA |
| Credit | Partner NBFC or bank as lender of record. Paytm operates as a Lending Service Provider under RBI digital lending directions. |
| UAE rails | Aani access via a UAE bank partner |
| Data | DPDP Act consent for Account Aggregator and Soundbox data |

**Open questions:** NRI capital in the credit structure, and PA-CB scope for netting.

## Rollout

1. **UAE (0–6 months):** Aani and UPI netting via a Tier-1 UAE bank partner
2. **Singapore (6–12 months):** PayNow tuition rails and SMB credit with a partner lender
3. **GCC and Indonesia (12–24 months):** Localised Soundbox and MSME credit via telco partners

## First pilot (60 days)

- **Scope:** Mumbai–Dubai, 50 SMB importer–exporter pairs, 300 NRI senders, one partner bank
- **Proving metric:** Net-match rate (share of corridor volume settled internally). Target ≥30%.
- **Kill rule:** Net-match rate below 15% at day 45
- **Secondary metric:** Credit default rate below 2%

## Unit economics (illustrative)

For a ₹5L (≈AED 20,000) transfer:

| Route | Cost | Time |
|---|---|---|
| Legacy remit wallet | 6.36% | 2–4 days |
| Traditional SWIFT wire | 4.20% | 3–5 days |
| Paytm Liquidity Mesh | 0.40% | ~1.4 seconds |

Saving versus SWIFT is about ₹19,000 per transfer, before FX hedging and expected credit loss.

## Limitations and risks

- Figures on the market and Paytm slides need source verification.
- Credit default risk sits with the lender of record, not Paytm's balance sheet.
- Corridor imbalance during payday spikes needs a treasury buffer.
- Regulatory approvals (RBI PA-CB, UAE licences) are required before any live operation.

---

*Don't just move money across borders. Net the corridor.*
