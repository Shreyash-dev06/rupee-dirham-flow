import { createFileRoute, Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";

import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { NumberField } from "@/components/mesh/NumberField";
import { AiCallout, PageHeader, Panel } from "@/components/mesh/Page";
import { useMesh } from "@/data/mesh-store";
import { ROUTE_RATES, computeCorridor, formatAED, formatINR, formatPct } from "@/data/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/simulator")({
  head: () => ({
    meta: [
      { title: "Corridor Simulator — Paytm Liquidity Mesh" },
      {
        name: "description",
        content:
          "Compare a legacy remit wallet, a SWIFT wire and Liquidity Mesh netting on cost and speed for an India ↔ UAE transfer. Mock data.",
      },
      { property: "og:title", content: "Corridor Simulator — Paytm Liquidity Mesh" },
      {
        property: "og:description",
        content: "See fees, savings vs SWIFT and the internal match rate update live.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Simulator,
});

function Simulator() {
  const { state, update } = useMesh();
  const c = computeCorridor(state);
  const maxPct = ROUTE_RATES.legacy.feePct;

  const routes = [
    { key: "legacy", ...ROUTE_RATES.legacy, fee: c.fees.legacy, highlight: false },
    { key: "swift", ...ROUTE_RATES.swift, fee: c.fees.swift, highlight: false },
    {
      key: "mesh",
      name: ROUTE_RATES.mesh.name,
      feePct: c.meshFeePct,
      time: c.meshTime,
      fee: c.fees.mesh,
      highlight: true,
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Core demo"
        title="Corridor Simulator"
        description="A Dubai NRI sends money home while an Indian SMB pays a UAE supplier. Match the two and almost nothing needs to cross a border."
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <Panel title="Inputs">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="nri-send">Dubai NRI sends</Label>
              <NumberField
                id="nri-send"
                prefix="AED"
                value={state.nriSendAed}
                onChange={(nriSendAed) => update({ nriSendAed })}
              />
              <p className="num text-xs text-muted-foreground">
                = {formatINR(c.inflowInr)} at ₹{state.fxRate}/AED
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="smb-invoice">Indian SMB import invoice</Label>
              <NumberField
                id="smb-invoice"
                prefix="₹"
                value={state.smbInvoiceInr}
                onChange={(smbInvoiceInr) => update({ smbInvoiceInr })}
              />
              <p className="num text-xs text-muted-foreground">
                = {formatAED(c.outflowInr / state.fxRate)}
              </p>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl bg-muted p-3">
              <div className="min-w-0">
                <Label htmlFor="netting" className="font-semibold text-primary">
                  Netting {state.nettingOn ? "ON" : "OFF"}
                </Label>
                <p className="text-xs text-muted-foreground">
                  {state.nettingOn
                    ? "Flows are matched inside the corridor."
                    : "Everything goes over SWIFT rails."}
                </p>
              </div>
              <Switch
                id="netting"
                checked={state.nettingOn}
                onCheckedChange={(nettingOn) => update({ nettingOn })}
              />
            </div>
          </div>
        </Panel>

        <Panel
          title="Cost to move the invoice amount"
          description={`Fee on ${formatINR(c.outflowInr)} by route.`}
        >
          <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
            {routes.map((r) => (
              <div
                key={r.key}
                data-testid={`route-${r.key}`}
                className={cn(
                  "flex flex-col rounded-xl p-3 sm:p-4",
                  r.highlight ? "bg-primary text-primary-foreground" : "bg-muted",
                )}
              >
                <div className="flex h-16 items-end sm:h-36">
                  <div
                    className={cn(
                      "w-full rounded-t-md transition-all duration-500",
                      r.highlight ? "bg-accent" : "bg-secondary/70",
                    )}
                    style={{ height: `${Math.max(4, (r.feePct / maxPct) * 100)}%` }}
                  />
                </div>
                <p className="num mt-3 text-xl font-semibold sm:text-2xl">
                  {formatPct(r.feePct, 2)}
                </p>
                <p className="num text-sm font-medium sm:text-base">{formatINR(r.fee)}</p>
                <p className="mt-2 text-xs font-semibold leading-tight sm:text-sm">{r.name}</p>
                <p
                  className={cn(
                    "mt-1 text-xs",
                    r.highlight ? "text-primary-foreground/75" : "text-muted-foreground",
                  )}
                >
                  {r.time}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-3 rounded-xl border border-accent/40 bg-accent/10 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-primary">Savings vs SWIFT</p>
              <p className="text-xs text-muted-foreground">
                {state.nettingOn
                  ? "SWIFT fee minus Liquidity Mesh fee on this transfer."
                  : "Netting is off, so the Mesh route costs the same as SWIFT."}
              </p>
            </div>
            <p
              data-testid="savings"
              className="num text-2xl font-semibold text-primary sm:text-3xl"
            >
              {formatINR(c.savingsVsSwift)}
            </p>
          </div>
        </Panel>
      </div>

      <Panel
        className="mt-4"
        title="Netting in action"
        description="AED inflow is matched against INR outflow. Only the unmatched part settles through a partner bank."
      >
        <div className="grid items-center gap-3 md:grid-cols-[1fr_minmax(80px,1fr)_1.1fr_minmax(80px,1fr)_1fr]">
          <div className="rounded-xl bg-muted p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
              AED inflow · UAE pool
            </p>
            <p className="num mt-1 text-lg font-semibold text-primary">
              {formatAED(state.nriSendAed)}
            </p>
            <p className="num text-xs text-muted-foreground">{formatINR(c.inflowInr)}</p>
          </div>
          <FlowArrow active={state.nettingOn} />
          <div className="rounded-xl bg-primary p-4 text-center text-primary-foreground">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              Matched internally
            </p>
            <p data-testid="matched-pct" className="num mt-1 text-3xl font-semibold">
              {formatPct(c.matchedPct)}
            </p>
            <p className="num text-xs text-primary-foreground/75">{formatINR(c.matchedInr)}</p>
          </div>
          <FlowArrow active={state.nettingOn} reverse />
          <div className="rounded-xl bg-muted p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
              INR outflow · India pool
            </p>
            <p className="num mt-1 text-lg font-semibold text-primary">{formatINR(c.outflowInr)}</p>
            <p className="num text-xs text-muted-foreground">
              {formatAED(c.outflowInr / state.fxRate)}
            </p>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex h-3 overflow-hidden rounded-full bg-secondary/25">
            <div
              className="bg-accent transition-all duration-500"
              style={{ width: `${c.matchedPct}%` }}
            />
          </div>
          <div className="mt-2 flex flex-wrap justify-between gap-2 text-sm">
            <span>
              Matched internally:{" "}
              <span className="num font-semibold">{formatPct(c.matchedPct)}</span>
            </span>
            <span data-testid="partner-pct">
              Settled via partner bank:{" "}
              <span className="num font-semibold">{formatPct(c.partnerBankPct)}</span>
            </span>
          </div>
        </div>
      </Panel>

      <div className="mt-4">
        <AiCallout>
          <span className="flex items-start gap-2">
            <Sparkles className="mt-0.5 size-4 shrink-0 text-secondary" />
            <span>
              AI Flow Forecaster sets the treasury buffer for this match.{" "}
              <Link to="/forecaster" className="font-semibold text-secondary underline">
                Open the forecaster
              </Link>
            </span>
          </span>
        </AiCallout>
      </div>
    </div>
  );
}

function FlowArrow({ active, reverse = false }: { active: boolean; reverse?: boolean }) {
  return (
    <svg
      viewBox="0 0 120 24"
      className="mx-auto h-6 w-full max-w-40 rotate-90 md:rotate-0"
      aria-hidden="true"
    >
      <line
        x1="6"
        y1="12"
        x2="114"
        y2="12"
        strokeWidth="3"
        strokeLinecap="round"
        stroke={active ? "var(--accent)" : "var(--input)"}
        className={cn(reverse ? "flow-line-reverse" : "flow-line", !active && "flow-paused")}
      />
      <path
        d={reverse ? "M14 5 L6 12 L14 19" : "M106 5 L114 12 L106 19"}
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={active ? "var(--accent)" : "var(--input)"}
      />
    </svg>
  );
}
