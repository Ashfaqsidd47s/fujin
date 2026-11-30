"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  alternating: React.lazy(() => import("./alternating")),
  "overlap-card": React.lazy(() => import("./overlap-card")),
  "accordion-swap": React.lazy(() => import("./accordion-swap")),
  "revealed-image": React.lazy(() => import("./revealed-image")),
}
