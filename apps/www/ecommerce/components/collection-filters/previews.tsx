"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  sidebar: React.lazy(() => import("./sidebar")),
  "horizontal-bar": React.lazy(() => import("./horizontal-bar")),
  drawer: React.lazy(() => import("./drawer")),
  "quick-chips": React.lazy(() => import("./quick-chips")),
}
