"use client"

import type * as React from "react"
import { usePathname } from "next/navigation"
import { RootProvider } from "fumadocs-ui/provider/next"

/*
 * E-commerce previews render inside iframes and stand in for a storefront,
 * so the docs chrome must stay out of them: no docs search on Ctrl+K and no
 * "d" hotkey flipping the theme while someone types in a demo. The theme
 * itself still follows the docs site.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isPreview = pathname.startsWith("/ecommerce/preview")

  return (
    <RootProvider
      search={{ enabled: !isPreview }}
      theme={isPreview ? { hotKey: false } : undefined}
    >
      {children}
    </RootProvider>
  )
}
