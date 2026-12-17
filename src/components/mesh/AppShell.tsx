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
      <div className="bg-card">
        <div className="mx-auto grid max-w-7xl gap-3 px-4 py-4 sm:flex sm:items-center sm:justify-between sm:px-6">
          <Link to="/" className="flex min-w-0 items-center gap-2.5">
            <Logo />
            <span className="min-w-0 truncate font-heading text-base font-bold text-primary sm:text-lg">
              Paytm Liquidity Mesh
            </span>
          </Link>
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 sm:flex sm:shrink-0">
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
              className="w-full sm:w-28"
            />
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              assumption
            </span>
          </div>
        </div>
      </div>
      <div className="sticky top-0 z-30 border-b bg-card/95 backdrop-blur-sm">
        <nav
          aria-label="Sections"
          className="mx-auto grid max-w-7xl grid-cols-2 gap-1 px-3 py-2 sm:grid-cols-3 lg:flex lg:py-0 sm:px-5"
        >
          {TABS.map((tab) => (
            <Link
              key={tab.to}
              to={tab.to}
              activeOptions={{ exact: true }}
              className="flex min-h-11 items-center justify-center border-b-2 border-transparent px-2 py-2 text-center text-xs font-medium text-muted-foreground transition-colors hover:text-primary sm:text-sm lg:shrink-0 lg:whitespace-nowrap lg:px-3 lg:py-2.5"
              activeProps={{
                className: "!border-accent !text-primary",
              }}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
      </div>
      <main className="mx-auto min-w-0 max-w-7xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
    </div>
  );
}
