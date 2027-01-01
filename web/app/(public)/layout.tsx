import {
  LangProvider,
  LangToggle,
  PublicFooter,
  PublicShortTagline,
  PublicStrip,
  PublicTagline,
} from "@/app/(public)/lang"
import { GitHubButton } from "@/components/github-link"
import { Masthead } from "@/components/masthead"
import { ModeToggle } from "@/components/mode-toggle"

/** Pages for residents: no officer nav, no officer data. */
export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <LangProvider>
      <div className="flex min-h-svh flex-col">
        <Masthead
          strip={<PublicStrip />}
          tagline={<PublicTagline />}
          shortTagline={<PublicShortTagline />}
          actions={
            <>
              <LangToggle />
              <GitHubButton />
              <ModeToggle />
            </>
          }
        />
        <main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">{children}</main>
        <PublicFooter />
      </div>
    </LangProvider>
  )
}
