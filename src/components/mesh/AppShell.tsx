import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Label } from "@/components/ui/label";
import { useMesh } from "@/data/mesh-store";

import { NumberField } from "./NumberField";

const TABS = [
  { to: "/", label: "Overview" },
  { to: "/simulator", label: "Corridor Simulator" },
  { to: "/forecaster", label: "Flow Forecaster" },
  { to: "/invoice-credit", label: "Invoice Credit" },
  { to: "/compliance", label: "Compliance Copilot" },
  { to: "/pilot", label: "Pilot Dashboard" },
] as const;

function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="var(--primary)" />
      <path
        d="M9 12h14M23 12l-3-3M23 20H9M9 20l3 3"
        stroke="var(--accent)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { state, update } = useMesh();

  return (
    <div className="min-h-screen bg-background">
      <div
        role="status"
        className="sticky top-0 z-40 h-7 bg-navy-deep px-4 py-1.5 text-center text-xs font-medium tracking-wide text-accent"
      >
        Prototype · Mock data · Not a live product.
      </div>
      <div className="bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3 sm:px-6">
          <Link to="/" className="flex min-w-0 items-center gap-2.5">
            <Logo />
            <span className="min-w-0 truncate font-heading text-base font-bold text-primary sm:text-lg">
              Paytm Liquidity Mesh
            </span>
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            <Label htmlFor="fx-rate" className="text-xs text-muted-foreground">
              FX rate · 1 AED =
            </Label>
            <NumberField
              id="fx-rate"
              prefix="₹"
              min={0.01}
              step={0.1}
              value={state.fxRate}
              onChange={(fxRate) => update({ fxRate })}
              className="w-28"
            />
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              assumption
            </span>
          </div>
        </div>
      </div>
      <div className="sticky top-7 z-30 border-b bg-card/95 backdrop-blur-sm">
        <nav
          aria-label="Sections"
          className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-3 sm:px-5"
        >
          {TABS.map((tab) => (
            <Link
              key={tab.to}
              to={tab.to}
              activeOptions={{ exact: true }}
              className="shrink-0 whitespace-nowrap border-b-2 border-transparent px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              activeProps={{
                className: "!border-accent !text-primary",
              }}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
      </div>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      <footer className="mx-auto max-w-7xl px-4 pb-8 text-xs text-muted-foreground sm:px-6">
        Hackathon prototype. All names, rates and figures are illustrative mock data.
      </footer>
    </div>
  );
}
