"use client"

import { createGL } from "@/registry/fujin/lib/cursor-kit/gl"
import {
  useCursorCanvas,
  type CanvasEffect,
  type CanvasEffectContext,
  type CursorEffectOptions,
  type UseCursorCanvasOptions,
} from "@/registry/fujin/lib/cursor-kit/use-cursor-canvas"

/*
 * Ink in water, on the GPU: a Stable Fluids solver (Stam 1999) in WebGL2.
 * Each frame the cursor's movement is splatted into the velocity field and
 * ink is dropped where it passes; then the field is advected, curl is
 * measured and fed back (vorticity confinement keeps the small eddies
 * alive), its divergence is removed with a Jacobi pressure solve, and the
 * ink is carried along. Ink is one density channel, tinted only when drawn,
 * so dark ink on a light page works as well as light ink on a dark one.
 */

export type FluidCursorOptions = CursorEffectOptions & {
  /** How quickly the ink fades, per second. */
  fade: number
  /** Swirl kept in the flow (vorticity confinement). */
  curl: number
  /** Size of the ink drop, relative. */
  splat: number
}

const FRAG = {
  splat: `
in vec2 vUv; out vec4 color;
uniform sampler2D uTarget; uniform float aspect; uniform vec2 point; uniform vec3 value; uniform float radius;
void main() {
  vec2 p = vUv - point; p.x *= aspect;
  color = vec4(texture(uTarget, vUv).xyz + exp(-dot(p, p) / radius) * value, 1.0);
}`,
  advect: `
in vec2 vUv; out vec4 color;
uniform sampler2D uVelocity; uniform sampler2D uSource; uniform vec2 texel; uniform float dt; uniform float dissipation;
void main() {
  vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * texel;
  color = texture(uSource, coord) / (1.0 + dissipation * dt);
}`,
  curl: `
in vec2 vUv; out vec4 color;
uniform sampler2D uVelocity; uniform vec2 texel;
void main() {
  float l = texture(uVelocity, vUv - vec2(texel.x, 0)).y;
  float r = texture(uVelocity, vUv + vec2(texel.x, 0)).y;
  float t = texture(uVelocity, vUv + vec2(0, texel.y)).x;
  float b = texture(uVelocity, vUv - vec2(0, texel.y)).x;
  color = vec4(0.5 * (r - l - t + b), 0, 0, 1);
}`,
  vorticity: `
in vec2 vUv; out vec4 color;
uniform sampler2D uVelocity; uniform sampler2D uCurl; uniform vec2 texel; uniform float curl; uniform float dt;
void main() {
  float l = texture(uCurl, vUv - vec2(texel.x, 0)).x;
  float r = texture(uCurl, vUv + vec2(texel.x, 0)).x;
  float t = texture(uCurl, vUv + vec2(0, texel.y)).x;
  float b = texture(uCurl, vUv - vec2(0, texel.y)).x;
  float c = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(t) - abs(b), abs(r) - abs(l));
  force /= length(force) + 0.0001;
  force *= curl * c; force.y *= -1.0;
  vec2 velocity = texture(uVelocity, vUv).xy + force * dt;
  color = vec4(clamp(velocity, -1000.0, 1000.0), 0, 1);
}`,
  divergence: `
in vec2 vUv; out vec4 color;
uniform sampler2D uVelocity; uniform vec2 texel;
void main() {
  float l = texture(uVelocity, vUv - vec2(texel.x, 0)).x;
  float r = texture(uVelocity, vUv + vec2(texel.x, 0)).x;
  float t = texture(uVelocity, vUv + vec2(0, texel.y)).y;
  float b = texture(uVelocity, vUv - vec2(0, texel.y)).y;
  vec2 c = texture(uVelocity, vUv).xy;
  if (vUv.x - texel.x < 0.0) l = -c.x;
  if (vUv.x + texel.x > 1.0) r = -c.x;
  if (vUv.y + texel.y > 1.0) t = -c.y;
  if (vUv.y - texel.y < 0.0) b = -c.y;
  color = vec4(0.5 * (r - l + t - b), 0, 0, 1);
}`,
  scale: `
in vec2 vUv; out vec4 color;
uniform sampler2D uTexture; uniform float value;
void main() { color = value * texture(uTexture, vUv); }`,
  pressure: `
in vec2 vUv; out vec4 color;
uniform sampler2D uPressure; uniform sampler2D uDivergence; uniform vec2 texel;
void main() {
  float l = texture(uPressure, vUv - vec2(texel.x, 0)).x;
  float r = texture(uPressure, vUv + vec2(texel.x, 0)).x;
  float t = texture(uPressure, vUv + vec2(0, texel.y)).x;
  float b = texture(uPressure, vUv - vec2(0, texel.y)).x;
  float d = texture(uDivergence, vUv).x;
  color = vec4((l + r + b + t - d) * 0.25, 0, 0, 1);
}`,
  gradient: `
in vec2 vUv; out vec4 color;
uniform sampler2D uPressure; uniform sampler2D uVelocity; uniform vec2 texel;
void main() {
  float l = texture(uPressure, vUv - vec2(texel.x, 0)).x;
  float r = texture(uPressure, vUv + vec2(texel.x, 0)).x;
  float t = texture(uPressure, vUv + vec2(0, texel.y)).x;
  float b = texture(uPressure, vUv - vec2(0, texel.y)).x;
  color = vec4(texture(uVelocity, vUv).xy - vec2(r - l, t - b), 0, 1);
}`,
  display: `
in vec2 vUv; out vec4 color;
uniform sampler2D uDye; uniform vec3 tint; uniform vec2 texel;
void main() {
  float d = texture(uDye, vUv).x;
  // A soft edge light from the ink's slope reads as depth, not a flat stain.
  float dx = texture(uDye, vUv + vec2(texel.x, 0)).x - texture(uDye, vUv - vec2(texel.x, 0)).x;
  float dy = texture(uDye, vUv + vec2(0, texel.y)).x - texture(uDye, vUv - vec2(0, texel.y)).x;
  float a = (1.0 - exp(-d * 1.4)) * 0.82;
  float light = clamp(1.0 + (dx + dy) * 1.8, 0.7, 1.25);
  color = vec4(tint * a * light, a);
}`,
}

export function createFluidCursor({
  canvas,
  options,
  color,
  quality,
}: CanvasEffectContext<FluidCursorOptions>): CanvasEffect | null {
  let kit: ReturnType<typeof createGL>
  try {
    kit = createGL(canvas)
  } catch {
    return null
  }
  if (!kit) return null
  const { gl, program, pingPong, target, freeTarget, bind, draw, dispose } = kit

  const P = {
    splat: program(FRAG.splat, ["uTarget", "aspect", "point", "value", "radius"]),
    advect: program(FRAG.advect, ["uVelocity", "uSource", "texel", "dt", "dissipation"]),
    curl: program(FRAG.curl, ["uVelocity", "texel"]),
    vorticity: program(FRAG.vorticity, ["uVelocity", "uCurl", "texel", "curl", "dt"]),
    divergence: program(FRAG.divergence, ["uVelocity", "texel"]),
    scale: program(FRAG.scale, ["uTexture", "value"]),
    pressure: program(FRAG.pressure, ["uPressure", "uDivergence", "texel"]),
    gradient: program(FRAG.gradient, ["uPressure", "uVelocity", "texel"]),
    display: program(FRAG.display, ["uDye", "tint", "texel"]),
  }

  let velocity: ReturnType<typeof pingPong> | null = null
  let dye: ReturnType<typeof pingPong> | null = null
  let pressure: ReturnType<typeof pingPong> | null = null
  let divergenceT: ReturnType<typeof target> | null = null
  let curlT: ReturnType<typeof target> | null = null
  let aspect = 1
  let lastX = -1
  let lastY = -1
  let lastTaps = 0
  let quiet = 99

  const size = (base: number) => {
    const long = Math.round(base * Math.max(aspect, 1 / aspect))
    return aspect >= 1 ? [long, base] : [base, long]
  }

  const free = () => {
    for (const t of [velocity?.read, velocity?.write, dye?.read, dye?.write, pressure?.read, pressure?.write, divergenceT, curlT]) {
      if (t) freeTarget(t)
    }
  }

  const splat = (x: number, y: number, dx: number, dy: number, amount: number) => {
    if (!velocity || !dye) return
    const radius = (0.0011 * options().splat) / Math.max(1, aspect)
    gl.useProgram(P.splat.program)
    gl.uniform1i(P.splat.uniforms.uTarget!, bind(velocity.read.texture, 0))
    gl.uniform1f(P.splat.uniforms.aspect!, aspect)
    gl.uniform2f(P.splat.uniforms.point!, x, y)
    gl.uniform3f(P.splat.uniforms.value!, dx, dy, 0)
    gl.uniform1f(P.splat.uniforms.radius!, radius)
    draw(velocity.write)
    velocity.swap()
    gl.uniform1i(P.splat.uniforms.uTarget!, bind(dye.read.texture, 0))
    gl.uniform3f(P.splat.uniforms.value!, amount, 0, 0)
    gl.uniform1f(P.splat.uniforms.radius!, radius * 1.4)
    draw(dye.write)
    dye.swap()
  }

  const texel = (t: { width: number; height: number }) => [1 / t.width, 1 / t.height] as const

  const simulate = (dt: number) => {
    if (!velocity || !dye || !pressure || !divergenceT || !curlT) return
    const { curl, fade } = options()
    const vt = texel(velocity.read)
    gl.disable(gl.BLEND)

    gl.useProgram(P.curl.program)
    gl.uniform2f(P.curl.uniforms.texel!, ...vt)
    gl.uniform1i(P.curl.uniforms.uVelocity!, bind(velocity.read.texture, 0))
    draw(curlT)

    gl.useProgram(P.vorticity.program)
    gl.uniform2f(P.vorticity.uniforms.texel!, ...vt)
    gl.uniform1i(P.vorticity.uniforms.uVelocity!, bind(velocity.read.texture, 0))
    gl.uniform1i(P.vorticity.uniforms.uCurl!, bind(curlT.texture, 1))
    gl.uniform1f(P.vorticity.uniforms.curl!, curl)
    gl.uniform1f(P.vorticity.uniforms.dt!, dt)
    draw(velocity.write)
    velocity.swap()

    gl.useProgram(P.divergence.program)
    gl.uniform2f(P.divergence.uniforms.texel!, ...vt)
    gl.uniform1i(P.divergence.uniforms.uVelocity!, bind(velocity.read.texture, 0))
    draw(divergenceT)

    gl.useProgram(P.scale.program)
    gl.uniform1i(P.scale.uniforms.uTexture!, bind(pressure.read.texture, 0))
    gl.uniform1f(P.scale.uniforms.value!, 0.8)
    draw(pressure.write)
    pressure.swap()

    gl.useProgram(P.pressure.program)
    gl.uniform2f(P.pressure.uniforms.texel!, ...vt)
    gl.uniform1i(P.pressure.uniforms.uDivergence!, bind(divergenceT.texture, 0))
    const iterations = Math.round(12 + 12 * quality())
    for (let i = 0; i < iterations; i++) {
      gl.uniform1i(P.pressure.uniforms.uPressure!, bind(pressure.read.texture, 1))
      draw(pressure.write)
      pressure.swap()
    }

    gl.useProgram(P.gradient.program)
    gl.uniform2f(P.gradient.uniforms.texel!, ...vt)
    gl.uniform1i(P.gradient.uniforms.uPressure!, bind(pressure.read.texture, 0))
    gl.uniform1i(P.gradient.uniforms.uVelocity!, bind(velocity.read.texture, 1))
    draw(velocity.write)
    velocity.swap()

    gl.useProgram(P.advect.program)
    gl.uniform2f(P.advect.uniforms.texel!, ...vt)
    gl.uniform1f(P.advect.uniforms.dt!, dt)
    gl.uniform1i(P.advect.uniforms.uVelocity!, bind(velocity.read.texture, 0))
    gl.uniform1i(P.advect.uniforms.uSource!, bind(velocity.read.texture, 0))
    gl.uniform1f(P.advect.uniforms.dissipation!, 0.4)
    draw(velocity.write)
    velocity.swap()

    gl.uniform1i(P.advect.uniforms.uVelocity!, bind(velocity.read.texture, 0))
    gl.uniform1i(P.advect.uniforms.uSource!, bind(dye.read.texture, 1))
    gl.uniform1f(P.advect.uniforms.dissipation!, fade)
    draw(dye.write)
    dye.swap()
  }

  const render = () => {
    if (!dye) return
    const [r, g, b] = color()
    gl.useProgram(P.display.program)
    gl.uniform1i(P.display.uniforms.uDye!, bind(dye.read.texture, 0))
    gl.uniform3f(P.display.uniforms.tint!, r / 255, g / 255, b / 255)
    gl.uniform2f(P.display.uniforms.texel!, ...texel(dye.read))
    gl.clearColor(0, 0, 0, 0)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.clear(gl.COLOR_BUFFER_BIT)
    draw(null)
  }

  return {
    resize(width, height) {
      aspect = width / height
      free()
      const q = quality()
      const [sw, sh] = size(Math.round(96 + 64 * q))
      const [dw, dh] = size(Math.round(320 + 320 * q))
      velocity = pingPong(sw!, sh!, "rg")
      pressure = pingPong(sw!, sh!, "r", gl.NEAREST)
      divergenceT = target(sw!, sh!, "r", gl.NEAREST)
      curlT = target(sw!, sh!, "r", gl.NEAREST)
      dye = pingPong(dw!, dh!, "r")
      lastX = -1
      render()
    },
    frame({ dt, pointer, width, height }) {
      const { intensity, speed } = options()
      const step = Math.min(dt, 1 / 30) * Math.max(0.1, speed)
      if (pointer.inside) {
        const x = pointer.x / width
        const y = 1 - pointer.y / height
        if (lastX >= 0) {
          const dx = x - lastX
          const dy = y - lastY
          if (dx * dx + dy * dy > 1e-8) {
            const force = 5200 * intensity
            // Ink by distance travelled: wisps, not a flood.
            splat(x, y, dx * force * aspect, dy * force, Math.min(0.22, Math.hypot(dx * aspect, dy) * 7 * intensity + 0.012))
            quiet = 0
          }
        }
        lastX = x
        lastY = y
      } else {
        lastX = -1
      }
      // A press drops a fuller blot.
      const tap = pointer.down && pointer.inside
      if (tap && lastTaps === 0) {
        splat(pointer.x / width, 1 - pointer.y / height, 0, 0, 0.45)
        quiet = 0
      }
      lastTaps = tap ? 1 : 0
      quiet += dt
      simulate(step)
      render()
      // Ink is gone after a few seconds of quiet: sleep.
      return quiet < 6
    },
    destroy() {
      free()
      dispose()
    },
  }
}

export function useFluidCursor(options: FluidCursorOptions, config?: UseCursorCanvasOptions) {
  return useCursorCanvas(createFluidCursor, options, { touch: "follow", maxDpr: 1.5, ...config })
}
