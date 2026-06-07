import { Cairo, Lato } from "next/font/google"
import { getServerSession } from "next-auth"

import { i18n } from "@/configs/i18n"
import { authOptions } from "@/configs/next-auth"
import { cn } from "@/lib/utils"

import "../globals.css"

import { Providers } from "@/providers"

import type { LocaleType } from "@/types"
import type { Metadata } from "next"
import type { ReactNode } from "react"

import { Toaster as Sonner } from "@/components/ui/sonner"
import { Toaster } from "@/components/ui/toaster"

// Define metadata for the application
// More info: https://nextjs.org/docs/app/building-your-application/optimizing/metadata
export const metadata: Metadata = {
  title: {
    template: "%s | Shadboard",
    default: "Shadboard",
  },
  description: "",
  metadataBase: new URL(process.env.BASE_URL as string),
}

// Define fonts for the application
// More info: https://nextjs.org/docs/app/building-your-application/optimizing/fonts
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

const themeInitScript = `
(function() {
  try {
    var cookie = document.cookie
      .split('; ')
      .find(function(row) { return row.startsWith('settings='); });
    var settings = cookie ? JSON.parse(decodeURIComponent(cookie.split('=')[1])) : null;

    var theme = settings && settings.theme ? settings.theme : 'zinc';
    var radius = settings && settings.radius !== undefined ? settings.radius : 0.5;
    var mode = settings && settings.mode ? settings.mode : 'system';

    var resolvedMode = mode;
    if (resolvedMode === 'system') {
      resolvedMode = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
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

export default async function RootLayout(props: {
  children: ReactNode
  params: Promise<{ lang: LocaleType }>
}) {
  const params = await props.params

  const { children } = props

  const session = await getServerSession(authOptions)
  const direction = i18n.localeDirection[params.lang]

  return (
    <html lang={params.lang} dir={direction} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className={cn(
          "[&:lang(en)]:font-lato [&:lang(ar)]:font-cairo",
          "theme-zinc radius-0.5 bg-background text-foreground antialiased overscroll-none",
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
