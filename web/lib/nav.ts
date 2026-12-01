import {
  DropletsIcon,
  FlaskConicalIcon,
  HistoryIcon,
  LayoutDashboardIcon,
  MapPinnedIcon,
  type LucideIcon,
} from "lucide-react"

export type NavItem = {
  title: string
  href: string
  icon: LucideIcon
}

/** Officer pages: what to do now, then the evidence behind it. */
export const navGroups: { label: string; items: NavItem[] }[] = [
  {
    label: "Operations",
    items: [
      { title: "Overview", href: "/dashboard", icon: LayoutDashboardIcon },
      { title: "Priority areas", href: "/priority", icon: MapPinnedIcon },
      { title: "Flood reports", href: "/reports", icon: DropletsIcon },
    ],
  },
  {
    label: "Evidence",
    items: [
      { title: "Replay", href: "/replay", icon: HistoryIcon },
      { title: "Methods", href: "/methods", icon: FlaskConicalIcon },
    ],
  },
]

export function isActive(pathname: string, href: string) {
  return pathname.startsWith(href)
}
