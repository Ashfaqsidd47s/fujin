/*
 * Shared motion values for the e-commerce gallery. Every variant animates
 * with these, so the whole storefront moves like one product.
 *
 * The same curves exist as Tailwind utilities (`ease-out-quint`,
 * `ease-in-out-cubic`, `ease-in-quart`), defined in `app/globals.css`.
 */

type CubicBezier = [number, number, number, number]

export const ease = {
  /** Things arriving: drawers, menus, reveals. Fast start, long settle. */
  out: [0.22, 1, 0.36, 1],
  /** Things leaving. Shorter and accelerating, so exits never drag. */
  in: [0.5, 0, 0.75, 0],
  /** Things moving while they stay on screen: slides, tabs, reorders. */
  inOut: [0.65, 0, 0.35, 1],
} satisfies Record<string, CubicBezier>

/** Seconds. Larger surfaces and longer distances take the longer values. */
export const duration = {
  /** Colour, opacity and other feedback on hover or press. */
  fast: 0.15,
  /** Small elements: badges, chips, tooltips, swatches. */
  base: 0.25,
  /** Panels and overlays: drawers, mega menus, modals, accordions. */
  slow: 0.4,
  /** Full-bleed media: hero slides, image reveals. */
  slower: 0.7,
} as const

export const spring = {
  /** Controls that follow a pointer or a press: toggles, steppers, pills. */
  snappy: { type: "spring", stiffness: 520, damping: 38, mass: 0.8 },
  /** Layout changes and shared-element moves. */
  soft: { type: "spring", stiffness: 260, damping: 30, mass: 1 },
} as const

/** Delay between siblings in a staggered list. Cap lists at ~8 items. */
export const stagger = 0.05

/** Standard scroll reveal: rise 16px and fade in, once. */
export const reveal = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.slower, ease: ease.out },
  },
} as const
