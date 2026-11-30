"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  heart: React.lazy(() => import("./heart")),
  drawer: React.lazy(() => import("./drawer")),
  page: React.lazy(() => import("./page")),
}
