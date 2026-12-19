"use client"

import { rgba } from "@/registry/fujin/lib/cursor-kit/canvas"
import { createGL } from "@/registry/fujin/lib/cursor-kit/gl"
import {
  useCursorCanvas,
  type CanvasEffect,
  type CanvasEffectContext,
  type CursorEffectOptions,
  type UseCursorCanvasOptions,
} from "@/registry/fujin/lib/cursor-kit/use-cursor-canvas"

/*
 * Water on the GPU: a height field stepped with the classic two-buffer
 * wave equation (each cell becomes the average of its neighbours, minus
 * where it was, a little damped). Moving the cursor trails small wakes,
 * pressing drops a stone. The surface's slope refracts a backdrop (your
 * image, or a hairline grid / dot pattern in the effect's colour) and
 * catches a soft specular light, so the ripples read as glass-clear water,
 * not as rings drawn on top.
 */

export type RippleCursorOptions = CursorEffectOptions & {
  /** An image to show through the water. Same-origin or CORS-enabled. */
  src?: string
  /** What shows through the water when there is no `src`. */
  backdrop: "grid" | "dots" | "none"
  /** How long ripples last: 0.9 dies fast, 0.995 rings on. */
  damping: number
  /** Size of the wake and the stone, relative. */
  drop: number
}

const STEP = `
in vec2 vUv; out vec4 color;
uniform sampler2D uState; uniform vec2 texel; uniform float damping;
void main() {
  vec2 s = texture(uState, vUv).rg;
  float sum = texture(uState, vUv - vec2(texel.x, 0)).r + texture(uState, vUv + vec2(texel.x, 0)).r
            + texture(uState, vUv - vec2(0, texel.y)).r + texture(uState, vUv + vec2(0, texel.y)).r;
  float next = (sum * 0.5 - s.g) * damping;
  color = vec4(next, s.r, 0, 1);
}`

const DROP = `
in vec2 vUv; out vec4 color;
uniform sampler2D uState; uniform vec2 point; uniform float radius; uniform float strength; uniform float aspect;
void main() {
  vec2 s = texture(uState, vUv).rg;
  vec2 p = vUv - point; p.x *= aspect;
  float d = length(p) / radius;
  float bump = d < 1.0 ? (cos(d * 3.14159265) * 0.5 + 0.5) * strength : 0.0;
  color = vec4(s.r + bump, s.g, 0, 1);
}`

const DISPLAY = `
in vec2 vUv; out vec4 color;
uniform sampler2D uState; uniform sampler2D uBackdrop; uniform vec2 texel; uniform vec3 tint; uniform float hasBackdrop; uniform float aspect;
void main() {
  float l = texture(uState, vUv - vec2(texel.x, 0)).r;
  float r = texture(uState, vUv + vec2(texel.x, 0)).r;
  float b = texture(uState, vUv - vec2(0, texel.y)).r;
  float t = texture(uState, vUv + vec2(0, texel.y)).r;
  vec2 slope = vec2(r - l, t - b);
  vec3 normal = normalize(vec3(-slope * 9.0, 1.0));
  // Refraction: look at the backdrop through the tilted surface.
  vec2 uv = vUv + slope * vec2(1.0, aspect) * 0.9;
  vec4 back = texture(uBackdrop, vec2(uv.x, 1.0 - uv.y)) * hasBackdrop;
  // A soft key light from the top left, and a fainter shadow side.
  vec3 light = normalize(vec3(-0.45, 0.55, 0.7));
  float lit = dot(normal, light) - light.z;
  float spec = pow(max(0.0, dot(reflect(-light, normal), vec3(0, 0, 1))), 60.0);
  float glint = clamp(max(0.0, lit) * 2.2 + spec * 0.9, 0.0, 1.0);
  float shade = clamp(-lit * 1.4, 0.0, 0.5);
  // Premultiplied: backdrop, then light on top, then the shadow side.
  vec4 c = back;
  c = vec4(tint * glint + c.rgb * (1.0 - glint), glint + c.a * (1.0 - glint));
  c = vec4(c.rgb * (1.0 - shade), shade + c.a * (1.0 - shade));
  color = c;
}`

export function createRippleCursor({
  canvas,
  options,
  color,
  quality,
}: CanvasEffectContext<RippleCursorOptions>): CanvasEffect | null {
  let kit: ReturnType<typeof createGL>
  try {
    kit = createGL(canvas)
  } catch {
    return null
  }
  if (!kit) return null
  const { gl, program, pingPong, freeTarget, bind, draw, dispose } = kit

  const step = program(STEP, ["uState", "texel", "damping"])
  const drop = program(DROP, ["uState", "point", "radius", "strength", "aspect"])
  const display = program(DISPLAY, ["uState", "uBackdrop", "texel", "tint", "hasBackdrop", "aspect"])

  const backdrop = gl.createTexture()!
  let state: ReturnType<typeof pingPong> | null = null
  let aspect = 1
  let cssWidth = 1
  let cssHeight = 1
  let dpr = 1
  let hasBackdrop = 0
  let backdropKey = ""
  let image: HTMLImageElement | null = null
  let lastX = -1
  let lastY = -1
  let wasDown = false
  let quiet = 99
  let carry = 0

  const upload = (source: TexImageSource) => {
    gl.bindTexture(gl.TEXTURE_2D, backdrop)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  }

  // The backdrop: an image cropped to cover, or a pattern in the effect's colour.
  const paintBackdrop = () => {
    const { src, backdrop: kind } = options()
    const rgb = color()
    const key = `${src ?? ""}|${kind}|${rgb.join(",")}|${cssWidth}x${cssHeight}`
    if (key === backdropKey) return
    backdropKey = key
    const w = Math.round(cssWidth * dpr)
    const h = Math.round(cssHeight * dpr)
    const surface = document.createElement("canvas")
    surface.width = w
    surface.height = h
    const ctx = surface.getContext("2d")!
    if (src) {
      if (!image || image.dataset.src !== src) {
        image = new Image()
        image.crossOrigin = "anonymous"
        image.dataset.src = src
        image.onload = () => {
          backdropKey = ""
          paintBackdrop()
          render()
        }
        image.src = src
      }
      if (image.complete && image.naturalWidth) {
        const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight)
        const iw = image.naturalWidth * scale
        const ih = image.naturalHeight * scale
        ctx.drawImage(image, (w - iw) / 2, (h - ih) / 2, iw, ih)
      }
    } else if (kind !== "none") {
      const gap = 28 * dpr
      ctx.fillStyle = ctx.strokeStyle = rgba(rgb, kind === "grid" ? 0.16 : 0.32)
      ctx.lineWidth = Math.max(1, dpr * 0.75)
      ctx.beginPath()
      for (let x = (w % gap) / 2; x < w; x += gap) {
        for (let y = (h % gap) / 2; y < h; y += gap) {
          if (kind === "dots") {
            ctx.moveTo(x + 1.1 * dpr, y)
            ctx.arc(x, y, 1.1 * dpr, 0, Math.PI * 2)
          }
        }
        if (kind === "grid") {
          ctx.moveTo(x, 0)
          ctx.lineTo(x, h)
        }
      }
      if (kind === "grid") {
        for (let y = (h % gap) / 2; y < h; y += gap) {
          ctx.moveTo(0, y)
          ctx.lineTo(w, y)
        }
        ctx.stroke()
      } else ctx.fill()
    }
    hasBackdrop = src || kind !== "none" ? 1 : 0
    upload(surface)
  }

  const splash = (x: number, y: number, radius: number, strength: number) => {
    if (!state) return
    gl.useProgram(drop.program)
    gl.uniform1i(drop.uniforms.uState!, bind(state.read.texture, 0))
    gl.uniform2f(drop.uniforms.point!, x, y)
    gl.uniform1f(drop.uniforms.radius!, radius)
    gl.uniform1f(drop.uniforms.strength!, strength)
    gl.uniform1f(drop.uniforms.aspect!, aspect)
    draw(state.write)
    state.swap()
    quiet = 0
  }

  const render = () => {
    if (!state) return
    paintBackdrop()
    const [r, g, b] = color()
    gl.useProgram(display.program)
    gl.uniform1i(display.uniforms.uState!, bind(state.read.texture, 0))
    gl.uniform1i(display.uniforms.uBackdrop!, bind(backdrop, 1))
    gl.uniform2f(display.uniforms.texel!, 1 / state.read.width, 1 / state.read.height)
    gl.uniform3f(display.uniforms.tint!, r / 255, g / 255, b / 255)
    gl.uniform1f(display.uniforms.hasBackdrop!, hasBackdrop)
    gl.uniform1f(display.uniforms.aspect!, aspect)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    draw(null)
  }

  return {
    resize(width, height, ratio) {
      cssWidth = width
      cssHeight = height
      dpr = ratio
      aspect = width / height
      if (state) {
        freeTarget(state.read)
        freeTarget(state.write)
      }
      // About one cell per 2-3 CSS px: fine ripples, cheap steps.
      const cell = 2 + (1 - quality()) * 2
      state = pingPong(Math.max(32, Math.round(width / cell)), Math.max(32, Math.round(height / cell)), "rg")
      backdropKey = ""
      render()
    },
    still: () => render(),
    frame({ dt, pointer, width, height }) {
      if (!state) return false
      const { intensity, speed, damping, drop: size } = options()
      const radius = (0.018 * size) / Math.max(1, aspect)
      if (pointer.inside) {
        const x = pointer.x / width
        const y = 1 - pointer.y / height
        if (lastX >= 0) {
          const moved = Math.hypot((x - lastX) * aspect, y - lastY)
          if (moved > 0.002) splash(x, y, radius, Math.min(0.1, moved * 2.6) * intensity)
        }
        lastX = x
        lastY = y
        if (pointer.down && !wasDown) splash(x, y, radius * 2.6, -0.35 * intensity)
      } else lastX = -1
      wasDown = pointer.down && pointer.inside

      // Two wave steps per 60th of a second, whatever the frame rate.
      carry += dt * 120 * Math.max(0.1, speed)
      const steps = Math.min(6, Math.floor(carry))
      carry -= steps
      gl.useProgram(step.program)
      gl.uniform2f(step.uniforms.texel!, 1 / state.read.width, 1 / state.read.height)
      gl.uniform1f(step.uniforms.damping!, Math.min(0.999, Math.max(0.8, damping)))
      for (let i = 0; i < steps; i++) {
        gl.uniform1i(step.uniforms.uState!, bind(state.read.texture, 0))
        draw(state.write)
        state.swap()
      }
      render()
      quiet += dt
      return quiet < 8
    },
    destroy() {
      if (image) image.onload = null
      gl.deleteTexture(backdrop)
      dispose()
    },
  }
}

export function useRippleCursor(options: RippleCursorOptions, config?: UseCursorCanvasOptions) {
  return useCursorCanvas(createRippleCursor, options, { touch: "follow", maxDpr: 1.5, ...config })
}
