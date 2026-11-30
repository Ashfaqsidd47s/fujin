"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  ingredients: React.lazy(() => import("./ingredients")),
  nutrition: React.lazy(() => import("./nutrition")),
  "spec-sheet": React.lazy(() => import("./spec-sheet")),
  "how-to-use": React.lazy(() => import("./how-to-use")),
}
