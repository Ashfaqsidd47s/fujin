"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  accordion: React.lazy(() => import("./accordion")),
  categorised: React.lazy(() => import("./categorised")),
  searchable: React.lazy(() => import("./searchable")),
}
