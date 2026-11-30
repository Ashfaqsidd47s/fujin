"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  rail: React.lazy(() => import("./rail")),
  tabs: React.lazy(() => import("./tabs")),
  "next-product": React.lazy(() => import("./next-product")),
}
