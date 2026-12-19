/*
 * Frame-rate independent motion: the same settings feel the same at 60Hz,
 * 120Hz or a stuttering 40Hz.
 */

export const clamp = (value: number, min: number, max: number) =>
  value < min ? min : value > max ? max : value

/**
 * Exponential smoothing toward `target`. `rate` is how much of the gap
 * closes per second as a fraction of e (8 ≈ snappy, 3 ≈ lazy).
 */
export const damp = (current: number, target: number, rate: number, dt: number) =>
  target + (current - target) * Math.exp(-rate * dt)

export type Spring = { value: number; velocity: number }

export type SpringConfig = {
  /** Pull toward the target (per second squared). 170 ≈ responsive. */
  stiffness: number
  /** Drag (per second). 2·√stiffness is critically damped: no overshoot. */
  damping: number
}

export const springs = {
  /** Settles quickly with a hint of overshoot. */
  snappy: { stiffness: 220, damping: 22 },
  /** Soft and floaty. */
  gentle: { stiffness: 90, damping: 15 },
  /** No overshoot at all. */
  smooth: { stiffness: 120, damping: 2 * Math.sqrt(120) },
} satisfies Record<string, SpringConfig>

/**
 * Semi-implicit Euler step, sub-stepped so stiff springs stay stable on slow
 * frames. Mutates and returns `spring`.
 */
export function stepSpring(
  spring: Spring,
  target: number,
  { stiffness, damping }: SpringConfig,
  dt: number
) {
  const steps = Math.ceil(dt / (1 / 120))
  const h = dt / steps
  for (let i = 0; i < steps; i++) {
    const force = stiffness * (target - spring.value) - damping * spring.velocity
    spring.velocity += force * h
    spring.value += spring.velocity * h
  }
  return spring
}

/** True once a spring is close enough to stop animating. */
export const atRest = (spring: Spring, target: number, epsilon = 0.01) =>
  Math.abs(spring.velocity) < epsilon && Math.abs(target - spring.value) < epsilon

export const spring = (value = 0): Spring => ({ value, velocity: 0 })
