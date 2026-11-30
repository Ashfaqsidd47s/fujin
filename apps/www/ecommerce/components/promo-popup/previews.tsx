"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "newsletter-dialog": React.lazy(() => import("./newsletter-dialog")),
  "corner-card": React.lazy(() => import("./corner-card")),
  "offers-drawer": React.lazy(() => import("./offers-drawer")),
  "bottom-bar": React.lazy(() => import("./bottom-bar")),
}
