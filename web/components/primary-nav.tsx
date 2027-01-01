"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Fragment } from "react"

import { Container } from "@/components/masthead"
import { isActive, navGroups } from "@/lib/nav"
import { cn } from "@/lib/utils"

/** Officer pages in one row; scrolls sideways on a phone rather than hiding behind a menu. */
export function PrimaryNav() {
  const pathname = usePathname()

  return (
    <nav aria-label="Main" className="border-t border-border">
      <Container className="scroll-fade-e flex overflow-x-auto [scrollbar-width:none] md:scroll-fade-none">
        {navGroups.map((group, i) => (
          <Fragment key={group.label}>
            {i > 0 && <span aria-hidden className="mx-2 my-3 w-px shrink-0 bg-border" />}
            <ul className="flex" aria-label={group.label}>
              {group.items.map((item) => {
                const active = isActive(pathname, item.href)
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative flex h-12 items-center gap-2 px-3 font-heading text-[15px] font-semibold whitespace-nowrap text-foreground/80 transition-colors hover:bg-secondary hover:text-secondary-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring md:px-4",
                        active &&
                          "bg-secondary text-secondary-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-primary",
                      )}
                    >
                      <item.icon className="size-4 opacity-70" aria-hidden />
                      {item.title}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </Fragment>
        ))}
      </Container>
    </nav>
  )
}
