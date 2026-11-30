"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "payment-row": React.lazy(() => import("./payment-row")),
  guarantees: React.lazy(() => import("./guarantees")),
  checklist: React.lazy(() => import("./checklist")),
}
