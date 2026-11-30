# E-commerce gallery

Reference implementations of storefront components, shown at `/ecommerce`.
Each component has several variants; each variant is a working, animated
preview modelled on real Shopify themes.

These are **references, not registry items**. Nothing here is installable
yet. When a component graduates it moves to `registry/fujin/` and follows the
rules in the repo's `AGENTS.md` (headless logic in `lib/`, `meta.fujin`, and
so on). Until then the bar is: it looks right, moves right and works.

## Layout

```txt
ecommerce/
  definitions.ts        every component, in display order
  previews.ts           slug -> lazily loaded variant previews
  catalog.ts            read helpers over definitions
  categories.ts
  types.ts
  components/<slug>/
    definition.ts       metadata only: no React, no component imports
    previews.tsx        "use client"; variant id -> React.lazy(import)
    <variant-id>.tsx    "use client"; default export renders the preview
    *.tsx               anything shared by this component's variants
  data/                 demo stores (products, collections, photography)
  lib/                  motion values, cart, carousel, countdown, formatting
  ui/                   StoreImage, Price, Rating, Reveal, preview scaffolding
```

`components/announcement-bar/` is the worked example. Read it before
writing a new component.

A variant's `id`, its file name and its key in `previews.tsx` must be the
same string. `pnpm --filter www ecommerce:check` verifies that.

## How previews are shown

Every variant renders alone at `/ecommerce/preview/<slug>/<variant>`, and the
gallery embeds that page in an iframe. So a variant has a real viewport:

- Use ordinary responsive classes (`md:`, `lg:`), not container queries.
- `position: fixed` and `sticky`, drawers, modals and scroll effects behave
  as they would on a storefront. Use them freely.
- The frame is `height` pixels tall (from the definition, default 720) and
  1280, 820 or 390 pixels wide. Check all three.

A preview shows the component **in context**: a bar sits above a header, a
cart drawer opens from a page with an "Add to cart" button, a sticky bar has
a page to scroll. Use `PageFiller`, `PreviewCanvas` and `PreviewHint` from
`ui/preview.tsx` for that scaffolding, and say in a `PreviewHint` what to do
to see the behaviour when it is not obvious.

Nothing opens by itself on load: no modal, drawer or popup steals focus when
the gallery page renders. Give overlays a realistic trigger. A popup whose
whole point is appearing on a timer gets a button that starts the timer.

## Rules for every variant

**It works.** Every control does what it says: quantities change totals,
filters filter, swatches change the image, forms validate and reach a
success state. No dead buttons. Links that would leave the preview use
`href="#"` with `event.preventDefault()`.

**Design.** Theme tokens only (`bg-background`, `text-muted-foreground`,
`border`, `bg-primary`...), so every variant follows the theme and dark
mode. The one exception is text and scrims over photographs, where white
and black with opacity are fine. `font-serif` is available for editorial
headings. No gradients-as-decoration, no glassmorphism, no emoji.

**Photography.** Always through `StoreImage`, always with a `ratio` or a
sized parent, always with a real `sizes` value. Use the demo stores in
`data/`; never hard-code an image URL in a component.

**Motion.** Import durations, easings and springs from `lib/motion.ts`
(`ease-out-quint`, `ease-in-out-cubic`, `ease-in-quart` are the matching
Tailwind utilities). Then:

- Animate `transform` and `opacity`. Animate height only for disclosure
  (accordions, collapsing bars), never to reveal content on scroll.
- Entrances ease out, exits are shorter and ease in, moves ease in-out.
  Feedback under 200ms, small elements about 250ms, panels about 400ms,
  full-bleed media up to 700ms. Nothing a shopper waits on exceeds 500ms.
- Motion explains something: where a panel came from, what changed, what
  was added. If it explains nothing, remove it.
- Hover effects are an enhancement. Everything reachable by hover is also
  reachable by tap and by keyboard.
- Nothing moves on its own for more than five seconds without a pause
  control. Auto-advancing content pauses on hover and focus.
- Reduced motion is handled, not ignored: `MotionConfig` already drops
  transforms for `motion` components; CSS animation needs
  `motion-reduce:` variants; auto-rotation and parallax stop entirely.
- No layout shift: reserve space for anything that appears.

**Accessibility (WCAG 2.2 AA).** Targets at least 24 by 24 pixels. Solid
`focus-visible:ring-2` rings. No drag-only interaction: every slider and
carousel has buttons or keys. Overlays come from the Fujin primitives
(`@/registry/fujin/ui/sheet`, `dialog`, `popover`, `accordion`, `tabs`...),
which bring focus trapping and focus return. Real semantics: buttons are
`<button>`, lists are lists, prices use `Price`, ratings use `Rating`.
`data-slot` on every part of the component.

**Code.** `"use client"` at the top of variant files. Plain function
components, no `forwardRef`. Base UI's `render` prop, not `asChild`. The
component itself is a named function; the default export `Preview` wraps it
in its page context. Comments explain why, not what.

## Adding a component

1. Create `components/<slug>/` with `definition.ts`, `previews.tsx` and one
   file per variant.
2. Register it in `definitions.ts` and `previews.ts`.
3. Run `pnpm --filter www ecommerce:check`, `pnpm --filter www typecheck`
   and `pnpm --filter www lint`.
4. Open `/ecommerce/<slug>` and try every variant at all three widths, in
   light and dark, with the keyboard, and with reduced motion on.
