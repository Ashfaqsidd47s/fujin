/**
 * The motion behind `laptop-film`, on the Web Animations API: no CSS to add.
 *
 * Keys are found by `data-slot="laptop-film-key"` and carry `data-far`: 0
 * beside Enter, 1 at the other end of the keyboard. The Enter key's top is
 * `data-slot="laptop-film-enter-cap"`. Colours are read from the rendered
 * parts, so the theme decides them.
 */

const canAnimate = (el: Element) => typeof el.animate === "function"

const keysOf = (root: Element) =>
  Array.from(root.querySelectorAll<SVGElement>('[data-slot="laptop-film-key"]'))

const far = (key: Element) => Number((key as SVGElement).dataset.far ?? 0)

/** The colour the lights come on in: the Enter key's own. */
const lightOf = (root: Element) => {
  const cap = root.querySelector('[data-slot="laptop-film-enter-cap"]')
  return cap ? getComputedStyle(cap).fill : "currentColor"
}

/**
 * Every 7s the lights run along the keys toward Enter, and Enter dips, as if
 * calling. Returns a function that stops it.
 */
export function playKeyboardCall(root: HTMLElement) {
  if (!canAnimate(root)) return () => {}
  const light = lightOf(root)
  const running = keysOf(root).map((key) => {
    const base = getComputedStyle(key).fill
    return key.animate(
      [
        { fill: base },
        { offset: 0.03, fill: light },
        { offset: 0.09, fill: base },
        { fill: base },
      ],
      { duration: 7000, delay: 2000 + (1 - far(key)) * 900, iterations: Infinity }
    )
  })
  const cap = root.querySelector('[data-slot="laptop-film-enter-top"]')
  if (cap) {
    running.push(
      cap.animate(
        [
          { transform: "none" },
          { offset: 0.025, transform: "translateY(6px)" },
          { offset: 0.06, transform: "none" },
          { transform: "none" },
        ],
        // Added to the hover and press styles rather than replacing them.
        { duration: 7000, delay: 2950, iterations: Infinity, composite: "add" }
      )
    )
  }
  return () => running.forEach((a) => a.cancel())
}

/** Enter is pressed: the lights run out from it. Resolves when they are done. */
export function playKeyLights(root: HTMLElement): Promise<void> {
  if (!canAnimate(root)) return Promise.resolve()
  const light = lightOf(root)
  const all = keysOf(root).map((key) => {
    const base = getComputedStyle(key).fill
    return key.animate(
      [{ fill: base }, { offset: 0.35, fill: light }, { fill: base }],
      { duration: 450, delay: far(key) * 450, easing: "ease-out" }
    ).finished
  })
  return Promise.all(all).then(
    () => undefined,
    () => undefined
  )
}

/**
 * The screen grows until it fills the window. `sheet` is a fixed, full-window
 * element (a popover); it is clipped to the screen's rectangle and opened
 * out. Its first child is clipped a line's width smaller, so the screen keeps
 * its outline as it grows.
 */
export function growScreen(
  sheet: HTMLElement,
  from: DOMRect,
  duration = 700
): Promise<void> {
  if (!canAnimate(sheet)) return Promise.resolve()
  const { clientWidth: w, clientHeight: h } = document.documentElement
  const grow = (el: Element, line: number) =>
    el.animate(
      [
        {
          clipPath: `inset(${from.top + line}px ${w - from.right + line}px ${h - from.bottom + line}px ${from.left + line}px round 10px)`,
        },
        {
          offset: 0.9,
          clipPath: `inset(${line}px ${line}px ${line}px ${line}px round 10px)`,
        },
        { clipPath: "inset(0px 0px 0px 0px round 0px)" },
      ],
      { duration, easing: "cubic-bezier(0.7, 0, 0.2, 1)" }
    ).finished
  const all = [grow(sheet, 0)]
  if (sheet.firstElementChild) all.push(grow(sheet.firstElementChild, 4))
  return Promise.all(all).then(
    () => undefined,
    () => undefined
  )
}

/** Something bumped the table: the laptop jumps. */
export function playHop(parts: Element[]) {
  for (const el of parts) {
    if (!canAnimate(el)) continue
    el.animate(
      [
        { transform: "none" },
        { offset: 0.35, transform: "translateY(-16px)" },
        { offset: 0.65, transform: "translateY(0)" },
        { offset: 0.8, transform: "translateY(-4px)" },
        { transform: "none" },
      ],
      { duration: 750, easing: "ease-out" }
    )
  }
}
