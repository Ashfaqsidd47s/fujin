"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "icon-row": React.lazy(() => import("./icon-row")),
  ticker: React.lazy(() => import("./ticker")),
  "count-up-stats": React.lazy(() => import("./count-up-stats")),
}
