"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  banner: React.lazy(() => import("./banner")),
  "sub-collection-nav": React.lazy(() => import("./sub-collection-nav")),
  minimal: React.lazy(() => import("./minimal")),
}
