"use client"

import {
  resolveColor,
  watchTheme,
  type RGB,
} from "@/registry/fujin/lib/cursor-kit/canvas"
import { createGL } from "@/registry/fujin/lib/cursor-kit/gl"
import { damp } from "@/registry/fujin/lib/cursor-kit/motion"
import {
  useCursorCanvas,
  type CanvasEffect,
  type CanvasEffectContext,
  type CursorEffectOptions,
} from "@/registry/fujin/lib/cursor-kit/use-cursor-canvas"

/*
 * A living topographic map, drawn on the GPU: a domain-warped noise height
 * field, drifting slowly, with anti-aliased contour lines (every fifth one an
 * index line), a sensor sweep that passes over it, and a hill that rises
 * under the cursor so the lines ring round it. Lines fade where the copy
 * sits. The canvas is transparent: the section's own background shows
 * through, so the theme sets the paper.
 *
 * An element marked `data-terrain-probe` beside the canvas follows the
 * cursor; its `[data-lat]` and `[data-lng]` children get map coordinates.
 */

export type TerrainFieldOptions = CursorEffectOptions & {
  /** Index contours, the sweep and the glow round the cursor. */
  accent: string
  /** Contour lines across the height range. 8-40. */
  density: number
  /** Where the copy sits, 0-1 across and down; lines fade there. */
  focus: readonly [number, number]
}

const FRAGMENT = `
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPointer;
uniform float uHover;
uniform float uIntensity;
uniform float uDensity;
uniform float uDpr;
uniform vec2 uFocus;
uniform vec3 uLine;
uniform vec3 uAccent;
out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  mat2 turn = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    value += amp * noise(p);
    p = turn * p * 2.03 + 17.1;
    amp *= 0.5;
  }
  return value;
}

// 1 on a contour of f, px wide, anti-aliased.
float contour(float f, float px) {
  float w = max(fwidth(f), 1e-4);
  float d = abs(fract(f - 0.5) - 0.5) / w;
  return 1.0 - smoothstep(px * 0.5 - 0.5, px * 0.5 + 0.5, d);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = frag / uRes;
  vec2 p = (frag - 0.5 * uRes) / uRes.y * 2.4;
  float t = uTime;

  vec2 warp = vec2(
    fbm(p * 0.6 + vec2(t * 0.030, 0.0)),
    fbm(p * 0.6 + vec2(4.1, t * 0.025))
  );
  float h = fbm(p * 0.75 + warp * 1.3 + vec2(t * 0.012, -t * 0.008));

  vec2 m = (uPointer - 0.5 * uRes) / uRes.y * 2.4;
  float d = length(p - m);
  float near = exp(-d * d * 3.0) * uHover;
  h += near * 0.2 * uIntensity;

  float f = h * uDensity;
  float minor = contour(f, 1.0 * uDpr);
  float index = contour(f / 5.0, 1.9 * uDpr);

  // A sensor sweep that passes down the map now and then.
  // (x * x, not pow: pow of a negative is undefined, NaN on some GPUs.)
  float band = (uv.y - (1.15 - fract(t * 0.05) * 1.3)) * 9.0;
  float sweep = exp(-band * band);

  float glow = clamp(near * 1.4 + sweep * 0.6, 0.0, 1.0);
  float alpha = minor * 0.3 + index * 0.55;
  alpha *= 1.0 + glow * 1.6;
  // Peaks get a faint wash.
  alpha += smoothstep(0.62, 0.85, h) * 0.05;

  // Quiet where the copy sits, and toward the edges.
  vec2 k = (uv - uFocus) * vec2(1.5, 2.4);
  alpha *= mix(0.22, 1.0, smoothstep(0.18, 0.8, length(k)));
  alpha *= smoothstep(0.0, 0.08, uv.x) * (1.0 - smoothstep(0.92, 1.0, uv.x));

  vec3 color = mix(uLine, uAccent, clamp(index * 0.55 + glow, 0.0, 1.0));
  alpha = clamp(alpha, 0.0, 1.0);
  outColor = vec4(color * alpha, alpha);
}`

const UNIFORMS = [
  "uRes",
  "uTime",
  "uPointer",
  "uHover",
  "uIntensity",
  "uDensity",
  "uDpr",
  "uFocus",
  "uLine",
  "uAccent",
]

const toVec = ([r, g, b]: RGB) => [r / 255, g / 255, b / 255] as const

function createTerrain({
  canvas,
  options,
  color,
}: CanvasEffectContext<TerrainFieldOptions>): CanvasEffect | null {
  let glx: ReturnType<typeof createGL> = null
  try {
    glx = createGL(canvas)
  } catch {
    return null
  }
  if (!glx) return null
  const { gl, program, draw, dispose } = glx
  let shader: ReturnType<typeof program>
  try {
    shader = program(FRAGMENT, UNIFORMS)
  } catch {
    dispose()
    return null
  }
  const u = shader.uniforms

  const probe = canvas.parentElement?.querySelector<HTMLElement>(
    ":scope > [data-terrain-probe]"
  )
  const lat = probe?.querySelector<HTMLElement>("[data-lat]")
  const lng = probe?.querySelector<HTMLElement>("[data-lng]")

  let accentSource = ""
  let accent: RGB = [0, 0, 0]
  const refreshAccent = () => {
    accentSource = options().accent
    accent = resolveColor(canvas, accentSource)
  }
  refreshAccent()
  const unwatch = watchTheme(refreshAccent)

  let dpr = 1
  let time = 0
  let hover = 0
  let px = 0
  let py = 0

  function render(height: number) {
    const o = options()
    if (o.accent !== accentSource) refreshAccent()
    gl.useProgram(shader.program)
    gl.uniform2f(u.uRes!, canvas.width, canvas.height)
    gl.uniform1f(u.uTime!, time)
    // Shader space is y-up, in device pixels.
    gl.uniform2f(u.uPointer!, px * dpr, (height - py) * dpr)
    gl.uniform1f(u.uHover!, hover)
    gl.uniform1f(u.uIntensity!, o.intensity)
    gl.uniform1f(u.uDensity!, o.density)
    gl.uniform1f(u.uDpr!, dpr)
    gl.uniform2f(u.uFocus!, o.focus[0], 1 - o.focus[1])
    gl.uniform3f(u.uLine!, ...toVec(color()))
    gl.uniform3f(u.uAccent!, ...toVec(accent))
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    draw(null)
  }

  return {
    resize(width, height, ratio) {
      dpr = ratio
      if (!px && !py) {
        px = width / 2
        py = height / 2
      }
    },
    frame({ dt, pointer, width, height }) {
      const o = options()
      time += dt * o.speed
      const inside = pointer.inside
      if (inside) {
        px = damp(px, pointer.x, 10, dt)
        py = damp(py, pointer.y, 10, dt)
      }
      hover = damp(hover, inside ? 1 : 0, 3.5, dt)
      render(height)

      if (probe) {
        probe.style.opacity = hover.toFixed(3)
        probe.style.translate = `${px.toFixed(1)}px ${py.toFixed(1)}px`
        if (lat && lng && hover > 0.01) {
          lat.textContent = `${(46.62 - (py / height) * 0.42).toFixed(4)}° N`
          lng.textContent = `${(7.94 + (px / width) * 0.61).toFixed(4)}° E`
        }
      }
      // Still when nothing drifts and the cursor has gone.
      return o.speed > 0 || hover > 0.002
    },
    still(_width, height) {
      hover = 0
      render(height)
    },
    destroy() {
      unwatch()
      if (probe) {
        probe.style.opacity = ""
        probe.style.translate = ""
      }
      dispose()
    },
  }
}

export type UseTerrainFieldOptions = Partial<TerrainFieldOptions> & {
  /** Off: no canvas work at all. */
  enabled?: boolean
}

export function useTerrainField({
  color = "color-mix(in oklab, var(--success) 45%, var(--foreground))",
  accent = "var(--success)",
  intensity = 1,
  speed = 1,
  density = 22,
  focus = [0.5, 0.42],
  enabled = true,
}: UseTerrainFieldOptions = {}) {
  return useCursorCanvas(
    createTerrain,
    { color, accent, intensity, speed, density, focus },
    { enabled, touch: "off", maxDpr: 2 }
  )
}
