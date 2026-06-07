import type { ReactNode } from "react"
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"

export type ParsedSettings = {
  theme: string
  radius: number
  mode: "light" | "dark" | "system"
  locale: string
  layout: string
}

export const sharedDefaultSettings: ParsedSettings = {
  theme: "zinc",
  mode: "system",
  radius: 0.5,
  layout: "vertical",
  locale: "en",
}

export function parseSettingsCookie(
  raw: string | undefined | null,
  defaults: ParsedSettings = sharedDefaultSettings
): ParsedSettings {
  if (!raw) return { ...defaults }
  try {
    const parsed = JSON.parse(raw)
    return {
      theme: (parsed.theme as string) ?? defaults.theme,
      radius: (parsed.radius as number) ?? defaults.radius,
      mode: (parsed.mode as "light" | "dark" | "system") ?? defaults.mode,
      locale: parsed.locale ?? defaults.locale,
      layout: parsed.layout ?? defaults.layout,
    }
  } catch {
    return { ...defaults }
  }
}

export function getBodyThemeClasses(settings: ParsedSettings): string {
  return `theme-${settings.theme} radius-${settings.radius}`
}

export function getHtmlModeClass(
  settings: ParsedSettings,
  isDarkPreferred?: boolean
): string | null {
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

export type ThemeSettingsLike = {
  theme: string
  radius?: number
}

export function createThemeProvider<TSettings extends ThemeSettingsLike>(
  useSettings: () => TSettings,
  useIsDarkMode: () => boolean
) {
  return function ThemeProvider({ children }: { children: ReactNode }) {
    const settings = useSettings()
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
            const hasRadius = classStr.includes(
              `radius-${settings.radius ?? 0.5}`
            )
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

      bodyObserver.observe(body, {
        attributes: true,
        attributeFilter: ["class"],
      })
      bodyObserver.observe(html, {
        attributes: true,
        attributeFilter: ["class"],
      })
      observerRef.current = bodyObserver

      const handlePageShow = () => {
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
}

export function createSystemDarkModeHook(
  useSettings: () => { mode: "light" | "dark" | "system" }
) {
  return function useIsDarkMode(): boolean {
    const settings = useSettings()
    const [isSystemDark, setIsSystemDark] = useState<boolean>(() => {
      if (typeof window === "undefined" || !window.matchMedia) return false
      return window.matchMedia("(prefers-color-scheme: dark)").matches
    })

    useEffect(() => {
      if (typeof window === "undefined" || !window.matchMedia) return
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")
      const handler = (e: MediaQueryListEvent) => setIsSystemDark(e.matches)
      setIsSystemDark(mediaQuery.matches)
      mediaQuery.addEventListener?.("change", handler)
      return () => mediaQuery.removeEventListener?.("change", handler)
    }, [])

    const resolvedMode =
      settings.mode === "system"
        ? isSystemDark
          ? "dark"
          : "light"
        : settings.mode

    return resolvedMode === "dark"
  }
}
