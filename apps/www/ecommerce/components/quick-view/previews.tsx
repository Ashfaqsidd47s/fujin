"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  modal: React.lazy(() => import("./modal")),
  drawer: React.lazy(() => import("./drawer")),
  "bottom-sheet": React.lazy(() => import("./bottom-sheet")),
  popover: React.lazy(() => import("./popover")),
}
