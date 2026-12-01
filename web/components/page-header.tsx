import { Container } from "@/components/masthead"
import { OfflineBanner } from "@/components/offline-banner"

/** Small uppercase label above a heading. */
export function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`font-mono text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase ${className}`}>
      {children}
    </span>
  )
}

/** One officer page: a tinted title band, then the content. */
export function Page({
  eyebrow,
  title,
  description,
  actions,
  children,
}: {
  eyebrow: string
  title: string
  description?: string
  actions?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <>
      <div className="border-b bg-muted">
        <Container className="flex flex-col gap-4 py-8 sm:flex-row sm:items-end sm:justify-between md:py-10">
          <div className="flex flex-col gap-2">
            <Eyebrow>{eyebrow}</Eyebrow>
            <h1 className="text-3xl font-bold md:text-4xl">{title}</h1>
            {description && <p className="max-w-2xl text-base text-muted-foreground">{description}</p>}
          </div>
          {actions}
        </Container>
      </div>
      <Container className="flex flex-col gap-8 py-8 md:py-10">
        <OfflineBanner />
        {children}
      </Container>
    </>
  )
}

/** Section heading with an optional timestamp or count on the right. */
export function SectionHeader({
  title,
  meta,
  id,
}: {
  title: string
  meta?: React.ReactNode
  id?: string
}) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
      <h2 id={id} className="text-xl font-semibold md:text-2xl">
        {title}
      </h2>
      {meta && <span className="text-sm text-muted-foreground sm:ml-auto">{meta}</span>}
    </div>
  )
}
