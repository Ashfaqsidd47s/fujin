"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  classic: React.lazy(() => import("./classic")),
  rewards: React.lazy(() => import("./rewards")),
  "two-panel": React.lazy(() => import("./two-panel")),
  "mobile-sheet": React.lazy(() => import("./mobile-sheet")),
}
