import type { Metadata } from "next"

import { Page } from "@/components/page-header"
import { ReplayView } from "@/components/replay/replay-view"

export const metadata: Metadata = { title: "Replay" }

export default function ReplayPage() {
  return (
    <Page eyebrow="Evidence" title="Replay" description="Step through past flood events day by day.">
      <ReplayView />
    </Page>
  )
}
