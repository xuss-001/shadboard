import { Cairo, Lato } from "next/font/google"
import { cookies } from "next/headers"
import { getServerSession } from "next-auth"

import { i18n } from "@/configs/i18n"
import { authOptions } from "@/configs/next-auth"
import { cn } from "@/lib/utils"
import {
  getBodyThemeClasses,
  getHtmlModeClass,
  parseSettingsCookie,
  themeInitInlineScript,
} from "@/lib/settings"

import "../globals.css"

import { Providers } from "@/providers"

import type { LocaleType } from "@/types"
import type { Metadata } from "next"
import type { ReactNode } from "react"

import { Toaster as Sonner } from "@/components/ui/sonner"
import { Toaster } from "@/components/ui/toaster"

export const metadata: Metadata = {
  title: {
    template: "%s | Shadboard",
    default: "Shadboard",
  },
  description: "",
  metadataBase: new URL(process.env.BASE_URL as string),
}

const latoFont = Lato({
  subsets: ["latin"],
  weight: ["100", "300", "400", "700", "900"],
  style: ["normal", "italic"],
  variable: "--font-lato",
})
const cairoFont = Cairo({
  subsets: ["arabic"],
  weight: ["400", "700"],
  style: ["normal"],
  variable: "--font-cairo",
})

export default async function RootLayout(props: {
  children: ReactNode
  params: Promise<{ lang: LocaleType }>
}) {
  const params = await props.params

  const { children } = props

  const cookieStore = await cookies()
  const settings = parseSettingsCookie(cookieStore.get("settings")?.value)
  const bodyThemeClasses = getBodyThemeClasses(settings)
  const htmlModeClass = getHtmlModeClass(settings)

  const session = await getServerSession(authOptions)
  const direction = i18n.localeDirection[params.lang]

  return (
    <html
      lang={params.lang}
      dir={direction}
      className={htmlModeClass ?? undefined}
      suppressHydrationWarning={htmlModeClass === null}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitInlineScript }} />
      </head>
      <body
        className={cn(
          "[&:lang(en)]:font-lato [&:lang(ar)]:font-cairo",
          bodyThemeClasses,
          "bg-background text-foreground antialiased overscroll-none",
          latoFont.variable,
          cairoFont.variable
        )}
      >
        <Providers locale={params.lang} direction={direction} session={session}>
          {children}
          <Toaster />
          <Sonner />
        </Providers>
      </body>
    </html>
  )
}
