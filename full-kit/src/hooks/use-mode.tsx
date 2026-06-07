"use client"

import { useEffect, useState } from "react"

import { useSettings } from "@/hooks/use-settings"

function getSystemDarkPreference(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false
  return window.matchMedia("(prefers-color-scheme: dark)").matches
}

export function useIsDarkMode() {
  const { settings } = useSettings()
  const [isSystemDark, setIsSystemDark] = useState<boolean>(() =>
    getSystemDarkPreference()
  )

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")
    const handler = (e: MediaQueryListEvent) => setIsSystemDark(e.matches)
    setIsSystemDark(mediaQuery.matches)
    mediaQuery.addEventListener?.("change", handler)
    return () => mediaQuery.removeEventListener?.("change", handler)
  }, [])

  const resolvedMode =
    settings.mode === "system" ? (isSystemDark ? "dark" : "light") : settings.mode

  return resolvedMode === "dark"
}
