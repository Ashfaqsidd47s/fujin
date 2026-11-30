"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "single-quote": React.lazy(() => import("./single-quote")),
  "card-rail": React.lazy(() => import("./card-rail")),
  wall: React.lazy(() => import("./wall")),
  "product-proof": React.lazy(() => import("./product-proof")),
}
