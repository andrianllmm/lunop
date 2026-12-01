import { UNFILLED } from "@/components/barangay-map"
import type { BarangayPriority } from "@/lib/priority"

/**
 * Priority by percentile, on the same gold-to-red scale as the risk level tags.
 * Each step is clearly darker than the last, so it still reads without hue.
 */
export const PRIORITY_BINS: [number, string, string][] = [
  [90, "#c41230", "Highest"],
  [75, "#e4692a", "High"],
  [50, "#f2ae45", "Medium"],
  [0, "#fbe19a", "Low"],
]

/** No exposure (no hazard, no reports): unfilled, so only the boundary and basemap show. */
export const NONE = UNFILLED

export function priorityColor(row: BarangayPriority | undefined) {
  if (!row || row.weight === 0) return NONE
  return PRIORITY_BINS.find(([min]) => row.priority >= min)![1]
}

export function PriorityLegend({ countdowns }: { countdowns: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
      {PRIORITY_BINS.map(([min, color, label]) => (
        <span key={min} className="flex items-center gap-1">
          <span className="size-3 rounded-sm" style={{ background: color }} />
          {label}
        </span>
      ))}
      <span className="flex items-center gap-1">
        <span className="size-3 rounded-sm border border-border-strong" />
        Not flood-prone
      </span>
      {countdowns && (
        <span className="flex items-center gap-1">
          <span className="size-3 rounded-sm border-2 border-dashed border-primary" />
          Countdown running
        </span>
      )}
    </div>
  )
}
