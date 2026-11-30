"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "stock-meter": React.lazy(() => import("./stock-meter")),
  "delivery-countdown": React.lazy(() => import("./delivery-countdown")),
  pickup: React.lazy(() => import("./pickup")),
  preorder: React.lazy(() => import("./preorder")),
}
