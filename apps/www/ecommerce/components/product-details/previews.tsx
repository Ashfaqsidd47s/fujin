"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  accordion: React.lazy(() => import("./accordion")),
  tabs: React.lazy(() => import("./tabs")),
  "drawer-rows": React.lazy(() => import("./drawer-rows")),
  "spec-columns": React.lazy(() => import("./spec-columns")),
}
