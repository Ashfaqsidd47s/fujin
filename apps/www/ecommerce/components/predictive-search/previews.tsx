"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  dropdown: React.lazy(() => import("./dropdown")),
  overlay: React.lazy(() => import("./overlay")),
  drawer: React.lazy(() => import("./drawer")),
  "tabbed-results": React.lazy(() => import("./tabbed-results")),
}
