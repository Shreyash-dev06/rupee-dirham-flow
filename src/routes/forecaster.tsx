import { createFileRoute } from "@tanstack/react-router";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { AiCallout, PageHeader, Panel } from "@/components/mesh/Page";
import { useMesh } from "@/data/mesh-store";
import { FORECAST_EVENTS, computeForecast, formatAED, formatINR } from "@/data/mock-data";

export const Route = createFileRoute("/forecaster")({
  head: () => ({
    meta: [
      { title: "Flow Forecaster — Paytm Liquidity Mesh" },
      {
        name: "description",
        content:
          "30-day forecast of India ↔ UAE flow imbalance with a confidence band and a recommended treasury buffer. Mock data.",
      },
      { property: "og:title", content: "Flow Forecaster — Paytm Liquidity Mesh" },
      {
        property: "og:description",
        content: "The AI forecast that sizes the netting pool: events, sliders and buffer.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Forecaster,
});

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid var(--border)",
  fontSize: 12,
  fontFamily: "var(--font-mono)",
};

function Forecaster() {
  const { state, update } = useMesh();
  const f = computeForecast(state);

  return (
    <div>
      <PageHeader
        eyebrow="AI engine 1"
        title="Flow Forecaster"
        description="Predicts which way money will lean over the next 30 days, so the treasury knows how much to hold in each pool."
      />

      <div className="mb-4">
        <AiCallout>
          <strong className="text-primary">Why AI is core:</strong> without this forecast, the
          netting pool cannot be sized.
        </AiCallout>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Panel
          title="Directional flow imbalance · next 30 days"
          description="Above zero: more AED→INR than INR→AED. Shaded area is the confidence band. ₹ lakh per day."
        >
          <div className="h-72 w-full sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={f.series} margin={{ top: 24, right: 36, left: -12, bottom: 0 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  tickLine={false}
                  interval={4}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  labelFormatter={(day) => `Day ${day}`}
                  formatter={(value, name) => [
                    Array.isArray(value) ? `${value[0]} to ${value[1]}` : String(value),
                    name === "band" ? "Confidence band" : "Net imbalance",
                  ]}
                />
                <ReferenceLine y={0} stroke="var(--muted-foreground)" />
                {FORECAST_EVENTS.map((e) => (
                  <ReferenceLine
                    key={e.label}
                    x={e.day}
                    stroke="var(--warning)"
                    strokeDasharray="4 4"
                    label={{
                      value: e.label === "Month-end payday" ? "Month-end" : e.label,
                      position: "top",
                      fontSize: 11,
                      fill: "var(--foreground)",
                    }}
                  />
                ))}
                <Area
                  dataKey="band"
                  stroke="none"
                  fill="var(--accent)"
                  fillOpacity={0.22}
                  isAnimationActive={false}
                />
                <Line
                  dataKey="imbalance"
                  stroke="var(--primary)"
                  strokeWidth={2.5}
                  dot={false}
                  isAnimationActive={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Event markers: Payday (1st), Eid, Diwali and month-end payday. Illustrative calendar.
          </p>
        </Panel>

        <div className="space-y-4">
          <section className="rounded-xl bg-primary p-5 text-primary-foreground shadow-card sm:p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-accent">
              Recommended treasury buffer
            </h2>
            <p data-testid="buffer-inr" className="num mt-2 text-3xl font-semibold">
              {formatINR(f.bufferInr)}
            </p>
            <p className="num mt-1 text-lg text-primary-foreground/80">{formatAED(f.bufferAed)}</p>
            <p className="mt-4 text-sm text-primary-foreground/90">{f.explanation}</p>
          </section>

          <Panel title="What-if controls">
            <div className="space-y-5">
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <Label htmlFor="gmv">Soundbox GMV growth %</Label>
                  <span className="num text-sm font-semibold text-primary">
                    {state.gmvGrowthPct}%
                  </span>
                </div>
                <Slider
                  id="gmv"
                  aria-label="Soundbox GMV growth %"
                  min={0}
                  max={40}
                  step={1}
                  value={[state.gmvGrowthPct]}
                  onValueChange={([v]) => update({ gmvGrowthPct: v ?? 0 })}
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  Higher merchant sales mean more SMB import payments (INR→AED).
                </p>
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <Label htmlFor="season">Remittance seasonality weight</Label>
                  <span className="num text-sm font-semibold text-primary">
                    {state.seasonalityWeight.toFixed(1)}×
                  </span>
                </div>
                <Slider
                  id="season"
                  aria-label="Remittance seasonality weight"
                  min={0}
                  max={2}
                  step={0.1}
                  value={[state.seasonalityWeight]}
                  onValueChange={([v]) => update({ seasonalityWeight: v ?? 0 })}
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  How strongly festivals and paydays lift NRI remittances (AED→INR).
                </p>
              </div>
            </div>
          </Panel>
        </div>
      </div>

      <Panel
        className="mt-4"
        title="The two directions"
        description="Daily forecast for each side of the corridor. ₹ lakh per day."
      >
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={f.series} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                tickLine={false}
                interval={4}
              />
              <YAxis
                domain={["auto", "auto"]}
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip contentStyle={tooltipStyle} labelFormatter={(day) => `Day ${day}`} />
              <Line
                name="AED→INR"
                dataKey="aedToInr"
                stroke="var(--accent)"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
              />
              <Line
                name="INR→AED"
                dataKey="inrToAed"
                stroke="var(--secondary)"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-accent" /> AED→INR (remittances, export
            receipts)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-secondary" /> INR→AED (SMB import payments)
          </span>
        </div>
      </Panel>
    </div>
  );
}
