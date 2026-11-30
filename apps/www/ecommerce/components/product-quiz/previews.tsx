"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  stepper: React.lazy(() => import("./stepper")),
  "shade-finder": React.lazy(() => import("./shade-finder")),
  finder: React.lazy(() => import("./finder")),
}
