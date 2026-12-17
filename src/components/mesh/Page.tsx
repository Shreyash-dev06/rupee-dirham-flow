import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <header className="mb-6">
      <p className="text-xs font-semibold uppercase tracking-widest text-secondary">{eyebrow}</p>
      <h1 className="mt-1 text-2xl font-bold text-primary sm:text-3xl">{title}</h1>
      <p className="mt-2 max-w-3xl text-sm text-muted-foreground sm:text-base">{description}</p>
    </header>
  );
}

export function Panel({
  title,
  description,
  action,
  className,
  children,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("min-w-0 rounded-xl bg-card p-4 shadow-card sm:p-6", className)}>
      {title ? (
        <div className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-primary">{title}</h2>
            {description ? (
              <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            ) : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function AiCallout({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-foreground">
      {children}
    </div>
  );
}
