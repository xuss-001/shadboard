"use client"

import { useLayoutEffect } from "react"

import type { ReactNode } from "react"

import { useIsDarkMode } from "@/hooks/use-mode"

const defaultModes = ["light", "dark"]

export function ModeProvider({ children }: { children: ReactNode }) {
  const isDarkMode = useIsDarkMode()
  const mode = isDarkMode ? "dark" : "light"

  useLayoutEffect(() => {
    const rootElement = document.documentElement

    rootElement.classList.remove(...defaultModes)
    rootElement.classList.add(mode)
  }, [mode])

  return <>{children}</>
}
