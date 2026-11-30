"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  classic: React.lazy(() => import("./classic")),
  "sold-out": React.lazy(() => import("./sold-out")),
  "floating-card": React.lazy(() => import("./floating-card")),
  reassured: React.lazy(() => import("./reassured")),
}
