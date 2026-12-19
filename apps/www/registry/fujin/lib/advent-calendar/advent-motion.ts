import { startBurn } from "@/registry/fujin/lib/advent-calendar/burn"
import { drawDoor } from "@/registry/fujin/lib/advent-calendar/door-art"

/*
 * The open and close timelines on the dialog's parts, found by `data-slot`.
 *
 * Intro (when the markup has an `advent-calendar-intro`), ms from mount:
 *   0     backdrop dims and blurs in                           600
 *   0     the desk calendar lifts off the trigger, lands mid-screen 560
 *   600   three pages flip up over the rings, ending on today   380 each, 140 apart
 *   1140  it swells and pops                                    480
 * Then, from just before the pop (or 120ms after mount without an intro):
 *   0+    doors burst out of the pop, tumble past their slot and land
 *         (staggered ≤220)                                     1250
 *   820   shell fades in, scaling .95 → 1                      600, ease-out
 *   1000  header and countdown rise 8px                         450, ease-out
 *   land  labels print, today first, rippling outwards          400, ease-out
 * Opening a door burns its leaf away from where it was pressed (`burnDoor`,
 * 950ms): it scorches, catches and goes, with embers rising off it. Closing
 * it (or opening another) plays that backwards (`mendDoor`, 700ms).
 * Close: the panel shrinks into the trigger (scale .14, 340ms ease-in-out)
 * and fades (200ms after 120ms) while the backdrop fades (300ms).
 */

export const EASE = {
  out: "cubic-bezier(0.22, 1, 0.36, 1)",
  inOut: "cubic-bezier(0.77, 0, 0.175, 1)",
  inOutSine: "cubic-bezier(0.37, 0, 0.63, 1)",
}

export const TIMING = {
  backdrop: 600,
  fly: 560,
  flipAt: 600,
  flip: 380,
  flipGap: 140,
  /** The desk is at its biggest here, mid-pop. */
  intro: 1300,
  /** The doors leave this long before the pop. */
  burst: 120,
  door: 950,
  mend: 700,
  flight: 1250,
  spread: 220,
  shellAt: 820,
  shell: 600,
  headAt: 1000,
  head: 450,
  print: 400,
  close: 340,
}

export interface Timeline {
  finished: Promise<void>
  cancel(): void
}

const slots = (root: ParentNode, slot: string) =>
  Array.from(root.querySelectorAll<HTMLElement>(`[data-slot="${slot}"]`))

const visible = (el: HTMLElement | null): el is HTMLElement =>
  !!el && el.isConnected && el.getClientRects().length > 0

const sign = () => (Math.random() < 0.5 ? -1 : 1)
const between = (min: number, max: number) => min + Math.random() * (max - min)

function timeline(
  animations: Animation[],
  extra: Timeline[] = [],
  onDone?: () => void
): Timeline {
  const finished = Promise.all([
    ...animations.map((a) => a.finished),
    ...extra.map((e) => e.finished),
  ]).then(() => onDone?.())
  // Cancelling rejects `finished`; that is expected, not an error.
  finished.catch(() => {})
  return {
    finished,
    cancel: () => {
      for (const animation of animations) animation.cancel()
      for (const part of extra) part.cancel()
    },
  }
}

export function playOpening(
  popup: HTMLElement,
  backdrop: HTMLElement | null,
  trigger: HTMLElement | null,
  reduced: boolean
): Timeline {
  popup.removeAttribute("data-ready")
  const ready = () => popup.setAttribute("data-ready", "")
  const animations: Animation[] = []

  if (reduced) {
    for (const el of [backdrop, popup]) {
      if (!el) continue
      animations.push(
        el.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 200,
          easing: "ease-out",
        })
      )
    }
    return timeline(animations, [], ready)
  }

  if (backdrop) {
    animations.push(
      backdrop.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: TIMING.backdrop,
        easing: EASE.inOutSine,
      })
    )
  }

  const box = popup.getBoundingClientRect()
  const cx = box.left + box.width / 2
  const cy = box.top + box.height / 2
  const reach = Math.min(1, box.width / 1000)

  // Intro: the desk calendar lifts off the trigger, lands in the middle,
  // flips its pages up to today and pops; the doors burst out of the pop.
  let t0 = TIMING.burst
  const intro = slots(popup, "advent-calendar-intro")[0]
  if (intro) {
    const pop = TIMING.intro - 20
    t0 = pop - TIMING.burst
    const desk = (
      slots(intro, "advent-calendar-desk")[0] ?? intro
    ).getBoundingClientRect()
    const source = visible(trigger)
      ? (
          slots(trigger, "advent-calendar-desk")[0] ?? trigger
        ).getBoundingClientRect()
      : null
    const dx = source
      ? source.left + source.width / 2 - (desk.left + desk.width / 2)
      : 0
    const dy = source
      ? source.top + source.height / 2 - (desk.top + desk.height / 2)
      : 40
    const s0 = source ? Math.min(1, source.width / desk.width) : 0.6
    const total = TIMING.intro + 320
    const at = (ms: number) => ms / total
    const still = "translate3d(0px, 0px, 0px) scale(1) rotate(0deg)"

    animations.push(
      intro.animate(
        [
          {
            offset: 0,
            opacity: 0,
            transform: `translate3d(${dx}px, ${dy}px, 0px) scale(${s0}) rotate(-8deg)`,
            easing: "cubic-bezier(0.34, 1.32, 0.64, 1)",
          },
          { offset: at(80), opacity: 1 },
          { offset: at(TIMING.fly), transform: still },
          {
            offset: at(TIMING.intro - 160),
            opacity: 1,
            transform: still,
            easing: "cubic-bezier(0.3, 0, 0.2, 1)",
          },
          {
            offset: at(pop),
            opacity: 1,
            transform: "translate3d(0px, -6px, 0px) scale(1.12) rotate(0deg)",
            easing: "cubic-bezier(0.5, 0, 0.75, 0)",
          },
          {
            offset: 1,
            opacity: 0,
            transform: "translate3d(0px, 0px, 0px) scale(0.4) rotate(0deg)",
          },
        ],
        { duration: total }
      )
    )
    slots(intro, "advent-calendar-desk-sheet").forEach((sheet, i) => {
      animations.push(
        sheet.animate(
          [
            { transform: "rotateX(0deg)", opacity: 1 },
            { offset: 0.7, opacity: 1 },
            { transform: "rotateX(180deg)", opacity: 0 },
          ],
          {
            duration: TIMING.flip,
            delay: TIMING.flipAt + i * TIMING.flipGap,
            easing: "cubic-bezier(0.45, 0, 0.2, 1)",
            fill: "forwards",
          }
        )
      )
    })
  }

  // Doors: out of the middle, past their slot in a tumble, then home.
  let landed = 0
  for (const door of slots(popup, "advent-calendar-door")) {
    const r = door.getBoundingClientRect()
    const dx = r.left + r.width / 2 - cx
    const dy = r.top + r.height / 2 - cy
    const length = Math.hypot(dx, dy) || 1
    const over = between(40, 130) * reach
    const mx = (dx / length) * over + between(-50, 50) * reach
    const my = (dy / length) * over + between(-40, 40) * reach
    // Enough X turn to flash the light back, not so much it spins edge-on.
    const rx = sign() * between(140, 230)
    const ry = sign() * between(20, 80)
    const rz = sign() * between(15, 60)
    const delay = t0 + Math.random() * TIMING.spread
    landed = Math.max(landed, delay + TIMING.flight)

    animations.push(
      door.animate(
        [
          {
            offset: 0,
            opacity: 0,
            transform: `translate3d(${-dx}px, ${-dy}px, -320px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(0.35)`,
            easing: "cubic-bezier(0.2, 0.8, 0.3, 1)",
          },
          { offset: 0.08, opacity: 1 },
          {
            offset: 0.46,
            transform: `translate3d(${mx}px, ${my}px, ${between(110, 260)}px) rotateX(${rx * 0.28}deg) rotateY(${ry * 0.22}deg) rotateZ(${rz * 0.18 + sign() * 6}deg) scale(1)`,
            easing: "cubic-bezier(0.4, 0, 0.15, 1)",
          },
          {
            offset: 1,
            opacity: 1,
            transform:
              "translate3d(0px, 0px, 0px) rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(1)",
          },
        ],
        { duration: TIMING.flight, delay, fill: "backwards" }
      )
    )
  }

  // The shell (and the well the doors sit in) settles in behind them.
  for (const shell of slots(popup, "advent-calendar-surface")) {
    animations.push(
      shell.animate(
        [
          { opacity: 0, transform: "scale(0.95)" },
          { opacity: 1, transform: "scale(1)" },
        ],
        {
          duration: TIMING.shell,
          delay: t0 + TIMING.shellAt,
          easing: EASE.out,
          fill: "backwards",
        }
      )
    )
  }
  for (const well of slots(popup, "advent-calendar-well-surface")) {
    animations.push(
      well.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: TIMING.shell,
        delay: t0 + TIMING.shellAt,
        easing: EASE.out,
        fill: "backwards",
      })
    )
  }

  for (const part of [
    ...slots(popup, "advent-calendar-header"),
    ...slots(popup, "advent-calendar-countdown"),
  ]) {
    animations.push(
      part.animate(
        [
          { opacity: 0, transform: "translateY(8px)" },
          { opacity: 1, transform: "translateY(0px)" },
        ],
        {
          duration: TIMING.head,
          delay: t0 + TIMING.headAt,
          easing: EASE.out,
          fill: "backwards",
        }
      )
    )
  }

  // Labels print once the doors have landed, today first.
  const printFrom = landed - 160
  for (const door of slots(popup, "advent-calendar-door")) {
    const wait = printFrom + Number(door.dataset.printDelay ?? 0)
    for (const content of slots(door, "advent-calendar-door-content")) {
      animations.push(
        content.animate(
          [
            { opacity: 0, transform: "translateY(5px)" },
            { opacity: 1, transform: "translateY(0px)" },
          ],
          {
            duration: TIMING.print,
            delay: wait,
            easing: EASE.out,
            fill: "backwards",
          }
        )
      )
    }
    for (const fx of slots(door, "advent-calendar-door-fx")) {
      animations.push(
        fx.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 1200,
          delay: printFrom + 450,
          easing: "ease",
          fill: "backwards",
        })
      )
    }
  }

  return timeline(animations, [], ready)
}

export function playClosing(
  popup: HTMLElement,
  backdrop: HTMLElement | null,
  trigger: HTMLElement | null,
  reduced: boolean
): Timeline {
  popup.removeAttribute("data-ready")
  const animations: Animation[] = []
  const from = backdrop ? Number(getComputedStyle(backdrop).opacity) : 1

  if (reduced) {
    for (const el of [backdrop, popup]) {
      if (!el) continue
      animations.push(
        el.animate([{ opacity: el === backdrop ? from : 1 }, { opacity: 0 }], {
          duration: 200,
          easing: "ease-out",
          fill: "forwards",
        })
      )
    }
    return timeline(animations)
  }

  // Shrink into the trigger that opened it; without one, drop away gently.
  const box = popup.getBoundingClientRect()
  const target = visible(trigger) ? trigger.getBoundingClientRect() : null
  const x = target
    ? target.left + target.width / 2 - (box.left + box.width / 2)
    : 0
  const y = target
    ? target.top + target.height / 2 - (box.top + box.height / 2)
    : 24
  const scale = target ? 0.14 : 0.9

  animations.push(
    popup.animate(
      [
        { transform: "translate3d(0px, 0px, 0px) scale(1)" },
        { transform: `translate3d(${x}px, ${y}px, 0px) scale(${scale})` },
      ],
      { duration: TIMING.close, easing: EASE.inOut, fill: "forwards" }
    ),
    popup.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 200,
      delay: 120,
      easing: "ease",
      fill: "forwards",
    })
  )
  if (backdrop) {
    animations.push(
      backdrop.animate([{ opacity: from }, { opacity: 0 }], {
        duration: 300,
        easing: EASE.out,
        fill: "forwards",
      })
    )
  }
  return timeline(animations)
}

function doorLayers(door: HTMLElement, embers: boolean) {
  const doc = door.ownerDocument
  const layer = (css: Partial<CSSStyleDeclaration>) => {
    const canvas = doc.createElement("canvas")
    canvas.setAttribute("aria-hidden", "true")
    Object.assign(canvas.style, { pointerEvents: "none", ...css })
    return canvas
  }
  // Over the door: above the leaf, and the inside raised over it (the door
  // is 3D, so depth decides, not z-index).
  const paper = layer({
    position: "absolute",
    inset: "0",
    width: "100%",
    height: "100%",
    transform: "translateZ(2px)",
    borderRadius: "inherit",
  })
  paper.dataset.slot = "advent-calendar-door-paper"
  door.append(paper)
  // Embers leave the door, so they get the whole viewport.
  let ember: HTMLCanvasElement | null = null
  if (embers) {
    ember = layer({
      position: "fixed",
      inset: "0",
      width: "100vw",
      height: "100dvh",
      zIndex: "10",
    })
    ember.dataset.slot = "advent-calendar-embers"
    ;(door.closest("[data-slot=advent-calendar-viewport]") ?? doc.body).append(
      ember
    )
  }
  return {
    paper,
    embers: ember,
    remove: () => {
      paper.remove()
      ember?.remove()
    },
  }
}

/** Shows a burnt leaf again at once, skipping its fade. */
export function unburnDoor(leaf: HTMLElement, instant = false) {
  if (!instant) return leaf.removeAttribute("data-burnt")
  leaf.setAttribute("data-instant", "")
  leaf.removeAttribute("data-burnt")
  requestAnimationFrame(() =>
    requestAnimationFrame(() => leaf.removeAttribute("data-instant"))
  )
}

/**
 * Burns a door's leaf away from the point it was pressed (fractions of the
 * door; the middle of its lower half for keys), uncovering what is inside.
 * The leaf's parts are hidden by `data-burnt` once the fire has caught.
 */
export function burnDoor(
  door: HTMLElement,
  leaf: HTMLElement,
  from: { x: number; y: number } | null,
  reduced: boolean
): Timeline | null {
  if (reduced) {
    leaf.setAttribute("data-burnt", "")
    return null
  }
  const layers = doorLayers(door, true)
  const x = from?.x ?? between(0.4, 0.6)
  const y = from?.y ?? between(0.6, 0.75)
  return startBurn({
    host: door,
    paper: layers.paper,
    draw: (ctx) => drawDoor(ctx, leaf),
    fires: [
      { x, y, at: 0 },
      // A second tongue catches on the far side.
      { x: x < 0.5 ? 0.9 : 0.1, y: between(0.15, 0.4), at: 0.45 },
    ],
    onStart: () => leaf.setAttribute("data-burnt", ""),
    onEnd: layers.remove,
    embers: layers.embers,
    delay: 0,
    duration: TIMING.door,
  })
}

/**
 * The burn played backwards: the hole closes in from its edges, the char
 * cools to a scorch and fades, and the leaf is whole again.
 */
export function mendDoor(
  door: HTMLElement,
  leaf: HTMLElement,
  reduced: boolean
): Timeline | null {
  if (reduced || !leaf.hasAttribute("data-burnt")) {
    unburnDoor(leaf, reduced)
    return null
  }
  const layers = doorLayers(door, false)
  const x = between(0.3, 0.7)
  return startBurn({
    host: door,
    paper: layers.paper,
    draw: (ctx) => drawDoor(ctx, leaf),
    fires: [
      { x, y: between(0.55, 0.75), at: 0 },
      { x: x < 0.5 ? 0.9 : 0.1, y: between(0.15, 0.4), at: 0.4 },
    ],
    reverse: true,
    // The copy is whole: swap the real leaf back under it, without a fade.
    onFinish: () => unburnDoor(leaf, true),
    onEnd: layers.remove,
    delay: 0,
    duration: TIMING.mend,
  })
}

/** A locked door refuses with a little shake. */
export function shake(el: HTMLElement, reduced: boolean) {
  if (reduced) return
  el.animate(
    [
      { transform: "translateX(0px)" },
      { transform: "translateX(-4px) rotate(-1.5deg)", offset: 0.2 },
      { transform: "translateX(4px) rotate(1.5deg)", offset: 0.4 },
      { transform: "translateX(-3px)", offset: 0.6 },
      { transform: "translateX(2px)", offset: 0.8 },
      { transform: "translateX(0px)" },
    ],
    { duration: 420, easing: "cubic-bezier(0.36, 0.07, 0.19, 0.97)" }
  )
}
