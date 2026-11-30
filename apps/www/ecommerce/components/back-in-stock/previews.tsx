"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  inline: React.lazy(() => import("./inline")),
  dialog: React.lazy(() => import("./dialog")),
  drawer: React.lazy(() => import("./drawer")),
}
