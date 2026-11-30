"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  hotspots: React.lazy(() => import("./hotspots")),
  "hotspots-with-rail": React.lazy(() => import("./hotspots-with-rail")),
  "outfit-builder": React.lazy(() => import("./outfit-builder")),
  lookbook: React.lazy(() => import("./lookbook")),
}
