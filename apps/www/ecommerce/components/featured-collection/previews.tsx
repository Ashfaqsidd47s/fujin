"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  carousel: React.lazy(() => import("./carousel")),
  tabbed: React.lazy(() => import("./tabbed")),
  "banner-and-grid": React.lazy(() => import("./banner-and-grid")),
  "menu-list": React.lazy(() => import("./menu-list")),
}
