import { LangProvider, LangToggle, PublicStrip } from "@/app/(public)/lang"
import { GitHubButton } from "@/components/github-link"
import { Masthead } from "@/components/masthead"
import { ModeToggle } from "@/components/mode-toggle"
import { SiteFooter } from "@/components/site-footer"

/** Pages for residents: no officer nav, no officer data. */
export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <LangProvider>
      <div className="flex min-h-svh flex-col">
        <Masthead
          strip={<PublicStrip />}
          actions={
            <>
              <LangToggle />
              <GitHubButton />
              <ModeToggle />
            </>
          }
        />
        <main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">{children}</main>
        <SiteFooter />
      </div>
    </LangProvider>
  )
}
