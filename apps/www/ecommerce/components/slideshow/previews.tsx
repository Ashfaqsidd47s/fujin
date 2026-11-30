"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "fade-progress": React.lazy(() => import("./fade-progress")),
  "split-screen": React.lazy(() => import("./split-screen")),
  peek: React.lazy(() => import("./peek")),
  layered: React.lazy(() => import("./layered")),
  "fanned-cards": React.lazy(() => import("./fanned-cards")),
}
