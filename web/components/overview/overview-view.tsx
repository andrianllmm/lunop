"use client"

import { ArrowRightIcon, HistoryIcon } from "lucide-react"
import Link from "next/link"
import { useCallback, useEffect, useMemo, useState } from "react"

import { LoadError } from "@/components/load-error"
import { BarangayMap, type BarangayCollection } from "@/components/barangay-map"
import { DecisionCard, LevelBadge } from "@/components/decision-card"
import { ForecastChart } from "@/components/forecast-chart"
import { PriorityLegend, priorityColor } from "@/components/priority-legend"
import { Alert, AlertTitle } from "@/components/ui/alert"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useOnline } from "@/hooks/use-online"
import { useReports } from "@/hooks/use-reports"
import { config } from "@/lib/config"
import { getJSON } from "@/lib/data"
import { fmtDate, fmtRange } from "@/lib/format"
import { engineState } from "@/lib/state"
import { daysBetween } from "@/lib/time"
import type { Forecast } from "@/lib/types"

/** A forecast older than this many days gets a "data from" warning. */
const STALE_DAYS = 2

const TOP_LIST = 8

export function OverviewView() {
  const [forecast, setForecast] = useState<Forecast | null>(null)
  const [geo, setGeo] = useState<BarangayCollection | null>(null)
  const [now, setNow] = useState<Date | null>(null)
  const online = useOnline()
  const { reports } = useReports()
  const [hover, setHover] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([
      getJSON<Forecast>("/data/forecast.json"),
      getJSON<BarangayCollection>("/data/barangays.geojson"),
    ])
      .then(([f, g]) => {
        setForecast(f)
        setGeo(g)
        setNow(new Date())
      })
      .catch((e: Error) => setError(e.message))
  }, [])

  const barangays = useMemo(() => geo?.features.map((f) => f.properties) ?? [], [geo])
  // Live reports, refetched every minute; until they load (or offline with none cached), the forecast alone
  const state = useMemo(
    () => (forecast && now ? engineState(forecast, barangays, reports ?? [], now) : null),
    [forecast, barangays, reports, now],
  )
  const rank = useMemo(() => new Map(state?.ranked.map((r) => [r.psgc, r])), [state])
  const fill = useCallback((b: { psgc: string }) => priorityColor(rank.get(b.psgc)), [rank])
  const outlined = useMemo(() => new Set(state?.countdowns.keys()), [state])

  if (error) return <LoadError what="the forecast" detail={error} />
  if (!forecast || !geo || !state || !now) return <Skeleton className="h-[40rem] w-full" />

  const peak = forecast.weeks.reduce((a, b) => (b.expected > a.expected ? b : a))
  const expectedCases = Math.round(peak.expected)
  const usualCases = Math.round(peak.baseline)
  const vsUsual =
    expectedCases > usualCases
      ? `Up from the usual ${usualCases} for this time of year.`
      : expectedCases < usualCases
        ? `Below the usual ${usualCases} for this time of year.`
        : `In line with the usual ${usualCases} for this time of year.`
  const age = daysBetween(forecast.issued, now, config.utc_offset_h)
  const hovered = hover ? rank.get(hover) : undefined
  const top = state.ranked.filter((r) => r.weight > 0).slice(0, TOP_LIST)

  const actionsDue = state.recommendations.length
  const rankedCount = state.ranked.filter((r) => r.weight > 0).length

  return (
    <div className="flex flex-col gap-10">
      {/* Offline, the layout's banner already shows the data date. */}
      {online && age > STALE_DAYS && (
        <Alert variant="destructive">
          <HistoryIcon />
          <AlertTitle>Not updated recently. Showing data from {fmtDate(forecast.issued, { year: "numeric" })}.</AlertTitle>
        </Alert>
      )}

      <section aria-labelledby="situation" className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <LevelBadge level={forecast.level} size="lg" />
          <span className="text-sm text-muted-foreground">
            Bulletin of {fmtDate(forecast.issued, { year: "numeric" })} · data to {fmtDate(forecast.data_as_of)}
          </span>
        </div>
        <div className="flex max-w-3xl flex-col gap-3">
          <h2 id="situation" className="text-3xl leading-tight font-bold md:text-4xl">
            About {expectedCases} {expectedCases === 1 ? "case" : "cases"} a week expected by {fmtDate(peak.week_start)}
          </h2>
          <p className="text-lg text-muted-foreground">
            {vsUsual}
            {forecast.variant === "rain_only" && " Based on recent heavy rain, not on reported cases."}
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-px border-t-2 border-foreground bg-border lg:grid-cols-4">
          <Stat label="Peak cases a week" value={peak.expected.toFixed(1)} note={`Likely ${fmtRange(peak.lo, peak.hi)}`} />
          <Stat label="Versus usual" value={`${forecast.ratio}×`} note={`Usual is ${peak.baseline.toFixed(1)} a week`} />
          <Stat label="Peak week" value={fmtDate(peak.week_start)} note={forecast.rain_peak_date ? `Heaviest rain ${fmtDate(forecast.rain_peak_date)}` : "Week it starts"} />
          <Stat label="Actions to take" value={String(actionsDue)} note={`${rankedCount} barangays flood-prone`} />
        </dl>
      </section>

      <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Expected cases</CardTitle>
            <CardDescription>Cases a week in Iloilo City. The shaded band is the likely range.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <ForecastChart bulletin={forecast} />
            <SourceNote>
              Weekly model fitted to DOH PIDSR cases, driven by Open-Meteo rainfall. <Link href="/methods">How it works</Link>
            </SourceNote>
          </CardContent>
        </Card>

        <DecisionCard state={state} offline={!online} />
      </div>

      <section aria-labelledby="where" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 id="where" className="text-2xl font-semibold">
              Where to act first
            </h2>
            <p className="text-muted-foreground">
              Estimated from flood-prone area, population and flood reports. Not confirmed cases.
            </p>
          </div>
          <PriorityLegend countdowns={outlined.size > 0} />
        </div>
        <div className="grid overflow-hidden rounded-md border bg-card lg:grid-cols-5">
          <div className="flex flex-col lg:col-span-3 lg:border-r">
            <BarangayMap
              features={geo.features}
              fill={fill}
              outlined={outlined}
              onHover={setHover}
              className="h-[22rem] rounded-none md:h-[30rem]"
            />
            <p className="min-h-11 border-t px-4 py-3 text-sm" aria-live="polite">
              {hovered ? (
                <>
                  <span className="font-medium">{hovered.name}</span>
                  <span className="text-muted-foreground">
                    {" "}
                    · #{hovered.rank} · {hovered.pop.toLocaleString("en-US")} people · {Math.round(hovered.hazard)}%
                    flood-prone · {fmtRange(...hovered.doses)} doses
                  </span>
                </>
              ) : (
                <span className="text-muted-foreground">Tap a barangay for details.</span>
              )}
            </p>
          </div>
          <div className="flex flex-col border-t lg:col-span-2 lg:border-t-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted hover:bg-muted">
                  <TableHead className="w-10 pl-4">#</TableHead>
                  <TableHead>Barangay</TableHead>
                  <TableHead className="text-right">Flood-prone</TableHead>
                  <TableHead className="pr-4 text-right">Doses</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="tabular-nums">
                {top.map((r) => (
                  <TableRow key={r.psgc} className="h-14">
                    <TableCell className="pl-4 font-mono text-muted-foreground">{r.rank}</TableCell>
                    <TableCell className="whitespace-normal">
                      <span className="font-medium">{r.name}</span>
                      <span className="block text-xs text-muted-foreground">
                        {r.pop.toLocaleString("en-US")} people
                        {r.access_flag && " · far from hospital"}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">{Math.round(r.hazard)}%</TableCell>
                    <TableCell className="pr-4 text-right">{fmtRange(...r.doses)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Link
              href="/priority"
              className="mt-auto flex h-12 items-center justify-between border-t px-4 text-sm font-medium text-primary hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
            >
              See all barangays
              <ArrowRightIcon aria-hidden className="size-4" />
            </Link>
          </div>
        </div>
        <SourceNote>Flood hazard from Project NOAH (100-year). Population from WorldPop. Doses are for supply planning only.</SourceNote>
      </section>
    </div>
  )
}

/** One headline number. */
function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="flex flex-col gap-1 bg-background px-4 py-4 max-lg:odd:pl-0 lg:px-5 lg:first:pl-0">
      <dt className="font-mono text-[11px] font-medium tracking-[0.12em] text-muted-foreground uppercase">{label}</dt>
      <dd className="font-heading text-3xl font-bold tabular-nums md:text-4xl">{value}</dd>
      <dd className="text-sm text-muted-foreground">{note}</dd>
    </div>
  )
}

/** Where a figure comes from. */
function SourceNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs text-muted-foreground [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2">
      <span className="font-medium text-foreground">Source: </span>
      {children}
    </p>
  )
}
