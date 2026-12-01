import { Home } from "@/app/(public)/home"
import { Container } from "@/components/masthead"

export default function HomePage() {
  return (
    <Container className="flex max-w-2xl flex-col gap-6 py-8 md:py-12">
      <Home />
    </Container>
  )
}
