"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  inline: React.lazy(() => import("./inline")),
  "split-image": React.lazy(() => import("./split-image")),
  banner: React.lazy(() => import("./banner")),
  "with-preferences": React.lazy(() => import("./with-preferences")),
}
