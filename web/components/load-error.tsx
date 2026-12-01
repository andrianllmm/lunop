"use client"

import { CloudOffIcon, RotateCwIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

/**
 * Data that failed to load, said plainly: what's missing, what to do, and the technical
 * detail last and small, for anyone reporting the problem.
 */
export function LoadError({
  what,
  detail,
  retrying,
}: {
  /** What couldn't load, e.g. "the forecast". */
  what: string
  /** The raw error, e.g. "HTTP 500". */
  detail?: string | null
  /** Set when the page retries on its own, so no reload button is needed. */
  retrying?: string
}) {
  return (
    <Alert>
      <CloudOffIcon />
      <AlertTitle>Couldn&apos;t load {what} right now</AlertTitle>
      <AlertDescription className="flex flex-col items-start gap-3">
        <p>{retrying ?? "Check your connection, then reload the page."}</p>
        {!retrying && (
          <Button variant="outline" onClick={() => window.location.reload()}>
            <RotateCwIcon />
            Reload
          </Button>
        )}
        {detail && <p className="font-mono text-xs">Details: {detail}</p>}
      </AlertDescription>
    </Alert>
  )
}
