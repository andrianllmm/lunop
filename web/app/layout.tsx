import { SerwistProvider } from "@serwist/turbopack/react"
import type { Metadata, Viewport } from "next"
import { Figtree, Inter, JetBrains_Mono } from "next/font/google"

import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"

import "./globals.css"

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
})

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
})

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: {
    default: "LUNOP",
    template: "%s · LUNOP",
  },
  description:
    "Leptospirosis early warning for Iloilo City: forecasts post-flood case surges, ranks barangays by exposure, and turns both into a timed response plan for the City Health Office.",
  metadataBase: new URL("https://lunop.vercel.app"),
  applicationName: "LUNOP",
  openGraph: { siteName: "LUNOP", type: "website", locale: "en_PH" },
  twitter: { card: "summary_large_image" },
  appleWebApp: { capable: true, title: "LUNOP", statusBarStyle: "default" },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#08286e" },
    { media: "(prefers-color-scheme: dark)", color: "#061a45" },
  ],
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${figtree.variable} ${jetbrainsMono.variable} antialiased`}
      suppressHydrationWarning
    >
      <body>
        {/* First stop for keyboard users: jump past the masthead and nav. */}
        <a
          href="#main"
          className="sr-only z-50 bg-strip font-semibold text-strip-foreground focus:not-sr-only focus:fixed focus:px-4 focus:py-3 focus:shadow-lg focus:top-2 focus:left-2 focus:outline-2 focus:outline-offset-2 focus:outline-ring"
        >
          Skip to main content
        </a>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {/* No reload on reconnect: it would wipe a half-filled report form. */}
          <SerwistProvider swUrl="/serwist/sw.js" disable={process.env.NODE_ENV === "development"} reloadOnOnline={false}>
            <TooltipProvider>{children}</TooltipProvider>
          </SerwistProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
