"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "hover-swap": React.lazy(() => import("./hover-swap")),
  swatches: React.lazy(() => import("./swatches")),
  "quick-size": React.lazy(() => import("./quick-size")),
  gallery: React.lazy(() => import("./gallery")),
  horizontal: React.lazy(() => import("./horizontal")),
  editorial: React.lazy(() => import("./editorial")),
}
