"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "pinned-media": React.lazy(() => import("./pinned-media")),
  "stacked-cards": React.lazy(() => import("./stacked-cards")),
  "two-column-images": React.lazy(() => import("./two-column-images")),
  "pinned-categories": React.lazy(() => import("./pinned-categories")),
}
