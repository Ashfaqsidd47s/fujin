"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "variant-table": React.lazy(() => import("./variant-table")),
  matrix: React.lazy(() => import("./matrix")),
}
