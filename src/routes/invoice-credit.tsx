import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, FileText, Upload, X } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PageHeader, Panel } from "@/components/mesh/Page";
import { useMesh } from "@/data/mesh-store";
import {
  CREDIT_TERMS,
  DOCUMENT_CHECKS,
  RISK_FACTORS,
  SAMPLE_INVOICE,
  YIELD_COMPARISON,
  computeCredit,
  formatINR,
} from "@/data/mock-data";

export const Route = createFileRoute("/invoice-credit")({
  head: () => ({
    meta: [
      { title: "Invoice Credit — Paytm Liquidity Mesh" },
      {
        name: "description",
        content:
          "Upload an export invoice, see the document check, risk scorecard and the NRI-funded financing offer. Mock data.",
      },
      { property: "og:title", content: "Invoice Credit — Paytm Liquidity Mesh" },
      {
        property: "og:description",
        content: "NRI-backed financing of 30-day export invoices for Indian SMBs.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: InvoiceCredit,
});

function InvoiceCredit() {
  const { state, update } = useMesh();
  const { riskScore, approvedInr } = computeCredit();
  const loaded = state.invoiceLoaded;
  const consentOk = state.consentAccountAggregator && state.consentSoundbox;

  return (
    <div>
      <PageHeader
        eyebrow="AI engine 2"
        title="Invoice Credit"
        description="An Indian exporter uploads an invoice. AI checks the paperwork, scores the risk, and NRI money funds the advance."
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="space-y-4">
          <Panel title="Upload export invoice (PDF)">
            {loaded ? (
              <div>
                <div className="flex items-center gap-3 rounded-xl bg-muted p-3">
                  <FileText className="size-8 shrink-0 text-secondary" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-primary">
                      {SAMPLE_INVOICE.fileName}
                    </p>
                    <p className="text-xs text-muted-foreground">Sample invoice loaded</p>
                  </div>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                  <div>
                    <dt className="text-xs text-muted-foreground">Exporter</dt>
                    <dd className="font-medium">{SAMPLE_INVOICE.exporter}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Buyer</dt>
                    <dd className="font-medium">{SAMPLE_INVOICE.buyer}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Amount</dt>
                    <dd className="num font-semibold">{formatINR(SAMPLE_INVOICE.amountInr)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Terms</dt>
                    <dd className="num font-semibold">{SAMPLE_INVOICE.termsDays}-day terms</dd>
                  </div>
                </dl>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => update({ invoiceLoaded: false })}
                >
                  Remove invoice
                </Button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => update({ invoiceLoaded: true })}
                className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-input bg-muted/50 px-4 py-10 text-center transition-colors hover:border-accent hover:bg-accent/10"
              >
                <Upload className="size-8 text-secondary" />
                <span className="text-sm font-semibold text-primary">
                  Click to load the sample invoice
                </span>
                <span className="text-xs text-muted-foreground">
                  No file is uploaded in this prototype.
                </span>
              </button>
            )}
          </Panel>

          {loaded ? (
            <Panel title="Document AI check">
              <ul className="space-y-2.5">
                {DOCUMENT_CHECKS.map((check) => (
                  <li
                    key={check.label}
                    className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 text-sm"
                  >
                    <span className="flex size-6 items-center justify-center rounded-full bg-success/15 text-success">
                      {check.ok ? <Check className="size-4" /> : <X className="size-4" />}
                    </span>
                    <span>{check.label}</span>
                    <span className="text-xs font-semibold text-success">{check.detail}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-muted-foreground">
                ✗ on the watchlist line is good news: the buyer was not found on any watchlist.
              </p>
            </Panel>
          ) : null}
        </div>

        <div className="space-y-4">
          {!loaded ? (
            <Panel>
              <p className="py-10 text-center text-sm text-muted-foreground">
                Load the sample invoice to see the document check, risk scorecard and financing
                offer.
              </p>
            </Panel>
          ) : !consentOk ? (
            <Panel title="Underwriting paused without consent.">
              <p className="text-sm text-muted-foreground">
                The scorecard needs Account Aggregator and Soundbox data. Turn consent back on to
                continue.
              </p>
              <Button asChild className="mt-4" variant="secondary">
                <Link to="/compliance">Manage consent</Link>
              </Button>
            </Panel>
          ) : (
            <>
              <Panel title="Risk scorecard">
                <div className="grid gap-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
                  <div className="flex size-28 flex-col items-center justify-center rounded-full border-8 border-accent bg-muted">
                    <span
                      data-testid="risk-score"
                      className="num text-3xl font-semibold text-primary"
                    >
                      {riskScore}
                    </span>
                    <span className="text-xs text-muted-foreground">out of 100</span>
                  </div>
                  <ul className="space-y-3">
                    {RISK_FACTORS.map((f) => (
                      <li key={f.name}>
                        <div className="flex items-baseline justify-between gap-2 text-sm">
                          <span className="font-medium">{f.name}</span>
                          <span className="num font-semibold text-primary">{f.score}</span>
                        </div>
                        <Progress value={f.score} className="mt-1 h-1.5" />
                        <p className="mt-1 text-xs text-muted-foreground">{f.note}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </Panel>

              <section className="rounded-xl bg-primary p-5 text-primary-foreground shadow-card sm:p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                  Approved for financing
                </p>
                <p className="mt-2 text-2xl font-semibold sm:text-3xl">
                  <span className="num">{formatINR(approvedInr)}</span>{" "}
                  <span className="text-base font-normal text-primary-foreground/80">
                    ({CREDIT_TERMS.advancePct}% advance)
                  </span>
                </p>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-primary-foreground/70">Yield offered</p>
                    <p className="num text-xl font-semibold">{CREDIT_TERMS.yieldPct}%</p>
                  </div>
                  <div>
                    <p className="text-xs text-primary-foreground/70">Origination fee</p>
                    <p className="num text-xl font-semibold">{CREDIT_TERMS.originationFeePct}%</p>
                  </div>
                </div>
                <p className="mt-4 text-xs text-primary-foreground/75">{CREDIT_TERMS.lender}</p>
              </section>
            </>
          )}
        </div>
      </div>

      <Panel
        className="mt-4"
        title="NRI investor yield vs SMB cost of capital"
        description="The same invoice pays the NRI more than a deposit and costs the SMB less than a loan. Illustrative annual rates."
      >
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={YIELD_COMPARISON}
              layout="vertical"
              margin={{ top: 0, right: 48, left: 8, bottom: 0 }}
            >
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" horizontal={false} />
              <XAxis
                type="number"
                unit="%"
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={130}
                tick={{ fontSize: 12, fill: "var(--foreground)" }}
                tickLine={false}
                axisLine={false}
              />
              <Bar dataKey="rate" radius={[0, 6, 6, 0]} isAnimationActive={false}>
                {YIELD_COMPARISON.map((row) => (
                  <Cell
                    key={row.name}
                    fill={
                      row.name.startsWith("Mesh")
                        ? "var(--accent)"
                        : row.group === "NRI investor yield"
                          ? "var(--secondary)"
                          : "var(--primary)"
                    }
                  />
                ))}
                <LabelList
                  dataKey="rate"
                  position="right"
                  formatter={(v: number) => `${v}%`}
                  style={{
                    fontSize: 12,
                    fontFamily: "var(--font-mono)",
                    fill: "var(--foreground)",
                  }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-secondary" /> NRI investor yield
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-primary" /> SMB cost of capital
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-accent" /> Liquidity Mesh
          </span>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Mesh financing shown as 10.2% yield + 1.5% origination fee.
        </p>
      </Panel>
    </div>
  );
}
