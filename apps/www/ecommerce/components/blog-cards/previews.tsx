"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "featured-and-list": React.lazy(() => import("./featured-and-list")),
  grid: React.lazy(() => import("./grid")),
  rail: React.lazy(() => import("./rail")),
}
