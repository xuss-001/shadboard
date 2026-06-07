import { Lato } from "next/font/google"
import { cookies } from "next/headers"

import { cn } from "@/lib/utils"
import {
  getBodyThemeClasses,
  getHtmlModeClass,
  parseSettingsCookie,
  themeInitInlineScript,
} from "@/lib/settings"

import "../globals.css"

import { Providers } from "@/providers"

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

export default async function RootLayout({ children }: { children: ReactNode }) {
  const cookieStore = await cookies()
  const settings = parseSettingsCookie(cookieStore.get("settings")?.value)
  const bodyThemeClasses = getBodyThemeClasses(settings)
  const htmlModeClass = getHtmlModeClass(settings)

  return (
    <html
      lang="en"
      className={htmlModeClass ?? undefined}
      suppressHydrationWarning={htmlModeClass === null}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitInlineScript }} />
      </head>
      <body
        className={cn(
          "[&:lang(en)]:font-lato",
          bodyThemeClasses,
          "bg-background text-foreground antialiased overscroll-none",
          latoFont.variable
        )}
      >
        <Providers locale="en" direction="ltr" session={null}>
          {children}
          <Toaster />
          <Sonner />
        </Providers>
      </body>
    </html>
  )
}
