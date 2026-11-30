"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  slider: React.lazy(() => import("./slider")),
  "with-tabs": React.lazy(() => import("./with-tabs")),
  toggle: React.lazy(() => import("./toggle")),
}
