"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "compare-tray": React.lazy(() => import("./compare-tray")),
  table: React.lazy(() => import("./table")),
  "head-to-head": React.lazy(() => import("./head-to-head")),
}
