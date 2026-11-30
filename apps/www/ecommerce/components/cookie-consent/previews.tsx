"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "bottom-bar": React.lazy(() => import("./bottom-bar")),
  "corner-card": React.lazy(() => import("./corner-card")),
  "preferences-dialog": React.lazy(() => import("./preferences-dialog")),
}
