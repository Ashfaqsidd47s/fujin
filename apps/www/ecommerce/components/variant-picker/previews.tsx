"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  "swatches-and-pills": React.lazy(() => import("./swatches-and-pills")),
  "image-cards": React.lazy(() => import("./image-cards")),
  dropdowns: React.lazy(() => import("./dropdowns")),
  "combined-listing": React.lazy(() => import("./combined-listing")),
  personalisation: React.lazy(() => import("./personalisation")),
}
