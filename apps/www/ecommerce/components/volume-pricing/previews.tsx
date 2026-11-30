"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "tier-cards": React.lazy(() => import("./tier-cards")),
  "tier-table": React.lazy(() => import("./tier-table")),
  nudge: React.lazy(() => import("./nudge")),
}
