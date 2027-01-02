"use client"

import * as React from "react"

import { OfflineBanner } from "@/components/offline-banner"
import { SiteFooter } from "@/components/site-footer"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export type Lang = "en" | "fil"

const STORAGE_KEY = "lunop:lang"
const LangContext = React.createContext<{ lang: Lang; setLang: (lang: Lang) => void } | null>(null)
const listeners = new Set<() => void>()
/** Set only when localStorage rejects the write. Otherwise storage is the source, so other tabs' changes are seen. */
let memoryLang: Lang | null = null

function readLang(): Lang {
  if (memoryLang) return memoryLang
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === "en" || saved === "fil") return saved
  } catch {
    // Ignore storage failures in private browsing.
  }
  return "en"
}

function subscribeLang(fn: () => void) {
  listeners.add(fn)
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      memoryLang = null
      fn()
    }
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(fn)
    window.removeEventListener("storage", onStorage)
  }
}

/** Page language for the public pages, picked in the header. */
export function LangProvider({ children }: { children: React.ReactNode }) {
  const lang = React.useSyncExternalStore<Lang>(subscribeLang, readLang, () => "en")

  React.useEffect(() => {
    document.documentElement.lang = lang
    return () => {
      document.documentElement.lang = "en"
    }
  }, [lang])

  const setLang = React.useCallback((next: Lang) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
      memoryLang = null
    } catch {
      memoryLang = next
    }
    for (const fn of listeners) fn()
  }, [])

  return <LangContext value={{ lang, setLang }}>{children}</LangContext>
}

export function useLang() {
  const ctx = React.useContext(LangContext)
  if (!ctx) throw new Error("useLang must be used within LangProvider")
  return ctx
}

export function LangToggle() {
  const { lang, setLang } = useLang()
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      size="sm"
      value={lang}
      onValueChange={(v) => v && setLang(v as Lang)}
      aria-label={lang === "fil" ? "Wika" : "Language"}
    >
      <ToggleGroupItem value="en">EN</ToggleGroupItem>
      <ToggleGroupItem value="fil">FIL</ToggleGroupItem>
    </ToggleGroup>
  )
}

/** The masthead notice, in the picked language. */
export function PublicStrip() {
  const { lang } = useLang()
  return lang === "fil"
    ? "Pilot na sistema ng maagang babala laban sa leptospirosis pagkatapos ng baha sa Iloilo City."
    : "A pilot early warning system for leptospirosis after floods in Iloilo City."
}

export function PublicTagline() {
  const { lang } = useLang()
  return lang === "fil"
    ? "Maagang babala laban sa leptospirosis sa Iloilo City"
    : "Leptospirosis early warning for Iloilo City"
}

export function PublicShortTagline() {
  const { lang } = useLang()
  return lang === "fil" ? "Maagang babala sa leptospirosis" : "Leptospirosis early warning"
}

export function PublicFooter() {
  const { lang } = useLang()
  return <SiteFooter lang={lang} />
}

export function PublicOfflineBanner() {
  const { lang } = useLang()
  return <OfflineBanner lang={lang} />
}
