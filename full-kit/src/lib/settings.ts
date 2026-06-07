import type { ModeType, RadiusType, SettingsType, ThemeType } from "@/types"

import { defaultSettings } from "@/contexts/settings-context"
import {
  parseSettingsCookie as sharedParseSettingsCookie,
  getBodyThemeClasses,
  getHtmlModeClass,
  themeInitInlineScript,
  sharedDefaultSettings,
} from "@shared/theme"

export type ParsedSettings = {
  theme: ThemeType
  radius: RadiusType
  mode: ModeType
  locale: SettingsType["locale"]
  layout: SettingsType["layout"]
}

export function parseSettingsCookie(
  raw: string | undefined | null
): ParsedSettings {
  return sharedParseSettingsCookie(raw, defaultSettings) as ParsedSettings
}

export {
  getBodyThemeClasses,
  getHtmlModeClass,
  themeInitInlineScript,
  sharedDefaultSettings,
}
