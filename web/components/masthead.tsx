import Link from "next/link"

import { Logo } from "@/components/logo"
import { cn } from "@/lib/utils"

/** Page-width wrapper shared by the masthead, page bands and footer. */
export function Container({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-page px-4 md:px-8", className)} {...props} />
}

/**
 * Site header: a notice strip that says what this is, then the logo row.
 * Pages pass their own nav (officer pages) and actions (language, theme).
 */
export function Masthead({
  strip,
  tagline = "Leptospirosis early warning for Iloilo City",
  shortTagline = "Leptospirosis early warning",
  actions,
  nav,
}: {
  strip: React.ReactNode
  tagline?: React.ReactNode
  shortTagline?: React.ReactNode
  actions?: React.ReactNode
  nav?: React.ReactNode
}) {
  return (
    <header className="border-b-2 border-strip bg-background">
      <div className="bg-strip text-strip-foreground">
        <Container className="flex items-start gap-3 py-2 text-xs leading-snug md:items-center md:text-[13px]">
          <span className="shrink-0 border border-white/70 px-1.5 py-px font-mono text-[10px] tracking-[0.14em] uppercase">
            Pilot
          </span>
          <p>{strip}</p>
        </Container>
      </div>
      <Container className="flex items-center gap-4 py-4 md:py-5">
        <Link href="/" className="flex items-center gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
          <Logo className="size-10 md:size-11" />
          <span className="flex flex-col leading-none">
            <span className="font-heading text-xl font-bold tracking-[0.12em] md:text-2xl">LUNOP</span>
            <span className="mt-1 hidden text-xs text-muted-foreground min-[440px]:block md:hidden">{shortTagline}</span>
          </span>
        </Link>
        <p className="hidden max-w-64 border-l border-border pl-4 font-mono text-[10px] leading-snug tracking-[0.14em] text-muted-foreground uppercase md:block">
          {tagline}
        </p>
        {actions && <div className="ml-auto flex items-center gap-2">{actions}</div>}
      </Container>
      {nav}
    </header>
  )
}
