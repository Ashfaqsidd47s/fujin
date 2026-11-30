"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "gift-wrap": React.lazy(() => import("./gift-wrap")),
  "order-note": React.lazy(() => import("./order-note")),
  "discount-code": React.lazy(() => import("./discount-code")),
}
