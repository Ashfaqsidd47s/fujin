"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "header-popover": React.lazy(() => import("./header-popover")),
  toast: React.lazy(() => import("./toast")),
  "dialog-with-recs": React.lazy(() => import("./dialog-with-recs")),
}
