"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "columns-with-promo": React.lazy(() => import("./columns-with-promo")),
  "tabbed-departments": React.lazy(() => import("./tabbed-departments")),
  "image-swap": React.lazy(() => import("./image-swap")),
  "with-products": React.lazy(() => import("./with-products")),
}
