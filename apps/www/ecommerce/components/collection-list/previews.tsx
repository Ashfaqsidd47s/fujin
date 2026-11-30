"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "grid-tiles": React.lazy(() => import("./grid-tiles")),
  "round-chips": React.lazy(() => import("./round-chips")),
  "hover-list": React.lazy(() => import("./hover-list")),
  "focus-carousel": React.lazy(() => import("./focus-carousel")),
  bento: React.lazy(() => import("./bento")),
}
