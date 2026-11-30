"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "avatar-rail": React.lazy(() => import("./avatar-rail")),
  "story-cards": React.lazy(() => import("./story-cards")),
  "product-highlights": React.lazy(() => import("./product-highlights")),
}
