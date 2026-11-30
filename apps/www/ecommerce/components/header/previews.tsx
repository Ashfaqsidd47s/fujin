"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  inline: React.lazy(() => import("./inline")),
  "centered-logo": React.lazy(() => import("./centered-logo")),
  "transparent-overlay": React.lazy(() => import("./transparent-overlay")),
  "hide-on-scroll": React.lazy(() => import("./hide-on-scroll")),
  sidebar: React.lazy(() => import("./sidebar")),
}
