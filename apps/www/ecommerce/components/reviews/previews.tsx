"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "summary-and-list": React.lazy(() => import("./summary-and-list")),
  rail: React.lazy(() => import("./rail")),
  "photo-gallery": React.lazy(() => import("./photo-gallery")),
  "write-review": React.lazy(() => import("./write-review")),
}
