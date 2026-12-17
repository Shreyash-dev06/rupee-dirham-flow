import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeftRight, ArrowRight, HandCoins, ShieldCheck, Zap } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Panel } from "@/components/mesh/Page";
import { OVERVIEW } from "@/data/mock-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Paytm Liquidity Mesh — Zero-SWIFT corridor netting for India ↔ UAE" },
      {
        name: "description",
        content:
          "Net the India ↔ UAE corridor instead of moving money: under 0.4% cost, NRI-backed SMB credit and one-click compliance. Prototype with mock data.",
      },
      { property: "og:title", content: "Paytm Liquidity Mesh — Zero-SWIFT corridor netting" },
      {
        property: "og:description",
        content: "Net the corridor, don't just move money. Hackathon prototype with mock data.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Overview,
});

const ICONS = [Zap, HandCoins, ShieldCheck];

function Overview() {
  return (
    <div className="space-y-6">
      <section className="bg-hero overflow-hidden rounded-xl px-6 py-10 text-primary-foreground shadow-card sm:px-10 sm:py-14">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">
          India ↔ UAE corridor
        </p>
        <h1 className="mt-3 max-w-3xl text-3xl font-extrabold leading-tight sm:text-5xl">
          {OVERVIEW.hero}
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-primary-foreground/85 sm:text-xl">
          {OVERVIEW.heroSub}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
            <Link to="/simulator">
              Run the corridor simulator <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
          >
            <Link to="/pilot">See the pilot dashboard</Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {OVERVIEW.values.map((v, i) => {
          const Icon = ICONS[i] ?? Zap;
          return (
            <Panel key={v.title}>
              <div className="flex size-10 items-center justify-center rounded-lg bg-accent/15 text-secondary">
                <Icon className="size-5" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-primary">{v.title}</h2>
              <p className="mt-2">
                <span className="num text-2xl font-semibold text-secondary">{v.metric}</span>{" "}
                <span className="text-sm text-muted-foreground">{v.metricLabel}</span>
              </p>
              <p className="mt-3 text-sm text-muted-foreground">{v.body}</p>
            </Panel>
          );
        })}
      </section>

      <section className="grid gap-4 rounded-xl bg-card p-5 shadow-card sm:grid-cols-3 sm:p-6">
        {OVERVIEW.stats.map((s) => (
          <div key={s.label} className="sm:border-l sm:pl-5 sm:first:border-l-0 sm:first:pl-0">
            <p className="num text-3xl font-semibold text-primary">{s.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </section>

      <Panel title="How it works" description="Two pools, one matching engine in the middle.">
        <div className="grid items-stretch gap-3 md:grid-cols-[1fr_auto_1.2fr_auto_1fr]">
          <div className="rounded-xl bg-muted p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
              UAE pool
            </p>
            <p className="num mt-1 text-xl font-semibold text-primary">AED</p>
            <p className="mt-2 text-sm text-muted-foreground">
              NRI remittances and UAE buyer payments land here.
            </p>
          </div>
          <div className="flex items-center justify-center text-accent">
            <ArrowLeftRight className="size-6 rotate-90 md:rotate-0" />
          </div>
          <div className="rounded-xl bg-primary p-4 text-primary-foreground">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              FIFO netting engine
            </p>
            <p className="mt-1 font-heading text-xl font-bold">Match first, settle the rest</p>
            <p className="mt-2 text-sm text-primary-foreground/80">
              Opposite flows are paired first-in, first-out. Only the leftover goes through a
              partner bank.
            </p>
          </div>
          <div className="flex items-center justify-center text-accent">
            <ArrowLeftRight className="size-6 rotate-90 md:rotate-0" />
          </div>
          <div className="rounded-xl bg-muted p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
              India pool
            </p>
            <p className="num mt-1 text-xl font-semibold text-primary">INR ₹</p>
            <p className="mt-2 text-sm text-muted-foreground">
              SMB import payments and export receipts settle here.
            </p>
          </div>
        </div>
      </Panel>
    </div>
  );
}
