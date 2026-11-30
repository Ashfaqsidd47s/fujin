"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "full-bleed": React.lazy(() => import("./full-bleed")),
  split: React.lazy(() => import("./split")),
  video: React.lazy(() => import("./video")),
  "product-spotlight": React.lazy(() => import("./product-spotlight")),
  "editorial-collage": React.lazy(() => import("./editorial-collage")),
}
