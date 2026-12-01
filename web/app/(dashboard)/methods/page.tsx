import type { Metadata } from "next"

import { MethodsView } from "@/components/methods/methods-view"
import { Page } from "@/components/page-header"

export const metadata: Metadata = { title: "Methods" }

export default function MethodsPage() {
  return (
    <Page eyebrow="Evidence" title="Methods" description="How the forecast works and where it falls short.">
      <MethodsView />
    </Page>
  )
}
