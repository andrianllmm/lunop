import Link from "next/link"

import { GitHubIcon, REPO_URL } from "@/components/github-link"
import { Logo } from "@/components/logo"
import { Container } from "@/components/masthead"

const SOURCES = [
  { label: "DOH PIDSR", note: "Weekly leptospirosis cases" },
  { label: "Open-Meteo", note: "Daily rainfall" },
  { label: "Project NOAH", note: "Flood hazard maps" },
  { label: "WorldPop", note: "Population by barangay" },
  { label: "OpenStreetMap", note: "Roads, waterways, facilities" },
]

const LINKS = [
  { href: "/report", label: "Report flooding" },
  { href: "/dashboard", label: "Health officer dashboard" },
  { href: "/methods", label: "How the forecast works" },
]

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t-2 border-strip bg-muted text-sm">
      <Container className="grid gap-8 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <Logo className="size-8" />
            <span className="font-heading text-lg font-bold tracking-[0.12em]">LUNOP</span>
          </div>
          <p className="max-w-sm text-muted-foreground">
            Leptospirosis Upsurge Nowcasting &amp; Outbreak Prevention. Decision support for the Iloilo City Health
            Office after floods.
          </p>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-fit items-center gap-2 rounded-md border bg-background px-3 py-2 font-medium hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
          >
            <GitHubIcon className="size-4" />
            Open source on GitHub
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="font-mono text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">Data sources</h2>
          <ul className="flex flex-col gap-1.5">
            {SOURCES.map((s) => (
              <li key={s.label}>
                <span className="font-medium">{s.label}</span>
                <span className="text-muted-foreground"> · {s.note}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="font-mono text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">Pages</h2>
          <ul className="flex flex-col gap-1.5">
            {LINKS.map((l) => (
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
          <p>Forecasts are planning estimates, not confirmed cases. Follow DOH guidance for treatment.</p>
          <p>Iloilo City pilot</p>
        </Container>
      </div>
    </footer>
  )
}
