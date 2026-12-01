import type { Metadata } from "next"

import { StandaloneShell, StatusPage } from "@/components/status-page"

export const metadata: Metadata = { title: "Page not found" }

export default function NotFound() {
  return (
    <StandaloneShell>
      <StatusPage
        code="Error 404"
        title="Page not found"
        description="The address may be mistyped, or the page has moved. Try one of these instead."
      />
    </StandaloneShell>
  )
}
