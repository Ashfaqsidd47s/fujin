"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  table: React.lazy(() => import("./table")),
  cards: React.lazy(() => import("./cards")),
  editable: React.lazy(() => import("./editable")),
}
