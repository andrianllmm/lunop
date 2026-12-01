"use client"

import { RotateCwIcon } from "lucide-react"
import { useEffect } from "react"

import { StatusPage } from "@/components/status-page"
import { Button } from "@/components/ui/button"

/** Body of a route's error boundary: what happened, a retry, and where else to go. */
export function ErrorView({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  // Server errors carry a digest that matches the server logs; worth quoting in a report.
  const digest = error instanceof Error && "digest" in error ? String(error.digest) : null

  return (
    <StatusPage
      code="Something went wrong"
      title="This page couldn't load"
      description={
        <>
          <p>Something failed while loading it. Flood reports waiting to send stay saved on this device. Try again, or go to another page.</p>
          {digest && <p className="mt-2 font-mono text-sm">Reference: {digest}</p>}
        </>
      }
      actions={
        <Button size="lg" onClick={() => retry()}>
          <RotateCwIcon />
          Try again
        </Button>
      }
    />
  )
}
