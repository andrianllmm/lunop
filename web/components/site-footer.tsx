import Link from "next/link"

import { GitHubIcon, REPO_URL } from "@/components/github-link"
import { Logo } from "@/components/logo"
import { Container } from "@/components/masthead"

const COPY = {
  en: {
    blurb:
      "Leptospirosis Upsurge Nowcasting & Outbreak Prevention. Decision support for the Iloilo City Health Office after floods.",
    github: "Open source on GitHub",
    newTab: " (opens in a new tab)",
    sourcesHeading: "Data sources",
    sources: [
      { label: "DOH PIDSR", note: "Weekly leptospirosis cases" },
      { label: "Open-Meteo", note: "Daily rainfall" },
      { label: "Project NOAH", note: "Flood hazard maps" },
      { label: "WorldPop", note: "Population by barangay" },
      { label: "OpenStreetMap", note: "Roads, waterways, facilities" },
    ],
    pagesHeading: "Pages",
    links: [
      { href: "/report", label: "Report flooding" },
      { href: "/dashboard", label: "Health officer dashboard" },
      { href: "/methods", label: "How the forecast works" },
    ],
    disclaimer: "Forecasts are planning estimates, not confirmed cases. Follow DOH guidance for treatment.",
    pilot: "Iloilo City pilot",
  },
  fil: {
    blurb:
      "Leptospirosis Upsurge Nowcasting & Outbreak Prevention. Gabay sa pagpapasya para sa Iloilo City Health Office pagkatapos ng baha.",
    github: "Open source sa GitHub",
    newTab: " (magbubukas sa bagong tab)",
    sourcesHeading: "Mga pinagmulan ng datos",
    sources: [
      { label: "DOH PIDSR", note: "Lingguhang kaso ng leptospirosis" },
      { label: "Open-Meteo", note: "Araw-araw na dami ng ulan" },
      { label: "Project NOAH", note: "Mapa ng panganib sa baha" },
      { label: "WorldPop", note: "Populasyon bawat barangay" },
      { label: "OpenStreetMap", note: "Mga kalsada, daluyan ng tubig, at pasilidad" },
    ],
    pagesHeading: "Mga pahina",
    links: [
      { href: "/report", label: "Mag-ulat ng baha" },
      { href: "/dashboard", label: "Dashboard ng health officer" },
      { href: "/methods", label: "Paano gumagana ang pagtataya" },
    ],
    disclaimer: "Ang mga pagtataya ay gabay sa pagpaplano at hindi kumpirmadong kaso. Sundin ang gabay ng DOH para sa gamutan.",
    pilot: "Pilot sa Iloilo City",
  },
} as const

export function SiteFooter({ lang = "en" }: { lang?: "en" | "fil" }) {
  const t = COPY[lang]

  return (
    <footer className="mt-auto border-t-2 border-strip bg-muted text-sm">
      <Container className="grid gap-8 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <Logo className="size-8" />
            <span className="font-heading text-lg font-bold tracking-[0.12em]">LUNOP</span>
          </div>
          <p className="max-w-sm text-muted-foreground">{t.blurb}</p>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-fit items-center gap-2 rounded-md border border-border-strong bg-background px-3 py-2 font-medium transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring dark:border-input"
          >
            <GitHubIcon className="size-4" />
            {t.github}
            <span className="sr-only">{t.newTab}</span>
          </a>
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="font-mono text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
            {t.sourcesHeading}
          </h2>
          <ul className="flex flex-col gap-1.5">
            {t.sources.map((s) => (
              <li key={s.label}>
                <span className="font-medium">{s.label}</span>
                <span className="text-muted-foreground"> · {s.note}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="font-mono text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
            {t.pagesHeading}
          </h2>
          <ul className="flex flex-col gap-1.5">
            {t.links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-primary underline-offset-4 hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
      <div className="border-t border-border">
        <Container className="flex flex-wrap justify-between gap-2 py-4 text-xs text-muted-foreground">
          <p>{t.disclaimer}</p>
          <p>{t.pilot}</p>
        </Container>
      </div>
    </footer>
  )
}
