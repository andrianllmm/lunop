import type { Metadata } from "next"

import { Page } from "@/components/page-header"
import { PriorityView } from "@/components/priority/priority-view"

export const metadata: Metadata = { title: "Priority areas" }

export default function PriorityPage() {
  return (
    <Page eyebrow="Operations" title="Priority areas" description="Barangays to reach first, and why.">
      <PriorityView />
    </Page>
  )
}
