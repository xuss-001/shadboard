"use client"

import { useSettings } from "@/hooks/use-settings"
import { createSystemDarkModeHook } from "@shared/theme"

function useSettingsModeOnly() {
  const { settings } = useSettings()
  return settings
}

export const useIsDarkMode = createSystemDarkModeHook(useSettingsModeOnly)
