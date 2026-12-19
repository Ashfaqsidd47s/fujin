import type { RegistryItemInput } from "@fujin/schema"

/*
 * Cursor effects: nine pieces that answer the cursor, on one shared kit
 * (`cursor-kit`): a single window pointer tracker, a loop that sleeps off
 * screen / in hidden tabs / at rest, springs, noise, adaptive particle
 * budgets and WebGL helpers. Behaviour lives in lib/<name>/, markup in
 * animated/<name>/.
 */

type Prop = NonNullable<
  NonNullable<NonNullable<RegistryItemInput["meta"]>["fujin"]>["props"]
>[number]

type Spec = {
  name: string
  title: string
  description: string
  summary: string
  /** Files under lib/<name>/. */
  lib: string[]
  component: string
  kind: "canvas" | "webgl" | "dom"
  anatomy: string
  props: Omit<Prop, "owner">[]
  whenToUse: string[]
  whenNotToUse: string[]
  examples: { title: string; code: string }[]
  pitfalls?: string[]
  a11y?: string[]
  tokens?: string[]
  related?: string[]
  dependencies?: string[]
  registryDependencies?: string[]
  categories?: string[]
}

const LAYER_PROPS: Omit<Prop, "owner">[] = [
  {
    name: "color",
    type: "string",
    default: '"var(--foreground)"',
    description:
      "Any CSS colour. Theme tokens follow the theme: it re-reads them when the theme changes.",
  },
  {
    name: "intensity",
    type: "number",
    default: "1",
    description: "0-2. How strongly it answers the cursor.",
  },
  {
    name: "speed",
    type: "number",
    default: "1",
    description: "0-3. How fast it moves and settles.",
  },
  {
    name: "enabled",
    type: "boolean",
    default: "true",
    description: "Off: nothing is drawn and no loop or listener runs.",
  },
]

const LAYER_PITFALLS = [
  "It is a layer: `absolute inset-0 -z-10`. Give its parent `relative isolate`, or it slips behind the parent's background and you see nothing.",
  "It never takes pointer events: it reads the cursor from one shared `window` listener, so text, links and buttons on top keep working and it still reacts under them.",
  "On touch screens a drag scrolls the page, so it only reacts to taps (a brief nudge). Don't rely on it for anything a phone user must see.",
]

const LAYER_A11Y = [
  "Decorative: `aria-hidden`, no focusable parts, and it never blocks clicks, text selection or scrolling.",
  "`prefers-reduced-motion`: no animation loop; it draws one still frame, or nothing.",
  "It stops drawing while off screen or in a background tab, and sleeps when nothing moves.",
]

function cursorItem(spec: Spec): RegistryItemInput {
  const isLayer = spec.kind !== "dom"
  return {
    name: spec.name,
    type: "registry:block",
    title: spec.title,
    description: spec.description,
    categories: spec.categories ?? ["animated", "cursor", "marketing"],
    dependencies: spec.dependencies,
    registryDependencies: [
      "@fujin/utils",
      "@fujin/cursor-kit",
      ...(spec.registryDependencies ?? []),
    ],
    files: [
      ...spec.lib.map((file) => ({
        path: `registry/fujin/lib/${spec.name}/${file}`,
        type: "registry:lib" as const,
      })),
      {
        path: `registry/fujin/animated/${spec.name}/${spec.name}.tsx`,
        type: "registry:component",
      },
    ],
    meta: {
      links: { doc: `/docs/animated/cursor/${spec.name}` },
      fujin: {
        status: "beta",
        summary: spec.summary,
        whenToUse: spec.whenToUse,
        whenNotToUse: spec.whenNotToUse,
        anatomy: spec.anatomy,
        props: [
          ...spec.props,
          ...(isLayer ? LAYER_PROPS : []),
        ].map((prop) => ({ owner: spec.component, ...prop })),
        examples: spec.examples,
        pitfalls: [...(isLayer ? LAYER_PITFALLS : []), ...(spec.pitfalls ?? [])],
        a11y: [...(isLayer ? LAYER_A11Y : []), ...(spec.a11y ?? [])],
        tokens: spec.tokens ?? ["--foreground"],
        related: spec.related ?? ["cursor-kit"],
        editing: {
          ui: [`components/${spec.name}.tsx`],
          logic: spec.lib.map((file) => `lib/${spec.name}/${file}`),
        },
      },
    },
  }
}

const KIT_FILES = [
  "pointer.ts",
  "loop.ts",
  "motion.ts",
  "noise.ts",
  "canvas.ts",
  "gl.ts",
  "use-cursor-canvas.ts",
  "use-cursor-frame.ts",
]

export const cursor: RegistryItemInput[] = [
  {
    name: "cursor-kit",
    type: "registry:lib",
    title: "Cursor Kit",
    description:
      "The shared engine under the cursor effects: one window pointer tracker, a rAF loop that sleeps off screen and at rest, springs, simplex noise, adaptive particle budgets, theme colours and WebGL2 helpers.",
    categories: ["animated", "cursor"],
    files: KIT_FILES.map((file) => ({
      path: `registry/fujin/lib/cursor-kit/${file}`,
      type: "registry:lib" as const,
    })),
    meta: {
      fujin: {
        status: "beta",
        summary:
          "Build your own cursor effect: `useCursorCanvas(create, options)` for a canvas, `useCursorFrame(tick)` for DOM transforms. Both share one pointer listener, sleep off screen / in hidden tabs / at rest, and never re-render on mouse move.",
        whenToUse: [
          "Writing a new cursor-driven effect that should behave like the Fujin ones (sleep, reduced motion, theme colours, adaptive quality).",
          "Reading the cursor in an animation frame without React state: `trackPointer()` and `localPointer(snapshot, rect)`.",
        ],
        whenNotToUse: [
          "Using one of the nine effects: install that item; it brings this kit.",
          "Plain hover styles or transitions: CSS `:hover` and `transition` are cheaper and need no JavaScript.",
        ],
        anatomy: `useCursorCanvas((ctx) => ({ resize(w, h, dpr), frame({ dt, time, pointer, width, height }) => busy, still?(), destroy?() }), options, { enabled, touch })
useCursorFrame((frame, element) => busy, { enabled, margin, touch, measure }) -> { ref }
trackPointer(onActivity?) -> [snapshot, release]
stepSpring(spring, target, { stiffness, damping }, dt) · damp(current, target, rate, dt)
createNoise3D(seed) · particleBudget(w, h, perMegapixel, { density, quality }) · createGovernor(onChange)
createGL(canvas) -> { program, target, pingPong, bind, draw, dispose } | null`,
        examples: [
          {
            title: "A minimal canvas effect",
            code: `const { canvasRef } = useCursorCanvas(({ canvas, color }) => {
  const ctx = canvas.getContext("2d")!
  let dpr = 1
  return {
    resize: (_w, _h, ratio) => (dpr = ratio),
    frame({ pointer, width, height }) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)
      if (!pointer.inside) return false // sleep until the cursor moves
      ctx.fillStyle = rgba(color(), 0.5)
      ctx.beginPath()
      ctx.arc(pointer.x, pointer.y, 24, 0, Math.PI * 2)
      ctx.fill()
    },
  }
}, { color: "var(--primary)", intensity: 1, speed: 1 })`,
          },
        ],
        pitfalls: [
          "Return `false` from `frame` only when nothing moves; the loop then sleeps until the next pointer move, resize or theme change.",
          "Read props through `options()` inside the frame, not from the closure: the effect is built once and props change under it.",
          "`dt` is clamped to 1/20s. Multiply every velocity and force by it, or the effect runs faster on 120Hz screens.",
        ],
        related: ["particle-repulsion", "fluid-cursor", "tilt-card"],
        editing: { logic: KIT_FILES.map((file) => `lib/cursor-kit/${file}`) },
      },
    },
  },
  cursorItem({
    name: "particle-repulsion",
    title: "Particle Repulsion",
    component: "ParticleRepulsion",
    kind: "canvas",
    lib: ["use-particle-repulsion.ts"],
    description:
      "A quiet field of dots that parts around the cursor and springs back into place, leaving a soft wake behind fast movement.",
    summary:
      "Canvas dot field on springs: dots give way inside a soft radius around the cursor, brighten and grow while displaced, then settle home with a slight overshoot.",
    anatomy: `<section className="relative isolate">
  <ParticleRepulsion radius={140} density={1} size={1.1} color="var(--foreground)" intensity={1} speed={1} />
  <YourContent />
</section>

// Or headless: useParticleRepulsion(options, { enabled }) -> { canvasRef, supported, reducedMotion }`,
    props: [
      {
        name: "radius",
        type: "number",
        default: "140",
        description: "Reach of the push around the cursor, CSS px.",
      },
      {
        name: "density",
        type: "number",
        default: "1",
        description: "Dots per area; 2 is twice as many. Scaled down on slower devices.",
      },
      { name: "size", type: "number", default: "1.1", description: "Dot radius, CSS px." },
    ],
    whenToUse: [
      "A calm, tactile background for a hero or a section header.",
      "Empty states and sign-in pages that need a little life without competing with the form.",
    ],
    whenNotToUse: [
      "Behind long text or dense UI: a moving texture under words hurts reading.",
    ],
    examples: [
      {
        title: "Behind a hero",
        code: `<section className="relative isolate grid min-h-[60svh] place-items-center">
  <ParticleRepulsion />
  <h1 className="text-5xl">Built to be touched</h1>
</section>`,
      },
    ],
    related: ["magnetic-dot-grid", "constellation"],
  }),

  cursorItem({
    name: "constellation",
    title: "Constellation",
    component: "Constellation",
    kind: "canvas",
    lib: ["use-constellation.ts"],
    description:
      "Points drift slowly and link with hairlines to their neighbours; around the cursor the links reach further and brighten, and the cursor joins in.",
    summary:
      "Canvas network of drifting points joined by distance-faded hairlines (spatial hash, batched strokes). Near the cursor links lengthen and brighten and points lean in.",
    anatomy: `<Constellation radius={180} linkDistance={110} density={1} size={1.3} />`,
    props: [
      { name: "radius", type: "number", default: "180", description: "Reach of the cursor, CSS px." },
      { name: "linkDistance", type: "number", default: "110", description: "Longest link between two points, CSS px." },
      { name: "density", type: "number", default: "1", description: "Points per area (capped at 420)." },
      { name: "size", type: "number", default: "1.3", description: "Point radius, CSS px." },
    ],
    whenToUse: [
      "Network, integration or 'everything connects' stories.",
      "A quiet animated background for a section heading.",
    ],
    whenNotToUse: [
      "Behind data visualisations: the lines read as data.",
      "Very large full-page backgrounds on low-end devices: link checks grow with density; keep `density` at 1 or below.",
    ],
    examples: [{ title: "Sparse and slow", code: "<Constellation density={0.6} speed={0.5} linkDistance={140} />" }],
    related: ["particle-repulsion", "constellation"],
  }),
  cursorItem({
    name: "cursor-trail",
    title: "Cursor Trail",
    component: "CursorTrail",
    kind: "canvas",
    lib: ["use-cursor-trail.ts"],
    description:
      "A tapered ribbon that eases after the cursor and gathers itself up when it stops, with a soft glow at its head and sparks when it moves fast.",
    summary:
      "Canvas ribbon of points each easing after the one before (smooth quadratic curve, tapering width and alpha), a glow sprite on the head, and short-lived sparks shed by fast movement.",
    anatomy: `<CursorTrail length={26} size={5} glow sparks />          // fills its parent, behind content
<CursorTrail fixed />                                     // over the whole window, above the page`,
    props: [
      { name: "length", type: "number", default: "26", description: "Points in the ribbon (4-64): longer lags further." },
      { name: "size", type: "number", default: "5", description: "Width at the head, CSS px." },
      { name: "glow", type: "boolean", default: "true", description: "Soft light on the head." },
      { name: "sparks", type: "boolean", default: "true", description: "Shed sparks when moving fast." },
      { name: "fixed", type: "boolean", default: "false", description: "Cover the whole window above the page (z-50) instead of filling the parent." },
    ],
    whenToUse: [
      "Portfolios and playful landing pages where the cursor itself is part of the brand.",
      "A drawing-like hint on an empty canvas or a hero.",
    ],
    whenNotToUse: [
      "Productivity apps: a trail follows every move and distracts from work.",
      "Replacing the system cursor: it draws behind it, it never hides or replaces it.",
    ],
    examples: [{ title: "Whole page, no sparks", code: `<CursorTrail fixed sparks={false} color="var(--primary)" />` }],
    pitfalls: ["With `fixed` it sits above the page at z-50 (still click-through). Put it once, in the layout, not per page."],
    related: ["fluid-cursor", "cursor-spotlight"],
  }),
  cursorItem({
    name: "cursor-spotlight",
    title: "Cursor Spotlight",
    component: "CursorSpotlight",
    kind: "dom",
    lib: ["use-cursor-spotlight.ts"],
    description:
      "A soft light that trails the cursor like a lamp being swung and reveals a fine grid, dot pattern or your own content in its circle.",
    summary:
      "CSS layer: a radial light and a radial mask follow the cursor through spring-smoothed CSS variables (--spot-x, --spot-y, --spot-on); the mask reveals a pattern or children.",
    anatomy: `<section className="relative isolate">
  <CursorSpotlight radius={260} pattern="grid" ambient={0.12} intensity={1} color="var(--foreground)" />
  {/* or reveal your own detail: */}
  <CursorSpotlight><img src="/blueprint.svg" alt="" className="size-full object-cover" /></CursorSpotlight>
</section>

// Or headless: useCursorSpotlight({ margin, stiffness }) -> { ref } and read --spot-x / --spot-y / --spot-on in CSS`,
    props: [
      { name: "radius", type: "number", default: "260", description: "Radius of the light, CSS px." },
      { name: "pattern", type: '"grid" | "dots" | "none"', default: '"grid"', description: "Detail revealed when there are no children." },
      { name: "children", type: "ReactNode", description: "Your own detail to reveal instead of the pattern (shown only in the light)." },
      { name: "ambient", type: "number", default: "0.12", description: "0-1: how much of the pattern shows outside the light." },
      { name: "color", type: "string", default: '"var(--foreground)"', description: "Colour of the light and the pattern." },
      { name: "intensity", type: "number", default: "1", description: "0-2: strength of the glow." },
      { name: "stiffness", type: "number", default: "160", description: "Lower: the light lags further behind." },
      { name: "enabled", type: "boolean", default: "true", description: "Off: hidden, no loop." },
    ],
    whenToUse: [
      "Hero sections and feature grids where a hidden layer of detail rewards exploration.",
      "Dark, quiet sections that need a focal point that moves with the visitor.",
    ],
    whenNotToUse: [
      "Hiding content people need: anything inside the light is decorative (`aria-hidden`) and invisible on touch.",
      "Per-card hover glows on many cards: one spotlight over the grid is cheaper than one per card.",
    ],
    examples: [{ title: "Dots, wider light", code: `<CursorSpotlight pattern="dots" radius={360} ambient={0.2} />` }],
    pitfalls: [
      "It is `absolute inset-0 -z-10`: give its parent `relative isolate`.",
      "Children are revealed only inside the light and are `aria-hidden`: never put text there that must be read.",
    ],
    a11y: [
      "Decorative and `aria-hidden`; it never takes pointer events.",
      "`prefers-reduced-motion` and touch: no light; only the faint ambient pattern shows.",
    ],
    related: ["tilt-card", "magnetic-button"],
  }),
  cursorItem({
    name: "magnetic-dot-grid",
    title: "Magnetic Dot Grid",
    component: "MagneticDotGrid",
    kind: "canvas",
    lib: ["use-magnetic-dot-grid.ts"],
    description:
      "An even dot grid that leans toward the cursor and swells around it, every dot on its own spring, then settles without a jolt.",
    summary:
      "Canvas grid centred in its box; within a smoothstep falloff around the cursor dots lean toward (or away from) it and grow, each on a spring. Sleeps at rest.",
    anatomy: `<MagneticDotGrid spacing={24} radius={160} mode="attract" | "repel" size={1.2} scale={2.4} />`,
    props: [
      { name: "spacing", type: "number", default: "24", description: "Distance between dots, CSS px (widened on slow devices)." },
      { name: "radius", type: "number", default: "160", description: "Reach of the cursor, CSS px." },
      { name: "mode", type: '"attract" | "repel"', default: '"attract"', description: "Lean toward the cursor or away from it." },
      { name: "size", type: "number", default: "1.2", description: "Dot radius at rest, CSS px." },
      { name: "scale", type: "number", default: "2.4", description: "How much dots grow under the cursor." },
    ],
    whenToUse: [
      "Technical, precise brands: an ordered grid reads as engineering, not decoration.",
      "Behind pricing or feature sections that need texture without noise.",
    ],
    whenNotToUse: [
      "Organic, soft brands: use `particle-repulsion` or `constellation`.",
      "Behind tables or charts: the grid competes with their lines.",
    ],
    examples: [{ title: "Repel, finer grid", code: `<MagneticDotGrid mode="repel" spacing={18} />` }],
    related: ["particle-repulsion", "cursor-spotlight"],
  }),
  cursorItem({
    name: "fluid-cursor",
    title: "Fluid Cursor",
    component: "FluidCursor",
    kind: "webgl",
    lib: ["use-fluid-cursor.ts"],
    description:
      "Ink in water on the GPU: the cursor stirs a real fluid simulation, leaving curling, fading trails of ink in your colour.",
    summary:
      "WebGL2 Stable Fluids: cursor motion splats velocity and ink; vorticity confinement keeps eddies alive; a Jacobi pressure solve keeps it incompressible. One-channel ink, tinted at display, works on light and dark.",
    anatomy: `<FluidCursor fade={0.9} curl={22} splat={1} color="var(--foreground)" />`,
    props: [
      { name: "fade", type: "number", default: "0.9", description: "How quickly ink fades, per second. Lower lingers." },
      { name: "curl", type: "number", default: "22", description: "Swirl kept in the flow (vorticity confinement). 0 is smooth." },
      { name: "splat", type: "number", default: "1", description: "Size of the ink drop, relative." },
    ],
    whenToUse: [
      "Hero moments for creative, art-directed brands.",
      "A single, large surface: it is one simulation per instance.",
    ],
    whenNotToUse: [
      "More than one per page: each runs its own GPU simulation.",
      "Where WebGL2 may be missing (old embedded browsers): it then renders nothing, so never put meaning in it.",
    ],
    examples: [{ title: "Lingering ink in the primary colour", code: `<FluidCursor color="var(--primary)" fade={0.4} curl={30} />` }],
    pitfalls: [
      "Needs WebGL2 with half-float render targets. Without them it hides itself (`supported` is false in the hook).",
      "It sleeps 6s after the last stir; GPU resources are freed on unmount.",
    ],
    related: ["ripple-cursor", "cursor-trail"],
  }),
  cursorItem({
    name: "ripple-cursor",
    title: "Ripple Cursor",
    component: "RippleCursor",
    kind: "webgl",
    lib: ["use-ripple-cursor.ts"],
    description:
      "Glass-clear water over a fine grid or your image: the cursor trails small wakes, a click drops a stone, and the ripples refract what is under them.",
    summary:
      "WebGL2 height-field wave equation; its slope refracts a backdrop (an image, or a hairline grid/dots in the effect's colour) and catches a specular light.",
    anatomy: `<RippleCursor backdrop="grid" | "dots" | "none" src="/photo.jpg" damping={0.985} drop={1} />`,
    props: [
      { name: "src", type: "string", description: "An image to show through the water (same-origin or CORS-enabled). Cropped to cover." },
      { name: "backdrop", type: '"grid" | "dots" | "none"', default: '"grid"', description: "What shows through the water when there is no src. `none` leaves only the light on the ripples." },
      { name: "damping", type: "number", default: "0.985", description: "How long ripples last: 0.9 dies fast, 0.995 rings on." },
      { name: "drop", type: "number", default: "1", description: "Size of the wake and the stone." },
    ],
    whenToUse: [
      "A calm, tactile hero over a photo or a blueprint grid.",
      "Water, wellness or travel brands where the metaphor is literal.",
    ],
    whenNotToUse: [
      "Over important imagery people must see clearly: it distorts it.",
      "Several per page: each is a GPU simulation.",
    ],
    examples: [{ title: "Over a photo", code: `<RippleCursor src="/lake.jpg" damping={0.99} />` }],
    pitfalls: [
      "A cross-origin `src` without CORS headers cannot be drawn into WebGL; it then shows no backdrop.",
      "Needs WebGL2 with half-float render targets; without them it hides itself.",
    ],
    related: ["fluid-cursor", "cursor-spotlight"],
  }),
  cursorItem({
    name: "magnetic-button",
    title: "Magnetic Button",
    component: "MagneticButton",
    kind: "dom",
    lib: ["use-magnetic.ts"],
    description:
      "Buttons that lean toward a nearby cursor and snap back with a small, natural bounce; the label leans a little further for depth.",
    summary:
      "`Magnetic` wraps anything; `MagneticButton` is a Fujin Button inside it. The untransformed wrapper is measured, the inner element moves on an underdamped spring.",
    anatomy: `<MagneticButton strength={0.35} radius={60} inner={0.4} size="lg">Get started</MagneticButton>
<Magnetic strength={0.5}><a href="/x" className="..."><Icon data-magnetic-inner="" /></a></Magnetic>`,
    props: [
      { name: "strength", type: "number", default: "0.35", description: "0-1: share of the cursor's offset the element follows." },
      { name: "radius", type: "number", default: "60", description: "Px around the element where the pull starts." },
      { name: "inner", type: "number", default: "0.4", description: "How much further `data-magnetic-inner` content moves." },
      { name: "enabled", type: "boolean", default: "true", description: "Off: back in place, no loop." },
      { name: "wrapperClassName", type: "string", description: "MagneticButton only: classes for the wrapper (`className` goes to the Button)." },
      { name: "...Button props", type: "ButtonProps", description: "MagneticButton passes everything else to Fujin Button (variant, size, render, onClick)." },
    ],
    whenToUse: [
      "The one or two primary calls to action on a landing page.",
      "Icon links in a portfolio header or footer.",
    ],
    whenNotToUse: [
      "Dense toolbars, forms and tables: moving targets slow people down.",
      "Every button on a page: the effect only works as an accent.",
    ],
    examples: [{ title: "As a link", code: `<MagneticButton render={<a href="/signup" />} nativeButton={false}>Sign up</MagneticButton>` }],
    pitfalls: [
      "Keep `strength` at 0.5 or below: the button must stay under the cursor that is aiming at it.",
      "Mark only decorative inner parts with `data-magnetic-inner`; they move further than the hit area.",
    ],
    a11y: [
      "The real button is untouched: focus, keyboard and screen readers work as usual; only a transform is added.",
      "Hit area never moves away: the wrapper is measured and the pull is a fraction of the offset.",
      "`prefers-reduced-motion` and touch: no movement.",
    ],
    tokens: ["--ring"],
    registryDependencies: ["@fujin/button"],
    related: ["tilt-card", "button"],
  }),
  cursorItem({
    name: "tilt-card",
    title: "Tilt Card",
    component: "TiltCard",
    kind: "dom",
    lib: ["use-tilt-card.ts"],
    description:
      "A card that turns toward the cursor in 3D, with a glare that follows it, a shadow that slides the other way and content that floats at its own depth.",
    summary:
      "Untransformed wrapper (measured, perspective) around a surface that rotates on springs, lifts slightly, moves a glare and its shadow; `data-depth` children sit at translateZ(depth).",
    anatomy: `<TiltCard maxTilt={8} scale={1.02} glare wrapperClassName="w-80" className="p-6">
  <h3 data-depth="40">Floats 40px above the card</h3>
  <p data-depth="10">...</p>
</TiltCard>

// Or headless: useTiltCard(options) -> { wrapperRef, surfaceRef }`,
    props: [
      { name: "maxTilt", type: "number", default: "8", description: "Most degrees of turn at the edge." },
      { name: "scale", type: "number", default: "1.02", description: "Scale while hovered." },
      { name: "glare", type: "boolean", default: "true", description: "Light that follows the cursor." },
      { name: "enabled", type: "boolean", default: "true", description: "Off: flat, no loop." },
      { name: "wrapperClassName", type: "string", description: "Classes for the outer wrapper (size, placement); `className` styles the card." },
    ],
    whenToUse: [
      "Showcase cards: plans, products, credentials, testimonials.",
      "A few feature cards in a grid where each deserves attention.",
    ],
    whenNotToUse: [
      "Cards packed with controls: a moving surface is harder to click accurately.",
      "Long lists of cards: tilt is for a handful of hero pieces.",
    ],
    examples: [{ title: "Subtle, no glare", code: "<TiltCard maxTilt={4} glare={false}>...</TiltCard>" }],
    pitfalls: [
      "`data-depth` needs the card's `[transform-style:preserve-3d]`; an `overflow-hidden` on the card flattens it.",
      "Its surface is `bg-card`, bordered and rounded; pass `className` to restyle it.",
    ],
    a11y: [
      "Content and focus order are untouched; only transforms change. The wrapper is measured so the hit area never shifts.",
      "`prefers-reduced-motion` and touch: the card stays flat.",
    ],
    tokens: ["--card", "--card-foreground", "--border", "--foreground", "--background"],
    related: ["magnetic-button", "card"],
  }),
]
