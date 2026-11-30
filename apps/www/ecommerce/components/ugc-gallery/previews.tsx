"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  grid: React.lazy(() => import("./grid")),
  "rail-with-products": React.lazy(() => import("./rail-with-products")),
  "post-dialog": React.lazy(() => import("./post-dialog")),
}
