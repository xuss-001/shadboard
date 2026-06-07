import { match } from "@formatjs/intl-localematcher"
import Negotiator from "negotiator"

import type { LocaleType } from "@/types"
import type { NextRequest } from "next/server"

import { i18n } from "@/configs/i18n"
import { parseSettingsCookie } from "@/lib/settings"
import { ensureWithPrefix } from "@/lib/utils"

export function isPathnameMissingLocale(pathname: string) {
  return !i18n.locales.some((locale) => pathname.startsWith(`/${locale}`))
}

export function getLocaleFromPathname(pathname: string) {
  return i18n.locales.find((locale) => pathname.startsWith(`/${locale}`))
}

export function ensureLocalizedPathname(pathname: string, locale: string) {
  if (!pathname || !locale)
    throw new Error("Pathname or Locale cannot be empty")

  return isPathnameMissingLocale(pathname)
    ? `${ensureWithPrefix(locale, "/")}${ensureWithPrefix(pathname, "/")}`
    : pathname
}

export function relocalizePathname(pathname: string, locale: string) {
  if (!pathname || !locale)
    throw new Error("Pathname or Locale cannot be empty")

  const segments = pathname.split("/")
  segments[1] = locale

  return segments.join("/")
}

export function getPreferredLocale(request: NextRequest) {
  const settingsCookie = request.cookies.get("settings")?.value
  const parsed = parseSettingsCookie(settingsCookie)
  if (parsed.locale) {
    return parsed.locale as LocaleType
  }

  const supportedLocales = [...i18n.locales]
  const preferredLocales = new Negotiator({
    headers: Object.fromEntries(request.headers.entries()),
  }).languages(supportedLocales)

  const locale = match(preferredLocales, supportedLocales, i18n.defaultLocale)

  return locale as LocaleType
}
