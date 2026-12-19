/*
 * A requestAnimationFrame loop that only runs when it is worth running:
 * while its element is on screen and the tab is visible. `dt` is in seconds
 * and clamped, so a stalled frame never makes a simulation jump.
 */

export type Frame = {
  /** Seconds since the last frame, clamped to 1/20. */
  dt: number
  /** Seconds since the loop started (paused time excluded). */
  time: number
}

export type Loop = {
  /** Ask for frames. The loop still waits while off screen or hidden. */
  start: () => void
  /** Stop asking for frames. */
  stop: () => void
  readonly running: boolean
  destroy: () => void
}

const MAX_DT = 1 / 20

export function createLoop(
  element: Element,
  tick: (frame: Frame) => void
): Loop {
  let wanted = false
  let onScreen = false
  let frameId = 0
  let last = 0
  let time = 0

  const step = (now: number) => {
    frameId = 0
    const dt = last ? Math.min(MAX_DT, (now - last) / 1000) : 1 / 60
    last = now
    time += dt
    tick({ dt, time })
    schedule()
  }

  const schedule = () => {
    if (frameId || !wanted || !onScreen || document.hidden) {
      if (!wanted || !onScreen || document.hidden) last = 0
      return
    }
    frameId = requestAnimationFrame(step)
  }

  const halt = () => {
    if (frameId) cancelAnimationFrame(frameId)
    frameId = 0
    last = 0
  }

  const observer = new IntersectionObserver(([entry]) => {
    onScreen = !!entry?.isIntersecting
    if (onScreen) schedule()
    else halt()
  })
  observer.observe(element)

  const onVisibility = () => (document.hidden ? halt() : schedule())
  document.addEventListener("visibilitychange", onVisibility)

  return {
    start() {
      wanted = true
      schedule()
    },
    stop() {
      wanted = false
      halt()
    },
    get running() {
      return wanted
    },
    destroy() {
      wanted = false
      halt()
      observer.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
    },
  }
}
