"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  row: React.lazy(() => import("./row")),
  marquee: React.lazy(() => import("./marquee")),
  quotes: React.lazy(() => import("./quotes")),
}
