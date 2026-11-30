"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "two-up": React.lazy(() => import("./two-up")),
  bento: React.lazy(() => import("./bento")),
  "coupon-cards": React.lazy(() => import("./coupon-cards")),
  "drifting-cards": React.lazy(() => import("./drifting-cards")),
}
