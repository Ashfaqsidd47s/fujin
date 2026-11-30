import type * as React from "react"

export type CategoryId =
  | "navigation"
  | "sections"
  | "collection"
  | "product"
  | "cart"
  | "social-proof"
  | "engagement"

export type Category = {
  id: CategoryId
  name: string
  description: string
}

/** A Shopify theme (or other source) a variant was modelled on. */
export type Reference = {
  theme: string
  /** The studio that makes it. */
  by?: string
  /** Theme store or demo URL. */
  url?: string
  /** What specifically was taken from it. */
  note?: string
}

export type Viewport = "desktop" | "tablet" | "mobile"

export type VariantDefinition = {
  /** Kebab-case. Must match the variant's file name and its `previews` key. */
  id: string
  name: string
  /** What makes this variant distinct and when a store should pick it. */
  description: string
  /**
   * The motion spec in plain words: trigger, what animates, duration and
   * easing, and what happens under `prefers-reduced-motion`.
   */
  motion: string
  references: Reference[]
  /** Preview frame height in CSS pixels. Defaults to 720. */
  height?: number
  /** Viewport the preview opens in. Defaults to "desktop". */
  viewport?: Viewport
}

export type ComponentDefinition = {
  /** Kebab-case. Must match the folder name. */
  slug: string
  name: string
  category: CategoryId
  /** One sentence: what the component is for. */
  summary: string
  /** UX rules every variant follows, each one short and concrete. */
  guidance: string[]
  variants: VariantDefinition[]
}

/** Variant id -> lazily loaded preview component. */
export type PreviewMap = Record<
  string,
  React.LazyExoticComponent<React.ComponentType>
>
