import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { ImageResponse } from "next/og"

export const alt = "LUNOP: leptospirosis early warning for Iloilo City"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

/** Figtree Bold (SIL Open Font License), the site's heading face. */
const figtree = readFile(join(process.cwd(), "assets/Figtree-Bold.ttf"))

/** The card shown when a LUNOP link is shared: navy, the mark, and what it does. */
export default async function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#08286e",
        color: "#ffffff",
        padding: "64px 72px",
        fontFamily: "Figtree",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <svg width="88" height="88" viewBox="0 0 32 32">
          <rect width="32" height="32" rx="3" fill="#ffffff" />
          <path d="M16 5c-4.4 5.3-7.5 9.1-7.5 12.9a7.5 7.5 0 0 0 15 0C23.5 14.1 20.4 10.3 16 5z" fill="#08286e" />
          <path
            d="M7 19.2c1.5 0 2.3-1.3 3.8-1.3s2.3 1.3 3.8 1.3 2.3-1.3 3.8-1.3 2.3 1.3 3.8 1.3 2.3-1.3 3.8-1.3"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 56, fontWeight: 700, letterSpacing: 10 }}>LUNOP</span>
          <span style={{ fontSize: 24, color: "rgba(255,255,255,0.75)", letterSpacing: 3 }}>
            LEPTOSPIROSIS EARLY WARNING · ILOILO CITY
          </span>
        </div>
      </div>
      <div style={{ display: "flex", fontSize: 64, fontWeight: 700, lineHeight: 1.1, maxWidth: 1000 }}>
        Know when cases will rise after a flood, and where to act first.
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          borderTop: "2px solid rgba(255,255,255,0.35)",
          paddingTop: 24,
          fontSize: 26,
          color: "rgba(255,255,255,0.8)",
        }}
      >
        <span>Surge forecast · Priority barangays · Timed response plan</span>
        <span>Pilot</span>
      </div>
    </div>,
    { ...size, fonts: [{ name: "Figtree", data: await figtree, weight: 700, style: "normal" }] },
  )
}
