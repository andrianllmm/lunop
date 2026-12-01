import { GitHubButton } from "@/components/github-link"
import { Masthead } from "@/components/masthead"
import { ModeToggle } from "@/components/mode-toggle"
import { PrimaryNav } from "@/components/primary-nav"
import { SiteFooter } from "@/components/site-footer"

export default function DashboardLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-svh flex-col">
      <Masthead
        strip="Decision support for the Iloilo City Health Office. Forecasts are planning estimates, not confirmed cases."
        actions={
          <>
            <GitHubButton />
            <ModeToggle />
          </>
        }
        nav={<PrimaryNav />}
      />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">{children}</main>
      <SiteFooter />
    </div>
  )
}
