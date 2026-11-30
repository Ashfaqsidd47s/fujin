"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "bottom-bar": React.lazy(() => import("./bottom-bar")),
  "top-bar": React.lazy(() => import("./top-bar")),
  "mobile-sheet": React.lazy(() => import("./mobile-sheet")),
}
