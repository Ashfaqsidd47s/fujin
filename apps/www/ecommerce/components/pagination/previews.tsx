"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  numbered: React.lazy(() => import("./numbered")),
  "load-more": React.lazy(() => import("./load-more")),
  infinite: React.lazy(() => import("./infinite")),
}
