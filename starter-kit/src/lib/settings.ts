import type { ModeType, RadiusType, SettingsType, ThemeType } from "@/types"

import { defaultSettings } from "@/contexts/settings-context"

export type ParsedSettings = {
  theme: ThemeType
  radius: RadiusType
  mode: ModeType
  locale: SettingsType["locale"]
  layout: SettingsType["layout"]
}

export function parseSettingsCookie(raw: string | undefined | null): ParsedSettings {
  if (!raw) return { ...defaultSettings }
  try {
    const parsed = JSON.parse(raw)
    return {
      theme: (parsed.theme as ThemeType) ?? defaultSettings.theme,
      radius: (parsed.radius as RadiusType) ?? defaultSettings.radius,
      mode: (parsed.mode as ModeType) ?? defaultSettings.mode,
      locale: parsed.locale ?? defaultSettings.locale,
      layout: parsed.layout ?? defaultSettings.layout,
    }
  } catch {
    return { ...defaultSettings }
  }
}

export function getBodyThemeClasses(settings: ParsedSettings): string {
  return `theme-${settings.theme} radius-${settings.radius}`
}

export function getHtmlModeClass(settings: ParsedSettings, isDarkPreferred?: boolean): string | null {
  if (settings.mode === "system") {
    if (isDarkPreferred === undefined) return null
    return isDarkPreferred ? "dark" : "light"
  }
  return settings.mode
}

export const themeInitInlineScript = `
(function() {
  try {
    var raw = document.cookie
      .split('; ')
      .find(function(row) { return row.startsWith('settings='); });
    var cookieVal = raw ? decodeURIComponent(raw.split('=')[1]) : null;
    var settings;
    try {
      settings = cookieVal ? JSON.parse(cookieVal) : null;
    } catch (e) { settings = null; }
    var theme = settings && settings.theme ? settings.theme : 'zinc';
    var radius = settings && settings.radius !== undefined ? settings.radius : 0.5;
    var mode = settings && settings.mode ? settings.mode : 'system';
    var resolvedMode = mode;
    if (resolvedMode === 'system') {
      resolvedMode = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    var html = document.documentElement;
    html.classList.remove('light', 'dark');
    html.classList.add(resolvedMode);
    var body = document.body;
    var classes = body.className.split(/\\s+/);
    classes = classes.filter(function(cls) {
      return !cls.startsWith('theme-') && !cls.startsWith('radius-');
    });
    classes.push('theme-' + theme);
    classes.push('radius-' + radius);
    body.className = classes.join(' ');
  } catch (e) {}
})();
`
