"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "fade-button": React.lazy(() => import("./fade-button")),
  "progress-ring": React.lazy(() => import("./progress-ring")),
  "scroll-up-pill": React.lazy(() => import("./scroll-up-pill")),
}
