import { OverviewView } from "@/components/overview/overview-view"
import { Page } from "@/components/page-header"

export default function OverviewPage() {
  return (
    <Page eyebrow="Operations" title="Overview" description="Expected leptospirosis cases and what to do now.">
      <OverviewView />
    </Page>
  )
}
