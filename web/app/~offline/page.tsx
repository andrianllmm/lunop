import type { Metadata } from "next"

import { StandaloneShell, StatusPage } from "@/components/status-page"

export const metadata: Metadata = { title: "Offline" }

/** Shown for a page that wasn't saved on this device. */
export default function OfflinePage() {
  return (
    <StandaloneShell>
      <StatusPage
        code="Offline"
        title="You are offline"
        description="This page isn't saved on this device. Open it again when you have signal. Pages you visited before, and the flood report form, still work."
      />
    </StandaloneShell>
  )
}
