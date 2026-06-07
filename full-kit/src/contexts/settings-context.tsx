"use client"

import { createContext, useCallback, useEffect, useState } from "react"
import { useCookie } from "react-use"

import type { LocaleType, SettingsType } from "@/types"
import type { ReactNode } from "react"

export const defaultSettings: SettingsType = {
  theme: "zinc",
  mode: "system",
  radius: 0.5,
  layout: "vertical",
  locale: "en",
}

function readSettingsFromCookie(): Partial<SettingsType> | null {
  if (typeof document === "undefined") return null
  try {
    const match = document.cookie
      .split("; ")
      .find((row) => row.startsWith("settings="))
    if (!match) return null
    return JSON.parse(decodeURIComponent(match.split("=")[1]))
  } catch {
    return null
  }
}

export const SettingsContext = createContext<
  | {
      settings: SettingsType
      updateSettings: (newSettings: SettingsType) => void
      resetSettings: () => void
    }
  | undefined
>(undefined)

export function SettingsProvider({
  locale,
  children,
}: {
  locale: LocaleType
  children: ReactNode
}) {
  const [storedSettings, setStoredSettings, deleteStoredSettings] =
    useCookie("settings")
  const [settings, setSettings] = useState<SettingsType>(() => {
    const fromCookie = readSettingsFromCookie()
    return { ...defaultSettings, ...fromCookie, locale }
  })

  useEffect(() => {
    if (storedSettings) {
      try {
        const parsed = JSON.parse(storedSettings)
        setSettings((prev) => ({ ...prev, ...parsed, locale }))
      } catch {
        setSettings((prev) => ({ ...prev, ...defaultSettings, locale }))
      }
    } else {
      setSettings((prev) => ({ ...prev, ...defaultSettings, locale }))
    }
  }, [storedSettings, locale])

  const updateSettings = useCallback(
    (newSettings: SettingsType) => {
      setStoredSettings(JSON.stringify(newSettings))
      setSettings(newSettings)
    },
    [setStoredSettings]
  )

  const resetSettings = useCallback(() => {
    deleteStoredSettings()
    setSettings({ ...defaultSettings, locale })
  }, [deleteStoredSettings, locale])

  return (
    <SettingsContext.Provider
      value={{ settings, updateSettings, resetSettings }}
    >
      {children}
    </SettingsContext.Provider>
  )
}
