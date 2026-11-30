"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "sort-and-chips": React.lazy(() => import("./sort-and-chips")),
  "density-toggle": React.lazy(() => import("./density-toggle")),
  "mobile-bar": React.lazy(() => import("./mobile-bar")),
}
