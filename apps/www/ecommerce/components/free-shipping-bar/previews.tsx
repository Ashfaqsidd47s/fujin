"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "single-goal": React.lazy(() => import("./single-goal")),
  milestones: React.lazy(() => import("./milestones")),
  reached: React.lazy(() => import("./reached")),
  ring: React.lazy(() => import("./ring")),
}
