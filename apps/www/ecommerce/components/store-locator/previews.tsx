"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "list-and-map": React.lazy(() => import("./list-and-map")),
  "featured-store": React.lazy(() => import("./featured-store")),
  "pickup-selector": React.lazy(() => import("./pickup-selector")),
}
