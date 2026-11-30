import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google"

import { siteConfig } from "@/lib/site"
import { Providers } from "@/components/providers"

import "@/app/globals.css"

const fontSans = Geist({ subsets: ["latin"], variable: "--font-geist-sans" })
const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
})
// Display serif for editorial storefront previews. Not preloaded: the docs
// never use it, so it is only fetched by pages that render `font-serif`.
const fontSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  preload: false,
})

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} - ${siteConfig.tagline}`,
    template: `%s - ${siteConfig.name}`,
  },
  description: siteConfig.description,
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "black" },
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${fontSans.variable} ${fontMono.variable} ${fontSerif.variable} flex min-h-svh flex-col font-sans antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
