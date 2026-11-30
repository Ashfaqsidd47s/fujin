"use client"

import * as React from "react"

import type { PreviewMap } from "@/ecommerce/types"

export const previews: PreviewMap = {
  confirm: React.lazy(() => import("./confirm")),
  birthdate: React.lazy(() => import("./birthdate")),
}
