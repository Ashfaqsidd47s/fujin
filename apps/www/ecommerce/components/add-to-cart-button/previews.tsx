"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "check-morph": React.lazy(() => import("./check-morph")),
  "fly-to-cart": React.lazy(() => import("./fly-to-cart")),
  fill: React.lazy(() => import("./fill")),
  stepper: React.lazy(() => import("./stepper")),
}
