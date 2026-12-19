/**
 * The motion behind `coffee-cup`, on the Web Animations API: no CSS to add.
 *
 * The drawing is 96 by 150 units and everything that moves is measured in
 * them. The cup stands on the table at y 143; a spill runs left along the
 * table to about x -340.
 *
 * Parts are found by `data-slot="coffee-cup-<part>"`, so the markup decides
 * the look and this file only says how each part moves in each phase.
 *
 * The spill, in seconds: 0.0 tips · 0.4 lid, stream, splash, puddle ·
 * 0.5 the table is bumped · 1.3 the name in the foam · 3.2 the cloth ·
 * 3.9 the cup is taken away. The pour: 0.0 the lid lifts and the kettle
 * comes · 0.6 it pours · 2.2 it is served.
 */

export type CupPhase = "idle" | "hello" | "pour" | "spill" | "ask" | "fresh"

/** How long each phase lasts before the next. The spill's matches the end of its motion. */
export const CUP_PHASE_MS = {
  hello: 11000,
  pour: 5000,
  spill: 4500,
  fresh: 3200,
  ask: 12000,
} as const

/** When, in the spill, the cup hits the table. */
export const CUP_BUMP_AT_MS = 500

type Step = {
  part: string
  keyframes: Keyframe[] | ((el: Element) => Keyframe[])
  options: KeyframeAnimationOptions
}

const BODY = "47px 143px"
const TIPPED = "translate(-4px, 30px) rotate(-83deg)"
const SPILL_LID = "translate(-44px, -26px) rotate(-290deg)"
const POP = "cubic-bezier(0.3, 1.6, 0.5, 1)"

/** Two little hops. */
const bob: Keyframe[] = [
  { transform: "none", transformOrigin: BODY, easing: "ease-out" },
  {
    offset: 0.22,
    transform: "translateY(-13px) scale(0.97, 1.04)",
    transformOrigin: BODY,
    easing: "ease-in",
  },
  { offset: 0.5, transform: "none", transformOrigin: BODY, easing: "ease-out" },
  {
    offset: 0.72,
    transform: "translateY(-7px)",
    transformOrigin: BODY,
    easing: "ease-in",
  },
  { transform: "none", transformOrigin: BODY },
]

const pop = (delay: number): Step => ({
  part: "bubble",
  keyframes: [
    { opacity: 0, transform: "scale(0)" },
    { opacity: 1, transform: "none" },
  ],
  options: { duration: 350, delay, easing: POP, fill: "backwards" },
})

/** Each phase, part by part. */
const PHASES: Record<Exclude<CupPhase, "idle">, Step[]> = {
  hello: [
    { part: "body", keyframes: bob, options: { duration: 800 } },
    {
      part: "lid",
      // It tips its lid like a hat.
      keyframes: [
        { transform: "none" },
        { offset: 0.25, transform: "translate(9px, -17px) rotate(17deg)" },
        { offset: 0.42, transform: "translate(5px, -14px) rotate(8deg)" },
        { offset: 0.6, transform: "translate(9px, -17px) rotate(17deg)" },
        { transform: "none" },
      ],
      options: { duration: 1500, delay: 750, easing: "ease-in-out" },
    },
    pop(500),
  ],
  pour: [
    {
      part: "lid",
      keyframes: [
        { transform: "none" },
        { offset: 0.15, transform: "translate(46px, -10px) rotate(58deg)" },
        { offset: 0.82, transform: "translate(46px, -10px) rotate(58deg)" },
        { transform: "none" },
      ],
      options: { duration: 2300, easing: "ease-in-out" },
    },
    {
      part: "steams",
      keyframes: [{ opacity: 0 }, { offset: 0.85, opacity: 0 }, { opacity: 1 }],
      options: { duration: 2300 },
    },
    {
      part: "pour",
      keyframes: [
        { opacity: 1, transform: "scaleY(0)" },
        { offset: 0.15, opacity: 1, transform: "none" },
        { offset: 0.85, opacity: 1, transform: "none" },
        { opacity: 1, transform: "scaleX(0)" },
      ],
      options: { duration: 1100, delay: 600 },
    },
    {
      part: "kettle",
      // Comes in upright, tilts, pours, and goes back up.
      keyframes: [
        { opacity: 0, transform: "translate(10px, -50px) rotate(-34deg)" },
        { offset: 0.14, opacity: 1, transform: "translate(44px, -22px) rotate(-34deg)" },
        { offset: 0.27, opacity: 1, transform: "translate(47px, -15px) rotate(0deg)" },
        { offset: 0.76, opacity: 1, transform: "translate(47px, -15px) rotate(0deg)" },
        { offset: 0.86, opacity: 1, transform: "translate(44px, -22px) rotate(-34deg)" },
        { opacity: 0, transform: "translate(10px, -50px) rotate(-34deg)" },
      ],
      options: { duration: 2200, easing: "ease-in-out" },
    },
    { part: "body", keyframes: bob, options: { duration: 800, delay: 2200 } },
    pop(2200),
  ],
  spill: [
    {
      part: "body",
      // A rock back, over on its bottom-left corner, and a small bounce.
      keyframes: [
        { transform: "translate(0, 0) rotate(0deg)", transformOrigin: "24px 143px", easing: "ease-out" },
        { offset: 0.22, transform: "translate(0, 0) rotate(7deg)", transformOrigin: "24px 143px", easing: "cubic-bezier(0.6, 0, 0.9, 0.6)" },
        { offset: 0.6, transform: "translate(-2px, 28px) rotate(-85deg)", transformOrigin: "24px 143px", easing: "ease-out" },
        { offset: 0.76, transform: "translate(-3px, 29px) rotate(-74deg)", transformOrigin: "24px 143px", easing: "ease-in" },
        { transform: TIPPED, transformOrigin: "24px 143px" },
      ],
      options: { duration: 800, fill: "forwards" },
    },
    {
      part: "body",
      keyframes: [
        { opacity: 1, transform: TIPPED, transformOrigin: "24px 143px" },
        {
          opacity: 0,
          transform: "translate(24px, 30px) rotate(-70deg) scale(0.8)",
          transformOrigin: "24px 143px",
        },
      ],
      options: { duration: 500, delay: 3900, easing: "ease-in", fill: "forwards" },
    },
    {
      part: "lid",
      // Up in the air, turning over, and down flat in the coffee.
      keyframes: [
        { transform: "translate(0, 0) rotate(0deg)", easing: "ease-out" },
        { offset: 0.45, transform: "translate(34px, -58px) rotate(-150deg)", easing: "ease-in" },
        { transform: SPILL_LID },
      ],
      options: { duration: 750, delay: 380, fill: "both" },
    },
    {
      part: "stream",
      keyframes: [
        { opacity: 1, transform: "scaleY(0)" },
        { offset: 0.18, opacity: 1, transform: "none" },
        { offset: 0.65, opacity: 1, transform: "none" },
        { opacity: 0, transform: "scaleX(0.5)" },
      ],
      options: { duration: 1500, delay: 420, easing: "ease-out", fill: "both" },
    },
    {
      part: "puddle",
      keyframes: [
        { opacity: 0, transform: "scale(0.04, 0.2)" },
        { offset: 0.1, opacity: 1 },
        { offset: 0.7, transform: "scale(1.03, 1.06)" },
        { opacity: 1, transform: "none" },
      ],
      options: {
        duration: 1300,
        delay: 550,
        easing: "cubic-bezier(0.2, 0.8, 0.3, 1)",
        fill: "backwards",
      },
    },
    {
      part: "blot",
      keyframes: [
        { opacity: 0, transform: "scale(0)" },
        { opacity: 1, transform: "none" },
      ],
      options: { duration: 300, delay: 950, easing: POP, fill: "backwards" },
    },
    {
      part: "foam",
      keyframes: [
        { opacity: 0, transform: "skewX(-14deg) scale(1.25, 0.4)", filter: "blur(3px)" },
        { opacity: 1, transform: "skewX(-14deg) scaleY(0.86)", filter: "blur(0)" },
      ],
      options: { duration: 800, delay: 1300, easing: "ease-out", fill: "backwards" },
    },
    {
      part: "drop",
      keyframes: (el) => {
        const dx = Number((el as HTMLElement).dataset.dx ?? 0)
        const dy = Number((el as HTMLElement).dataset.dy ?? 0)
        return [
          { opacity: 1, transform: "translate(0, 0) scale(0.5)", easing: "ease-out" },
          { offset: 0.45, opacity: 1, transform: `translate(${dx * 0.6}px, ${dy}px) scale(1)`, easing: "ease-in" },
          { offset: 0.9, opacity: 1 },
          { opacity: 0, transform: `translate(${dx}px, 34px) scale(0.6)` },
        ]
      },
      options: { duration: 750, delay: 450 },
    },
    {
      // The cloth goes left to right and the coffee behind it is gone, both
      // at one even speed so the edge stays under the cloth.
      part: "wet",
      keyframes: [
        { clipPath: "inset(-10% -2% -10% -2%)" },
        { clipPath: "inset(-10% -2% -10% 102%)" },
      ],
      options: { duration: 1000, delay: 3300, fill: "forwards" },
    },
    {
      part: "cloth",
      keyframes: [
        { opacity: 0, transform: "translate(-380px, 192px)" },
        { offset: 0.08, opacity: 1 },
        { offset: 0.92, opacity: 1 },
        { opacity: 0, transform: "translate(48px, 192px)" },
      ],
      options: { duration: 1200, delay: 3200 },
    },
    {
      part: "rub",
      keyframes: [
        { transform: "translateY(-7px) rotate(-7deg)" },
        { transform: "translateY(8px) rotate(8deg)" },
      ],
      options: {
        duration: 300,
        delay: 3200,
        easing: "ease-in-out",
        iterations: 4,
        direction: "alternate",
      },
    },
    pop(500),
  ],
  ask: [
    {
      part: "body",
      keyframes: [
        { opacity: 0, transform: "translateY(-110px) rotate(9deg)", transformOrigin: BODY, easing: "ease-in" },
        { offset: 0.5, opacity: 1, transform: "none", transformOrigin: BODY },
        { offset: 0.62, transform: "scale(1.09, 0.88)", transformOrigin: BODY, easing: "ease-out" },
        { offset: 0.8, transform: "translateY(-7px) scale(0.97, 1.04)", transformOrigin: BODY, easing: "ease-in" },
        { opacity: 1, transform: "none", transformOrigin: BODY },
      ],
      options: { duration: 750, fill: "backwards" },
    },
    pop(800),
  ],
  fresh: [],
}
// A fresh cup lands like the one asking for a name, then the name is written on.
PHASES.fresh = [
  ...PHASES.ask,
  {
    part: "name",
    keyframes: [
      { clipPath: "inset(-20% 100% -20% 0)" },
      { clipPath: "inset(-20% -5% -20% 0)" },
    ],
    options: { duration: 900, delay: 800, fill: "backwards" },
  },
  {
    part: "pen",
    // Comes in, runs along the name with a scribble, and goes.
    keyframes: [
      { opacity: 0, transform: "translate(34px, 54px)" },
      { offset: 0.15, opacity: 1, transform: "translate(20px, 66px)" },
      { offset: 0.28, transform: "translate(30px, 58px)" },
      { offset: 0.41, transform: "translate(39px, 65px)" },
      { offset: 0.54, transform: "translate(50px, 56px)" },
      { offset: 0.67, transform: "translate(60px, 63px)" },
      { offset: 0.84, opacity: 1, transform: "translate(75px, 58px)" },
      { opacity: 0, transform: "translate(90px, 40px)" },
    ],
    options: { duration: 1300, delay: 600 },
  },
]

const parts = (root: Element, part: string) =>
  root.querySelectorAll(`[data-slot="coffee-cup-${part}"]`)

const canAnimate = (root: Element) => typeof root.animate === "function"

/** Plays a phase's motion. Returns a function that stops it. */
export function playCupPhase(root: HTMLElement, phase: CupPhase) {
  if (phase === "idle" || !canAnimate(root)) return () => {}
  const running: Animation[] = []
  for (const step of PHASES[phase]) {
    parts(root, step.part).forEach((el) => {
      const keyframes =
        typeof step.keyframes === "function" ? step.keyframes(el) : step.keyframes
      running.push(el.animate(keyframes, step.options))
    })
  }
  return () => running.forEach((a) => a.cancel())
}

/** The steam that always rises and the eyes that blink. Returns a function that stops them. */
export function playCupIdle(root: HTMLElement) {
  if (!canAnimate(root)) return () => {}
  const running: Animation[] = []
  parts(root, "steam").forEach((el, i) => {
    running.push(
      el.animate(
        [
          { opacity: 0, transform: "translateY(4px)" },
          { offset: 0.5, opacity: 1, transform: "translateY(-3px)" },
          { opacity: 0, transform: "translateY(4px)" },
        ],
        { duration: 2600, delay: i * -1300, easing: "ease-in-out", iterations: Infinity }
      )
    )
  })
  parts(root, "eyes").forEach((el) => {
    running.push(
      el.animate(
        [
          { transform: "none" },
          { offset: 0.92, transform: "none" },
          { offset: 0.96, transform: "scaleY(0.1)" },
          { transform: "none" },
        ],
        { duration: 3400, delay: 1200, iterations: Infinity }
      )
    )
  })
  return () => running.forEach((a) => a.cancel())
}

/**
 * Hovering an idle cup: it wiggles on its base, steams harder and hearts
 * float up. Returns a function that stops it.
 */
export function playCupHover(root: HTMLElement) {
  if (!canAnimate(root)) return () => {}
  const running: Animation[] = []
  parts(root, "button").forEach((el) => {
    running.push(
      el.animate(
        [
          { transform: "rotate(0deg)" },
          { offset: 0.25, transform: "rotate(-7deg)" },
          { offset: 0.75, transform: "rotate(6deg)" },
          { transform: "rotate(0deg)" },
        ],
        { duration: 700, easing: "ease-in-out", iterations: Infinity }
      )
    )
  })
  parts(root, "heart").forEach((el, i) => {
    running.push(
      el.animate(
        [
          { opacity: 0, transform: "translateY(8px) scale(0.5)" },
          { offset: 0.3, opacity: 1 },
          { opacity: 0, transform: "translateY(-22px) scale(1.15)" },
        ],
        { duration: 1500, delay: i * -750, easing: "ease-out", iterations: Infinity }
      )
    )
  })
  // The steam rises faster.
  for (const a of root.getAnimations({ subtree: true })) {
    const target = (a.effect as KeyframeEffect | null)?.target
    if (target?.getAttribute("data-slot") === "coffee-cup-steam") {
      a.updatePlaybackRate(2.4)
    }
  }
  return () => {
    running.forEach((a) => a.cancel())
    for (const a of root.getAnimations({ subtree: true })) {
      const target = (a.effect as KeyframeEffect | null)?.target
      if (target?.getAttribute("data-slot") === "coffee-cup-steam") {
        a.updatePlaybackRate(1)
      }
    }
  }
}
