"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "columns-newsletter": React.lazy(() => import("./columns-newsletter")),
  wordmark: React.lazy(() => import("./wordmark")),
  "minimal-centered": React.lazy(() => import("./minimal-centered")),
  reveal: React.lazy(() => import("./reveal")),
}
