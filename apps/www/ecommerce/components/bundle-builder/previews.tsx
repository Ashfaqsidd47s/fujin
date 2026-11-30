"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  slots: React.lazy(() => import("./slots")),
  "build-a-box": React.lazy(() => import("./build-a-box")),
  routine: React.lazy(() => import("./routine")),
}
