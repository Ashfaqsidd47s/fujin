"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  rotating: React.lazy(() => import("./rotating")),
  marquee: React.lazy(() => import("./marquee")),
  countdown: React.lazy(() => import("./countdown")),
  utility: React.lazy(() => import("./utility")),
}
