"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "drill-down": React.lazy(() => import("./drill-down")),
  accordion: React.lazy(() => import("./accordion")),
  fullscreen: React.lazy(() => import("./fullscreen")),
  "bottom-tab-bar": React.lazy(() => import("./bottom-tab-bar")),
}
