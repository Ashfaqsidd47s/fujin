"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "checkbox-row": React.lazy(() => import("./checkbox-row")),
  "stacked-list": React.lazy(() => import("./stacked-list")),
  "complete-the-look": React.lazy(() => import("./complete-the-look")),
}
