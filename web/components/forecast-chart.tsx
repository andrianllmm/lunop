"use client"

import { Area, Bar, CartesianGrid, ComposedChart, Line, ReferenceDot, ReferenceLine, XAxis, YAxis } from "recharts"

import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { fmtDate, fmtRange } from "@/lib/format"
import type { Forecast } from "@/lib/types"

const chartConfig = {
  cases: { label: "Actual cases", color: "var(--chart-5)" },
  expected: { label: "Expected", color: "var(--primary)" },
  band: { label: "Likely range", color: "var(--chart-1)" },
  baseline: { label: "Usual", color: "var(--muted-foreground)" },
} satisfies ChartConfig

type Actual = { week_start: string; cases: number; baseline: number }

/** Weekly forecast with its 80% interval and baseline, over actual cases when known. */
export function ForecastChart({ bulletin, actual = [] }: { bulletin: Forecast; actual?: Actual[] }) {
  const rows = new Map<string, { week: string; cases?: number; baseline?: number; expected?: number; band?: [number, number] }>()
  for (const a of actual) rows.set(a.week_start, { week: a.week_start, cases: a.cases, baseline: a.baseline })
  for (const w of bulletin.weeks) {
    const row = rows.get(w.week_start) ?? { week: w.week_start, baseline: w.baseline }
    rows.set(w.week_start, { ...row, expected: w.expected, band: [w.lo, w.hi] })
  }
  const data = [...rows.values()].sort((a, b) => a.week.localeCompare(b.week))
  const peak = bulletin.weeks.reduce((a, b) => (b.expected > a.expected ? b : a))
  const peakIdx = data.findIndex((d) => d.week === peak.week_start)
  const peakAlign =
    peakIdx === 0 || peak.week_start === bulletin.issued
      ? { textAnchor: "start" as const, dx: 8 }
      : peakIdx === data.length - 1
        ? { textAnchor: "end" as const, dx: -8 }
        : { textAnchor: "middle" as const, dx: 0 }

  return (
    <ChartContainer config={chartConfig} className="aspect-auto h-72 w-full">
      <ComposedChart data={data} margin={{ left: -12, right: 12, top: 20 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="week" tickLine={false} axisLine={false} tickFormatter={(w: string) => fmtDate(w)} minTickGap={16} />
        <YAxis tickLine={false} axisLine={false} allowDecimals={false} />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(w) => `Week of ${fmtDate(String(w), { year: "numeric" })}`}
              formatter={(value, name) => {
                const label = chartConfig[name as keyof typeof chartConfig]?.label ?? String(name)
                const formatted = Array.isArray(value)
                  ? fmtRange(Number(value[0]), Number(value[1]))
                  : typeof value === "number"
                    ? Number.isInteger(value)
                      ? value.toLocaleString("en-US")
                      : value.toFixed(1)
                    : String(value)
                return (
                  <div className="flex flex-1 items-center justify-between gap-4 leading-none">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-mono font-medium text-foreground tabular-nums">{formatted}</span>
                  </div>
                )
              }}
            />
          }
        />
        <ReferenceLine
          x={bulletin.issued}
          stroke="var(--foreground)"
          strokeDasharray="3 3"
          label={{ value: "Issued", position: "insideTopLeft", dx: 6, className: "fill-muted-foreground text-xs" }}
        />
        {actual.length > 0 && <Bar dataKey="cases" fill="var(--color-cases)" fillOpacity={0.5} maxBarSize={40} isAnimationActive={false} />}
        <Area dataKey="band" stroke="none" fill="var(--color-band)" fillOpacity={0.22} isAnimationActive={false} />
        <Line dataKey="baseline" stroke="var(--color-baseline)" strokeDasharray="4 4" dot={false} isAnimationActive={false} />
        <Line dataKey="expected" stroke="var(--color-expected)" strokeWidth={2.5} dot={{ r: 3.5, fill: "var(--background)", strokeWidth: 2 }} activeDot={{ r: 5 }} isAnimationActive={false} />
        <ReferenceDot
          x={peak.week_start}
          y={peak.expected}
          r={5}
          fill="var(--color-expected)"
          stroke="var(--background)"
          strokeWidth={2}
          label={{
            value: `Peak ${Math.round(peak.expected)}`,
            position: "top",
            offset: 10,
            dx: peakAlign.dx,
            textAnchor: peakAlign.textAnchor,
            className: "fill-foreground text-xs font-semibold",
          }}
        />
        <ChartLegend content={<ChartLegendContent />} />
      </ComposedChart>
    </ChartContainer>
  )
}
