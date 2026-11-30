"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  oversize: React.lazy(() => import("./oversize")),
  "dual-row": React.lazy(() => import("./dual-row")),
  "scroll-linked": React.lazy(() => import("./scroll-linked")),
}
