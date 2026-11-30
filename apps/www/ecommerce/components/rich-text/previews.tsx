"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "scroll-highlight": React.lazy(() => import("./scroll-highlight")),
  "inline-images": React.lazy(() => import("./inline-images")),
  "word-bloom": React.lazy(() => import("./word-bloom")),
  "drawn-marks": React.lazy(() => import("./drawn-marks")),
}
