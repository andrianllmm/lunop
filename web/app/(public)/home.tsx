"use client"

import { ArrowRightIcon, LayoutDashboardIcon, MapPinnedIcon, MegaphoneIcon, TrendingUpIcon, ListChecksIcon } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

import { useLang } from "@/app/(public)/lang"
import { LevelBadge } from "@/components/decision-card"
import { Container } from "@/components/masthead"
import { Eyebrow } from "@/components/page-header"
import { Skeleton } from "@/components/ui/skeleton"
import { getJSON, type Performance } from "@/lib/data"
import { fmtDate } from "@/lib/format"
import type { Forecast, Level } from "@/lib/types"

/** Landing page text in English and Filipino. */
const copy = {
  en: {
    locale: "en-US",
    eyebrow: "For the Iloilo City Health Office and residents",
    title: "Know when cases will rise after a flood, and where to act first.",
    desc: "LUNOP turns rainfall, flood hazard and community reports into a timed response plan for the City Health Office.",
    report: "Report flooding",
    dashboard: "Open dashboard",
    bulletin: "Current bulletin",
    levelLabel: {
      Normal: "Normal risk",
      Elevated: "Elevated risk",
      High: "High risk",
      Severe: "Severe risk",
    } satisfies Record<Level, string>,
    expected: (n: number, date: string) => `About ${n} ${n === 1 ? "case" : "cases"} a week expected by ${date}`,
    usual: (n: number) => `The usual is ${n} a week.`,
    issued: (date: string) => `Issued ${date}`,
    seePlan: "See what to do",
    unavailable: "The current bulletin could not be loaded.",
    forTitle: "What you can do here",
    reportDesc: "For residents and barangay health workers. Send a flood report in under 30 seconds, even without signal.",
    dashboardDesc: "For health officers. Expected cases, priority barangays and the actions due now.",
    howTitle: "How it works",
    steps: [
      { title: "Forecast the surge", desc: "Expected weekly cases and the likely peak, from recent rainfall." },
      { title: "Rank the barangays", desc: "Flood-prone area, population and flood reports decide where to go first." },
      { title: "Act on time", desc: "Prophylaxis, advisories, case finding and hospital readiness, each with a deadline." },
    ],
    evidenceTitle: "Tested on past floods",
    evidenceDesc: "Each flood was held out and forecast as if it were new.",
    surgesValue: (caught: number, total: number) => `${caught} of ${total}`,
    surges: "past surges warned of, with recent case data",
    peakValue: (weeks: string) => `±${weeks} wk`,
    peak: "average error in peak timing",
    events: "heavy-rain events tested, 2008–2022",
    why: "Floodwater spreads leptospirosis. In a Philippine study, admissions rose most about two weeks after heavy rain (Matsushita et al., 2018). That gap is the time to act.",
    methods: "Read the methods",
  },
  fil: {
    locale: "fil-PH",
    eyebrow: "Para sa Iloilo City Health Office at sa mga residente",
    title: "Alamin kung kailan tataas ang mga kaso pagkatapos ng baha, at kung saan dapat unang kumilos.",
    desc: "Pinagsasama ng LUNOP ang datos ng ulan, panganib ng baha, at mga ulat ng komunidad para sa maagap na plano ng aksyon ng City Health Office.",
    report: "Mag-ulat ng baha",
    dashboard: "Buksan ang dashboard",
    bulletin: "Kasalukuyang bulletin",
    levelLabel: {
      Normal: "Normal na panganib",
      Elevated: "Bahagyang mataas na panganib",
      High: "Mataas na panganib",
      Severe: "Matinding panganib",
    } satisfies Record<Level, string>,
    expected: (n: number, date: string) => `Tinatayang ${n} kaso bawat linggo pagsapit ng ${date}`,
    usual: (n: number) => `Ang karaniwan ay ${n} bawat linggo.`,
    issued: (date: string) => `Inilabas noong ${date}`,
    seePlan: "Tingnan ang dapat gawin",
    unavailable: "Hindi makuha ang kasalukuyang bulletin.",
    forTitle: "Ang magagawa mo rito",
    reportDesc: "Para sa mga residente at barangay health worker. Magpadala ng ulat ng baha sa loob ng 30 segundo, kahit walang signal.",
    dashboardDesc: "Para sa mga health officer. Mga inaasahang kaso, mga barangay na dapat unahin, at mga aksyong kailangang gawin ngayon.",
    howTitle: "Paano ito gumagana",
    steps: [
      { title: "Tantiyahin ang pagtaas ng kaso", desc: "Inaasahang bilang ng kaso bawat linggo at kung kailan ito pinakamataas, batay sa mga nakaraang pag-ulan." },
      { title: "Tukuyin ang mga uunahing barangay", desc: "Lawak ng lugar na bahain, populasyon, at mga ulat ng baha ang batayan kung saan unang kikilos." },
      { title: "Kumilos sa tamang oras", desc: "Prophylaxis, abiso, paghahanap ng mga kaso, at kahandaan ng ospital—bawat isa ay may takdang oras." },
    ],
    evidenceTitle: "Sinubok sa mga nakaraang baha",
    evidenceDesc: "Bawat nakaraang baha ay ibinukod sa modelo at tinantiya na parang bagong pangyayari.",
    surgesValue: (caught: number, total: number) => `${caught} sa ${total}`,
    surges: "mga nakaraang pagtaas ng kaso na nabigyan ng babala, gamit ang kamakailang datos ng kaso",
    peakValue: (weeks: string) => `±${weeks} linggo`,
    peak: "karaniwang agwat sa tinantiyang peak ng kaso",
    events: "malalakas na pag-ulan na sinuri, 2008–2022",
    why: "Naikakalat ng tubig-baha ang leptospirosis. Sa isang pag-aaral sa Pilipinas, pinakamarami ang naoospital mga dalawang linggo pagkatapos ng malakas na ulan (Matsushita et al., 2018). Iyon ang panahon upang kumilos nang maaga.",
    methods: "Basahin ang pamamaraan",
  },
}

const STEP_ICONS = [TrendingUpIcon, MapPinnedIcon, ListChecksIcon]

export function Home() {
  const { lang } = useLang()
  const t = copy[lang]

  const [forecast, setForecast] = useState<Forecast | null | undefined>(undefined)
  const [perf, setPerf] = useState<Performance | null>(null)

  useEffect(() => {
    getJSON<Forecast>("/data/forecast.json").then(setForecast, () => setForecast(null))
    getJSON<Performance>("/data/performance.json").then(setPerf, () => {})
  }, [])

  const peak = forecast?.weeks.reduce((a, b) => (b.expected > a.expected ? b : a))
  const loeo = perf?.loeo.summary

  return (
    <>
      <section className="bg-strip text-strip-foreground">
        <Container className="grid gap-10 py-12 md:py-20 lg:grid-cols-[1.3fr_1fr] lg:items-center lg:gap-16">
          <div className="flex flex-col gap-6">
            <Eyebrow className="text-white/75">{t.eyebrow}</Eyebrow>
            <h1 className="text-4xl leading-[1.08] font-bold md:text-5xl">{t.title}</h1>
            <p className="max-w-xl text-lg text-white/80">{t.desc}</p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/report"
                className="inline-flex h-12 items-center gap-2 rounded-md bg-white px-6 font-semibold text-strip transition-colors hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <MegaphoneIcon aria-hidden className="size-5" />
                {t.report}
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex h-12 items-center gap-2 rounded-md border border-white/50 px-6 font-semibold transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <LayoutDashboardIcon aria-hidden className="size-5" />
                {t.dashboard}
              </Link>
            </div>
          </div>

          <div className="rounded-md border border-border bg-background p-6 text-foreground shadow-xl md:p-8 dark:border-border-strong">
            <Eyebrow>{t.bulletin}</Eyebrow>
            {forecast === undefined ? (
              <div className="mt-4 flex flex-col gap-3">
                <Skeleton className="h-7 w-40" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-5 w-32" />
              </div>
            ) : forecast && peak ? (
              <div className="mt-4 flex flex-col gap-4">
                <LevelBadge level={forecast.level} size="lg" label={t.levelLabel[forecast.level]} />
                <p className="font-heading text-2xl leading-snug font-bold md:text-3xl">
                  {t.expected(Math.round(peak.expected), fmtDate(peak.week_start, {}, t.locale))}
                </p>
                <p className="text-muted-foreground">
                  {t.usual(Math.round(peak.baseline))} {t.issued(fmtDate(forecast.issued, { year: "numeric" }, t.locale))}
                </p>
                <Link href="/dashboard" className="inline-flex w-fit items-center gap-1.5 font-semibold text-primary hover:underline">
                  {t.seePlan}
                  <ArrowRightIcon aria-hidden className="size-4" />
                </Link>
              </div>
            ) : (
              <p className="mt-4 text-muted-foreground">{t.unavailable}</p>
            )}
          </div>
        </Container>
      </section>

      <section aria-labelledby="for" className="py-12 md:py-16">
        <Container className="flex flex-col gap-6">
          <h2 id="for" className="text-2xl font-semibold md:text-3xl">
            {t.forTitle}
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {[
              { href: "/report", title: t.report, desc: t.reportDesc, icon: MegaphoneIcon },
              { href: "/dashboard", title: t.dashboard, desc: t.dashboardDesc, icon: LayoutDashboardIcon },
            ].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="group flex items-start gap-4 rounded-md border border-b-4 border-b-primary bg-card p-6 transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-secondary text-primary group-hover:bg-background">
                  <l.icon aria-hidden className="size-5" />
                </span>
                <span className="flex flex-1 flex-col gap-1">
                  <span className="font-heading text-xl font-semibold text-primary group-hover:underline">{l.title}</span>
                  <span className="text-muted-foreground">{l.desc}</span>
                </span>
                <ArrowRightIcon aria-hidden className="mt-1 size-5 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section aria-labelledby="how" className="border-y bg-muted py-12 md:py-16">
        <Container className="flex flex-col gap-8">
          <h2 id="how" className="text-2xl font-semibold md:text-3xl">
            {t.howTitle}
          </h2>
          <ol className="grid gap-8 md:grid-cols-3">
            {t.steps.map((step, i) => {
              const Icon = STEP_ICONS[i]
              return (
                <li key={step.title} className="flex flex-col gap-3 border-t-2 border-primary pt-5">
                  <span className="flex items-center gap-3">
                    <span className="font-mono text-sm font-medium text-primary">{String(i + 1).padStart(2, "0")}</span>
                    <Icon aria-hidden className="size-5 text-primary" />
                  </span>
                  <h3 className="text-lg font-semibold">{step.title}</h3>
                  <p className="text-muted-foreground">{step.desc}</p>
                </li>
              )
            })}
          </ol>
        </Container>
      </section>

      <section aria-labelledby="evidence" className="py-12 md:py-16">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div className="flex flex-col gap-4">
            <h2 id="evidence" className="text-2xl font-semibold md:text-3xl">
              {t.evidenceTitle}
            </h2>
            <p className="text-muted-foreground">{t.evidenceDesc}</p>
            <p className="text-muted-foreground">{t.why}</p>
            <Link href="/methods" className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">
              {t.methods}
              <ArrowRightIcon aria-hidden className="size-4" />
            </Link>
          </div>
          <dl className="grid self-start gap-px border-t-2 border-foreground bg-border sm:grid-cols-3">
            {loeo ? (
              [
                {
                  value: t.surgesValue(
                    Math.round(loeo.alerts_with_cases.hit_rate_high * loeo.alerts_with_cases.surges),
                    loeo.alerts_with_cases.surges,
                  ),
                  label: t.surges,
                },
                { value: t.peakValue(loeo.peak_error_abs_mean.toFixed(1)), label: t.peak },
                { value: String(loeo.events), label: t.events },
              ].map((s) => (
                <div key={s.label} className="flex flex-col gap-1 bg-background py-5 sm:px-5 sm:first:pl-0">
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="font-heading text-4xl font-bold tabular-nums">{s.value}</dd>
                  <dd className="text-sm text-muted-foreground">{s.label}</dd>
                </div>
              ))
            ) : (
              <Skeleton className="h-28 sm:col-span-3" />
            )}
          </dl>
        </Container>
      </section>
    </>
  )
}
