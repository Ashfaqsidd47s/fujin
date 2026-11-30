"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  rail: React.lazy(() => import("./rail")),
  "one-tap-list": React.lazy(() => import("./one-tap-list")),
  "add-ons": React.lazy(() => import("./add-ons")),
}
