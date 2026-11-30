"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "radio-cards": React.lazy(() => import("./radio-cards")),
  switch: React.lazy(() => import("./switch")),
  "plan-picker": React.lazy(() => import("./plan-picker")),
}
