"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "full-width": React.lazy(() => import("./full-width")),
  "drop-calendar": React.lazy(() => import("./drop-calendar")),
  "sale-strip": React.lazy(() => import("./sale-strip")),
}
