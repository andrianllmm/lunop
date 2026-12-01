// Keep in sync with app/icon.svg
/** A water drop with a rising case line: floods now, cases later. */
export function Logo(props: React.ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden {...props}>
      <rect width="32" height="32" rx="3" fill="#08286e" />
      <path d="M16 5.5c-4.3 5.2-7.3 8.9-7.3 12.5a7.3 7.3 0 0 0 14.6 0c0-3.6-3-7.3-7.3-12.5z" fill="#fff" />
      <path
        d="M11.6 19.6l2.6-2.4 2.2 1.8 4-3.8"
        fill="none"
        stroke="#c41230"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
