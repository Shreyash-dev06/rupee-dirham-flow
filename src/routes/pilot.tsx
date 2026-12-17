import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader, Panel } from "@/components/mesh/Page";
import { useMesh } from "@/data/mesh-store";
import { PILOT, computePilot, formatPct } from "@/data/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/pilot")({
  head: () => ({
    meta: [
      { title: "Pilot Dashboard — Paytm Liquidity Mesh" },
      {
        name: "description",
        content:
          "60-day pilot tracker: net-match rate against the 30% target and 15% kill line, default rate and six pilot pairs. Mock data.",
      },
      { property: "og:title", content: "Pilot Dashboard — Paytm Liquidity Mesh" },
      {
        property: "og:description",
        content:
          "Is the pilot on track, at risk, or at kill criteria? Driven by live simulator values.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Pilot,
});

function statusClass(status: string) {
  if (status === "On track") return "bg-success text-success-foreground";
  if (status === "At risk") return "bg-warning text-warning-foreground";
  return "bg-destructive text-destructive-foreground";
}

function Pilot() {
  const { state } = useMesh();
  const p = computePilot(state);
  const defaultOk = PILOT.defaultRatePct <= PILOT.defaultThresholdPct;
  const yMax = Math.max(50, Math.ceil(p.netMatchPct / 10) * 10 + 10);

  return (
    <div>
      <PageHeader
        eyebrow="Proof plan"
        title="Pilot Dashboard"
        description="A 60-day pilot with a clear pass mark and a clear stop rule."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel>
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
            60-day pilot
          </p>
          <p className="mt-2 text-sm text-muted-foreground">Current day</p>
          <p className="num text-4xl font-semibold text-primary">
            {PILOT.currentDay}
            <span className="text-lg text-muted-foreground"> / {PILOT.totalDays}</span>
          </p>
          <Progress value={(PILOT.currentDay / PILOT.totalDays) * 100} className="mt-3 h-2" />
          <p className="num mt-2 text-xs text-muted-foreground">
            {PILOT.totalDays - PILOT.currentDay} days remaining
          </p>
        </Panel>

        <Panel>
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
            Pilot status
          </p>
          <span
            data-testid="pilot-status"
            className={cn(
              "mt-3 inline-flex rounded-full px-4 py-1.5 font-heading text-lg font-bold",
              statusClass(p.status),
            )}
          >
            {p.status}
          </span>
          <p className="mt-3 text-sm text-muted-foreground">
            On track at {PILOT.targetMatchPct}%+ match. Kill criteria: match below{" "}
            {PILOT.killMatchPct}% or defaults above {PILOT.defaultThresholdPct}%.
          </p>
        </Panel>

        <Panel>
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
            Credit default rate
          </p>
          <p className="mt-2">
            <span className="num text-4xl font-semibold text-primary">
              {formatPct(PILOT.defaultRatePct)}
            </span>{" "}
            <span className="text-sm text-muted-foreground">
              vs {PILOT.defaultThresholdPct}% threshold
            </span>
          </p>
          <div className="relative mt-3 h-2 rounded-full bg-muted">
            <div
              className={cn("h-full rounded-full", defaultOk ? "bg-success" : "bg-destructive")}
              style={{ width: `${Math.min(100, (PILOT.defaultRatePct / 4) * 100)}%` }}
            />
            <div className="absolute -top-1 left-1/2 h-4 w-0.5 bg-destructive" />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {defaultOk ? "Within threshold." : "Above threshold."} Red marker shows the 2% line.
          </p>
        </Panel>
      </div>

      <Panel
        className="mt-4"
        title="Net-match rate"
        description="Share of corridor volume matched internally, weighted by volume across all pilot pairs."
        action={
          <p
            data-testid="net-match"
            className="num text-3xl font-semibold text-primary sm:text-4xl"
          >
            {formatPct(p.netMatchPct)}
          </p>
        }
      >
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={p.history} margin={{ top: 8, right: 76, left: -16, bottom: 0 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="day"
                type="number"
                domain={[1, PILOT.totalDays]}
                ticks={[1, 10, 20, 30, 40, 50, 60]}
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                tickLine={false}
              />
              <YAxis
                domain={[0, yMax]}
                unit="%"
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid var(--border)",
                  fontSize: 12,
                  fontFamily: "var(--font-mono)",
                }}
                labelFormatter={(day) => `Day ${day}`}
                formatter={(value) => [`${value}%`, "Net-match rate"]}
              />
              <ReferenceLine
                y={PILOT.targetMatchPct}
                stroke="var(--success)"
                strokeDasharray="6 4"
                label={{
                  value: "Target 30%",
                  position: "right",
                  fontSize: 11,
                  fill: "var(--success)",
                }}
              />
              <ReferenceLine
                y={PILOT.killMatchPct}
                stroke="var(--destructive)"
                strokeDasharray="6 4"
                label={{
                  value: "Kill 15%",
                  position: "right",
                  fontSize: 11,
                  fill: "var(--destructive)",
                }}
              />
              <Line
                dataKey="matchRate"
                stroke="var(--primary)"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Today's value moves with the{" "}
          <Link to="/simulator" className="font-semibold text-secondary underline">
            Corridor Simulator
          </Link>{" "}
          inputs and the netting toggle.
        </p>
      </Panel>

      <Panel className="mt-4" title="Pilot pairs">
        <div className="space-y-3 sm:hidden">
          {p.pairs.map((pair) => (
            <article key={pair.smb} className="rounded-xl border border-border bg-muted/40 p-4">
              <h3 className="text-sm font-semibold text-primary">{pair.smb}</h3>
              {pair.live ? (
                <p className="mt-1 text-xs font-semibold text-secondary">Simulator</p>
              ) : null}
              <dl className="mt-3 space-y-3 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">NRI sender</dt>
                  <dd className="mt-1">{pair.nri}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Matched %</dt>
                  <dd className="num font-semibold">{formatPct(pair.matchedPct)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Status</dt>
                  <dd
                    className={cn(
                      "rounded-full px-2.5 py-1 text-xs font-semibold",
                      statusClass(pair.status),
                    )}
                  >
                    {pair.status}
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
        <div className="hidden min-w-0 sm:block">
          <Table className="min-w-[600px]">
            <TableHeader>
              <TableRow>
                <TableHead>SMB</TableHead>
                <TableHead>NRI sender</TableHead>
                <TableHead className="text-right">Matched %</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {p.pairs.map((pair) => (
                <TableRow key={pair.smb}>
                  <TableCell className="font-medium">
                    {pair.smb}
                    {pair.live ? (
                      <span className="ml-2 rounded-full bg-accent/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-secondary">
                        Simulator
                      </span>
                    ) : null}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{pair.nri}</TableCell>
                  <TableCell className="num text-right">{formatPct(pair.matchedPct)}</TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        "inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        statusClass(pair.status),
                      )}
                    >
                      {pair.status}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Panel>
    </div>
  );
}
