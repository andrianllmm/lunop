import { cn } from "@/lib/utils"

// Keep in sync with app/icon.svg
/** A water drop cut by a flood waterline. */
export function Logo({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("rounded-[3px] dark:ring-1 dark:ring-white/15", className)} {...props}>
      <rect width="32" height="32" rx="3" fill="#08286e" />
      <path d="M16 5c-4.4 5.3-7.5 9.1-7.5 12.9a7.5 7.5 0 0 0 15 0C23.5 14.1 20.4 10.3 16 5z" fill="#fff" />
      <path
        d="M7 19.2c1.5 0 2.3-1.3 3.8-1.3s2.3 1.3 3.8 1.3 2.3-1.3 3.8-1.3 2.3 1.3 3.8 1.3 2.3-1.3 3.8-1.3"
        fill="none"
        stroke="#08286e"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}
