import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, FileCheck2, Sparkles } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { NumberField } from "@/components/mesh/NumberField";
import { PageHeader, Panel } from "@/components/mesh/Page";
import { useMesh } from "@/data/mesh-store";
import {
  ANOMALY_ALERTS,
  COMPLIANCE_DEFAULTS,
  DEFAULTS,
  EFIRA_META,
  PURPOSE_EXAMPLES,
  formatAED,
  formatINR,
  suggestPurposeCode,
} from "@/data/mock-data";

export const Route = createFileRoute("/compliance")({
  head: () => ({
    meta: [
      { title: "Compliance Copilot — Paytm Liquidity Mesh" },
      {
        name: "description",
        content:
          "AI-suggested FEMA purpose codes, one-click e-FIRA drafts, anomaly alerts and DPDP consent controls. Mock data.",
      },
      { property: "og:title", content: "Compliance Copilot — Paytm Liquidity Mesh" },
      {
        property: "og:description",
        content: "Purpose code, e-FIRA draft and anomaly review before a transfer settles.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Compliance,
});

function Compliance() {
  const { state, update } = useMesh();
  const [amountAed, setAmountAed] = useState(DEFAULTS.nriSendAed);
  const [sender, setSender] = useState(COMPLIANCE_DEFAULTS.sender);
  const [purpose, setPurpose] = useState(COMPLIANCE_DEFAULTS.purpose);
  const [showDraft, setShowDraft] = useState(false);

  const suggestion = suggestPurposeCode(purpose);
  const alerts = ANOMALY_ALERTS.filter((a) => !state.dismissedAlerts.includes(a.id));
  const consentOk = state.consentAccountAggregator && state.consentSoundbox;

  return (
    <div>
      <PageHeader
        eyebrow="AI engine 3"
        title="Compliance Copilot"
        description="Every transfer gets a purpose code, a draft e-FIRA and an anomaly check before it settles."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <Panel title="Transfer details">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="c-amount">Amount</Label>
                <NumberField id="c-amount" prefix="AED" value={amountAed} onChange={setAmountAed} />
                <p className="num text-xs text-muted-foreground">
                  = {formatINR(amountAed * state.fxRate)} at ₹{state.fxRate}/AED
                </p>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-sender">Sender</Label>
                <Input
                  id="c-sender"
                  className="bg-card"
                  value={sender}
                  onChange={(e) => setSender(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-purpose">Purpose</Label>
                <Input
                  id="c-purpose"
                  className="bg-card"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {PURPOSE_EXAMPLES.map((example) => (
                    <button
                      key={example}
                      type="button"
                      onClick={() => setPurpose(example)}
                      className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent/20 hover:text-primary"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-accent/40 bg-accent/10 p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-secondary">
                <Sparkles className="size-3.5" /> Suggested FEMA purpose code
              </p>
              <p className="mt-2">
                <span
                  data-testid="purpose-code"
                  className="num text-2xl font-semibold text-primary"
                >
                  {suggestion.code}
                </span>{" "}
                <span className="text-sm">{suggestion.label}</span>
              </p>
              <div className="mt-3 flex items-center gap-3">
                <Progress value={suggestion.confidence} className="h-1.5" />
                <span className="num shrink-0 text-sm font-semibold text-primary">
                  {suggestion.confidence}% confidence
                </span>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{suggestion.reason}</p>
            </div>

            <Button className="mt-4 w-full sm:w-auto" onClick={() => setShowDraft(true)}>
              <FileCheck2 className="size-4" /> Generate e-FIRA draft
            </Button>
          </Panel>

          {showDraft ? (
            <section
              aria-label="e-FIRA draft"
              className="rounded-xl border-2 border-dashed border-input bg-card p-5 shadow-card sm:p-6"
            >
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-primary">
                    e-FIRA · Foreign Inward Remittance Advice
                  </h2>
                  <p className="num mt-1 truncate text-xs text-muted-foreground">
                    {EFIRA_META.reference}
                  </p>
                </div>
                <Badge className="bg-warning text-warning-foreground hover:bg-warning">
                  Draft · read-only
                </Badge>
              </div>
              <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                {[
                  ["Date", EFIRA_META.date],
                  ["Remitter", sender || "—"],
                  ["Beneficiary", EFIRA_META.beneficiary],
                  ["Amount remitted", formatAED(amountAed)],
                  ["Amount credited", formatINR(amountAed * state.fxRate)],
                  ["FX rate (assumption)", `1 AED = ₹${state.fxRate}`],
                  ["Purpose code", `${suggestion.code} · ${suggestion.label}`],
                  ["Stated purpose", purpose || "—"],
                  ["Issuing bank", EFIRA_META.bank],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd className="font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-xs text-muted-foreground">
                Mock document for demonstration. Not issued by any bank.
              </p>
            </section>
          ) : null}
        </div>

        <div className="space-y-4">
          <Panel
            title="Anomaly alerts"
            action={
              <span className="num rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-primary">
                {alerts.length} open
              </span>
            }
          >
            {alerts.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                All clear. No open alerts.
              </p>
            ) : (
              <ul className="space-y-3">
                {alerts.map((alert) => {
                  const reviewing = state.reviewedAlerts.includes(alert.id);
                  return (
                    <li key={alert.id} className="rounded-xl bg-muted p-4">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-primary">
                            {alert.title}{" "}
                            <span className="font-normal text-muted-foreground">
                              · {alert.severity}
                            </span>
                          </p>
                          <p className="mt-0.5 text-sm text-muted-foreground">{alert.detail}</p>
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <Button
                              size="sm"
                              variant="secondary"
                              disabled={reviewing}
                              onClick={() =>
                                update({ reviewedAlerts: [...state.reviewedAlerts, alert.id] })
                              }
                            >
                              {reviewing ? "Under review" : "Review"}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                update({ dismissedAlerts: [...state.dismissedAlerts, alert.id] })
                              }
                            >
                              Dismiss
                            </Button>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          <Panel title="Consent">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="consent-aa">Account Aggregator data consent</Label>
                <Switch
                  id="consent-aa"
                  checked={state.consentAccountAggregator}
                  onCheckedChange={(v) => update({ consentAccountAggregator: v })}
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="consent-soundbox">Soundbox telemetry consent (DPDP)</Label>
                <Switch
                  id="consent-soundbox"
                  checked={state.consentSoundbox}
                  onCheckedChange={(v) => update({ consentSoundbox: v })}
                />
              </div>
            </div>
            <p
              role="status"
              className={
                consentOk
                  ? "mt-4 rounded-lg bg-success/10 px-3 py-2 text-sm font-medium text-success"
                  : "mt-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive"
              }
            >
              {consentOk
                ? "Consent active. Underwriting can run."
                : "Underwriting paused without consent."}
            </p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
