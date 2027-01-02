import { ArrowRightIcon } from "lucide-react"
import Link from "next/link"

import { GitHubButton } from "@/components/github-link"
import { Container, Masthead } from "@/components/masthead"
import { ModeToggle } from "@/components/mode-toggle"
import { Eyebrow } from "@/components/page-header"
import { SiteFooter } from "@/components/site-footer"

const PLACES = [
  { href: "/", label: "Home", desc: "Start here" },
  { href: "/dashboard", label: "Overview", desc: "Expected cases and what to do now" },
  { href: "/report", label: "Report flooding", desc: "Send a flood report" },
]

/**
 * A page that explains why the user isn't where they meant to be (not found, error,
 * offline) and offers clear ways forward.
 */
export function StatusPage({
  code,
  title,
  description,
  actions,
  places = true,
}: {
  /** Short label above the title, e.g. "Error 404". */
  code: string
  title: string
  description: React.ReactNode
  /** Main ways forward, e.g. a retry button. */
  actions?: React.ReactNode
  /** Show links to the main pages. */
  places?: boolean
}) {
  return (
    <Container className="flex max-w-3xl flex-col gap-10 py-16 md:py-24">
      <div className="flex flex-col gap-4">
        <Eyebrow>{code}</Eyebrow>
        <h1 className="text-4xl leading-tight font-bold md:text-5xl">{title}</h1>
        <div className="max-w-xl text-lg text-muted-foreground">{description}</div>
        {actions && <div className="mt-2 flex flex-wrap gap-3">{actions}</div>}
      </div>
      {places && (
        <nav aria-label="Main pages" className="border-t-2 border-foreground">
          <ul className="divide-y border-b">
            {PLACES.map((p) => (
              <li key={p.href}>
                <Link
                  href={p.href}
                  className="group -mx-2 flex items-center justify-between gap-4 rounded-sm px-2 py-4 transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <span className="flex flex-col">
                    <span className="font-heading text-lg font-semibold text-primary group-hover:underline">{p.label}</span>
                    <span className="text-sm text-muted-foreground">{p.desc}</span>
                  </span>
                  <ArrowRightIcon aria-hidden className="mr-2 size-5 shrink-0 text-primary" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </Container>
  )
}

/** Masthead and footer for status pages that render outside the route-group layouts. */
export function StandaloneShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <Masthead
        strip="Decision support for the Iloilo City Health Office. Forecasts are planning estimates, not confirmed cases."
        actions={
          <>
            <GitHubButton />
            <ModeToggle />
          </>
        }
      />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">{children}</main>
      <SiteFooter />
    </div>
  )
}
