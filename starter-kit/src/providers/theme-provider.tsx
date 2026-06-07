"use client"

import { useLayoutEffect, useRef } from "react"

import type { ReactNode } from "react"

import { useIsDarkMode } from "@/hooks/use-mode"
import { useSettings } from "@/hooks/use-settings"

const MODE_CLASSES = ["light", "dark"] as const

function applyClasses(
  theme: string,
  radius: number,
  isDarkMode: boolean
): void {
  if (typeof document === "undefined") return

  const mode = isDarkMode ? "dark" : "light"
  const html = document.documentElement
  html.classList.remove(...MODE_CLASSES)
  html.classList.add(mode)

  const body = document.body
  const currentClasses = Array.from(body.classList)
  const keptClasses = currentClasses.filter(
    (cls) => !cls.startsWith("theme-") && !cls.startsWith("radius-")
  )
  keptClasses.push(`theme-${theme}`, `radius-${radius}`)
  body.className = keptClasses.join(" ")
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { settings } = useSettings()
  const isDarkMode = useIsDarkMode()

  const observerRef = useRef<MutationObserver | null>(null)

  useLayoutEffect(() => {
    applyClasses(settings.theme, settings.radius ?? 0.5, isDarkMode)
  }, [settings.theme, settings.radius, isDarkMode])

  useLayoutEffect(() => {
    if (typeof document === "undefined") return

    const body = document.body
    const html = document.documentElement

    const enforceClasses = () => {
      applyClasses(settings.theme, settings.radius ?? 0.5, isDarkMode)
    }

    const bodyObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type !== "attributes") continue
        const target = mutation.target as HTMLElement
        const classStr = target.getAttribute("class") ?? ""
        if (target === body) {
          const hasTheme = classStr.includes(`theme-${settings.theme}`)
          const hasRadius = classStr.includes(`radius-${settings.radius ?? 0.5}`)
          if (!hasTheme || !hasRadius) {
            enforceClasses()
            break
          }
        } else if (target === html) {
          const expectedMode = isDarkMode ? "dark" : "light"
          if (!classStr.includes(expectedMode)) {
            enforceClasses()
            break
          }
        }
      }
    })

    bodyObserver.observe(body, { attributes: true, attributeFilter: ["class"] })
    bodyObserver.observe(html, { attributes: true, attributeFilter: ["class"] })
    observerRef.current = bodyObserver

    const handlePageShow = (e: PageTransitionEvent) => {
      enforceClasses()
    }
    window.addEventListener("pageshow", handlePageShow)

    return () => {
      bodyObserver.disconnect()
      observerRef.current = null
      window.removeEventListener("pageshow", handlePageShow)
    }
  }, [settings.theme, settings.radius, isDarkMode])

  return <>{children}</>
}
