"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "inline-player": React.lazy(() => import("./inline-player")),
  lightbox: React.lazy(() => import("./lightbox")),
  "shoppable-cards": React.lazy(() => import("./shoppable-cards")),
}
