"use client"

import "./globals.css"

import { Logo } from "@/components/logo"

/**
 * Last resort when the root layout itself fails: no masthead, fonts or theme are available,
 * so this draws its own minimal page. Links are plain anchors since the router may be broken.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body className="flex min-h-svh flex-col bg-background font-sans text-foreground antialiased">
        <title>Something went wrong · LUNOP</title>
        <div className="h-2 bg-strip" />
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-4 py-16">
          <div className="flex items-center gap-3">
            <Logo className="size-10" />
            <span className="text-xl font-bold tracking-[0.12em]">LUNOP</span>
          </div>
          <h1 className="text-4xl leading-tight font-bold">LUNOP couldn&apos;t load</h1>
          <p className="text-lg text-muted-foreground">
            Flood reports waiting to send stay saved on this device. Try again, or reload the page.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => retry()}
              className="inline-flex h-11 items-center rounded-md bg-primary px-5 font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Try again
            </button>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- the router may be what failed */}
            <a
              href="/"
              className="inline-flex h-11 items-center rounded-md border border-input px-5 font-semibold hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Go to home page
            </a>
          </div>
        </main>
      </body>
    </html>
  )
}
