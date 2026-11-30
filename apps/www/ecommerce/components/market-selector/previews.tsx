"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  dropdowns: React.lazy(() => import("./dropdowns")),
  modal: React.lazy(() => import("./modal")),
  "suggestion-banner": React.lazy(() => import("./suggestion-banner")),
}
