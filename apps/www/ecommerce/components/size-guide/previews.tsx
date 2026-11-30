"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "table-dialog": React.lazy(() => import("./table-dialog")),
  "fit-finder": React.lazy(() => import("./fit-finder")),
  "how-to-measure": React.lazy(() => import("./how-to-measure")),
}
