"use client"

import type { ReactNode } from "react"

import { useIsDarkMode } from "@/hooks/use-mode"
import { useSettings } from "@/hooks/use-settings"
import { createThemeProvider } from "@shared/theme"

function useSettingsForTheme() {
  const { settings } = useSettings()
  return settings
}

const SharedThemeProvider = createThemeProvider(useSettingsForTheme, useIsDarkMode)

export function ThemeProvider({ children }: { children: ReactNode }) {
  return <SharedThemeProvider>{children}</SharedThemeProvider>
}
