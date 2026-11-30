"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "thumbnails-left": React.lazy(() => import("./thumbnails-left")),
  "stacked-grid": React.lazy(() => import("./stacked-grid")),
  carousel: React.lazy(() => import("./carousel")),
  lightbox: React.lazy(() => import("./lightbox")),
  "full-bleed-scroll": React.lazy(() => import("./full-bleed-scroll")),
}
