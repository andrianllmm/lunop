import type { Metadata } from "next"

import { ReportForm } from "@/app/(public)/report/report-form"
import { Container } from "@/components/masthead"
import { OfflineBanner } from "@/components/offline-banner"

export const metadata: Metadata = { title: "Report flooding" }

export default function ReportPage() {
  return (
    <Container className="flex max-w-2xl flex-col gap-6 py-8 md:py-12">
      <OfflineBanner />
      <ReportForm />
    </Container>
  )
}
