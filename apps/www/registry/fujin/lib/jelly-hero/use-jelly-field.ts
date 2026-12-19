"use client"

import {
  resolveColor,
  watchTheme,
  type RGB,
} from "@/registry/fujin/lib/cursor-kit/canvas"
import { createGL } from "@/registry/fujin/lib/cursor-kit/gl"
import {
  clamp,
  damp,
  spring,
  stepSpring,
  type Spring,
} from "@/registry/fujin/lib/cursor-kit/motion"
import {
  useCursorCanvas,
  type CanvasEffect,
  type CanvasEffectContext,
  type CursorEffectOptions,
} from "@/registry/fujin/lib/cursor-kit/use-cursor-canvas"

/*
 * Five see-through jellies, ray-marched in one fragment shader: a gummy
 * cube, a fluted pudding, a ring, a bean and a gumball. Each is lit like
 * real gelatin: light passing through is absorbed by how thick the jelly is
 * along the refracted ray (thin edges glow pale, the middle goes deep), a
 * wet softbox reflection and two sharp highlights sit on top, and a tinted
 * shadow floats beneath. The canvas is transparent, so the page shows
 * through the thin parts.
 *
 * Every jelly is soft-body on springs: it leans toward a nearby cursor and
 * wobbles back, jiggles when the cursor rushes past, stretches up when
 * hovered, squashes and bounces when pressed (and reports the press, so the
 * page can answer it), and pops in on load.
 */

export type JellyFieldOptions = CursorEffectOptions & {
  /** Five CSS colours, one per jelly: cube, pudding, ring, bean, ball. */
  colors: string[]
  /** A jelly was pressed: its index and where, in CSS px of the canvas. */
  onPoke?: (index: number, x: number, y: number) => void
}

const COUNT = 5

const FRAGMENT = `
uniform vec2 uRes;
uniform float uTime;
uniform vec4 uPos[5];
uniform vec4 uMotion[5];
uniform vec4 uSpin[5];
uniform vec3 uColor[5];
out vec4 outColor;

const float CAM = 6.0;
const float FOCAL = 2.0;

float gHit[5];

mat2 rot(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, s, -s, c);
}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float sdRoundBox(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}

// Each jelly in its own unit space, about -0.95..0.95.
float shape(int i, vec3 q) {
  if (i == 0) return sdRoundBox(q, vec3(0.64), 0.3);
  if (i == 1) {
    // A fluted pudding: narrowing to the top, eight soft ridges, a knob.
    float a = atan(q.z, q.x);
    float h = clamp((q.y + 0.62) / 1.1, 0.0, 1.0);
    float r = mix(0.82, 0.52, h * h) + 0.05 * cos(a * 8.0);
    vec2 d = vec2(length(q.xz) - r + 0.16, abs(q.y + 0.08) - 0.42);
    float body = min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - 0.16;
    return smin(body, length(q - vec3(0.0, 0.5, 0.0)) - 0.2, 0.14);
  }
  if (i == 2) {
    vec2 t = vec2(length(q.xy) - 0.6, q.z);
    return length(t) - 0.31;
  }
  if (i == 3) {
    // A bean: a capsule bent into a kidney.
    q.y += 0.3 * q.x * q.x - 0.1;
    vec3 pa = q - vec3(-0.5, 0.0, 0.0);
    float h = clamp(dot(pa, vec3(1.0, 0.0, 0.0)), 0.0, 1.0);
    return length(pa - vec3(h, 0.0, 0.0)) - 0.42;
  }
  return length(q) - 0.88;
}

float scaleOf(int i) {
  return uPos[i].w * max(uSpin[i].w, 0.001);
}

vec3 toLocal(int i, vec3 p) {
  vec4 m = uMotion[i];
  vec4 s = uSpin[i];
  vec3 q = (p - uPos[i].xyz) / scaleOf(i);
  // Squash about the centre, keeping the volume roughly the same.
  q.y /= 1.0 - 0.3 * m.z;
  q.xz /= 1.0 + 0.15 * m.z;
  // Lean: the top follows the cursor, the bottom stays.
  q.x -= m.x * q.y;
  q.y -= m.y * q.x;
  // Jiggle.
  q += m.w * 0.07 * sin(q.yzx * 4.0 + uTime * vec3(11.0, 13.0, 12.0));
  q.xz = rot(s.x) * q.xz;
  q.yz = rot(s.y) * q.yz;
  q.xy = rot(s.z) * q.xy;
  return q;
}

float jelly(int i, vec3 p) {
  // The squash, lean and jiggle stretch space: step carefully.
  return shape(i, toLocal(i, p)) * scaleOf(i) * 0.7;
}

vec2 map(vec3 p) {
  vec2 res = vec2(1e5, -1.0);
  for (int i = 0; i < 5; i++) {
    if (gHit[i] < 0.5) continue;
    float d = jelly(i, p);
    if (d < res.x) res = vec2(d, float(i));
  }
  return res;
}

vec3 normalAt(int i, vec3 p) {
  vec2 k = vec2(1.0, -1.0) * 0.002 * scaleOf(i);
  return normalize(
    k.xyy * jelly(i, p + k.xyy) +
    k.yyx * jelly(i, p + k.yyx) +
    k.yxy * jelly(i, p + k.yxy) +
    k.xxx * jelly(i, p + k.xxx)
  );
}

// A bright studio: a soft sky, a big softbox up left, a strip light right.
vec3 env(vec3 r) {
  vec3 c = mix(vec3(0.5, 0.48, 0.56), vec3(1.0), smoothstep(-0.5, 0.7, r.y));
  c += vec3(2.4) * smoothstep(0.9, 0.95, dot(r, normalize(vec3(-0.55, 0.65, 0.55))));
  c += vec3(1.3) * smoothstep(0.972, 0.99, dot(r, normalize(vec3(0.85, 0.1, 0.5))));
  return c;
}

vec4 shade(int i, vec3 p, vec3 rd) {
  vec3 n = normalAt(i, p);
  vec3 v = -rd;
  vec3 base = uColor[i];
  float s = scaleOf(i);
  vec3 l = normalize(vec3(-0.5, 0.8, 0.6));
  float nv = clamp(dot(n, v), 0.0, 1.0);

  // How much jelly the light crosses: march the refracted ray to the far side.
  // Grazing edges step a little way in first, so neighbours agree.
  vec3 rr = refract(rd, n, 1.0 / 1.35);
  float th = 0.04 * s;
  for (int k = 0; k < 22; k++) {
    float d = -jelly(i, p + rr * th);
    if (d < 0.004 * s && th > 0.12 * s) break;
    th += max(d, 0.04 * s);
  }
  float thick = clamp(th / (1.9 * s), 0.0, 1.2);

  // Light through gelatin: pale and bright where thin, rich where thick,
  // never muddy (the squared colour keeps its hue, the lift keeps it lit).
  float thin = exp(-2.6 * thick);
  vec3 deep = base * base * 1.5 + base * 0.2;
  vec3 pale = mix(base, vec3(1.0), 0.4) * 1.05;
  vec3 body = mix(deep, pale, thin) * (0.8 + 0.35 * smoothstep(-0.4, 0.8, rr.y));
  // Light pooling in the bottom rim, the way gummies glow.
  float pool = smoothstep(0.1, 0.9, -n.y * 0.75 + (1.0 - nv) * 0.5);
  body += base * pool * 0.6;
  // Soft wrap lighting so the form reads.
  float wrap = clamp(dot(n, l) * 0.5 + 0.5, 0.0, 1.0);
  body *= 0.72 + 0.4 * wrap;

  // A wet surface: fresnel reflections and two crisp highlights.
  float fre = 0.04 + 0.96 * pow(1.0 - nv, 4.0);
  vec3 refl = env(reflect(rd, n));
  vec3 h1 = normalize(l + v);
  vec3 h2 = normalize(normalize(vec3(0.8, -0.2, 0.6)) + v);
  float spec = pow(clamp(dot(n, h1), 0.0, 1.0), 160.0) * 2.2;
  spec += pow(clamp(dot(n, h2), 0.0, 1.0), 70.0) * 0.45;

  vec3 col = body * (1.0 - fre) + refl * fre * 0.75;
  float alpha = mix(0.6, 0.95, smoothstep(0.05, 0.85, thick));
  alpha = max(alpha, fre * 0.9);
  col = col * alpha + vec3(spec);
  alpha = clamp(alpha + spec, 0.0, 1.0);
  return vec4(col, alpha);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec3 ro = vec3(0.0, 0.0, CAM);
  vec3 rd = normalize(vec3(uv, -FOCAL));

  // Tinted shadows floating under each jelly.
  vec4 under = vec4(0.0);
  float t0 = 1e9;
  float t1 = -1.0;
  for (int i = 0; i < 5; i++) {
    vec3 c = uPos[i].xyz;
    float s = scaleOf(i);
    float proj = FOCAL / (CAM - c.z);
    vec2 sp = vec2(c.x, c.y - s * 1.3) * proj;
    vec2 d = (uv - sp) / (vec2(0.95, 0.24) * s * proj);
    float a = exp(-dot(d, d) * 2.2) * 0.2 * uSpin[i].w;
    under += (1.0 - under.a) * vec4(uColor[i] * 0.55 * a, a);

    // Which jellies this ray could touch.
    vec3 oc = ro - c;
    float r = s * 1.4;
    float b = dot(oc, rd);
    float h = b * b - dot(oc, oc) + r * r;
    gHit[i] = 0.0;
    if (h > 0.0) {
      h = sqrt(h);
      t0 = min(t0, -b - h);
      t1 = max(t1, -b + h);
      gHit[i] = 1.0;
    }
  }
  if (t1 < 0.0) {
    outColor = under;
    return;
  }

  float pixel = 1.5 / (uRes.y * FOCAL);
  float t = max(t0, 0.0);
  float id = -1.0;
  float closest = 1e9;
  float tClosest = t;
  for (int k = 0; k < 110; k++) {
    vec2 m = map(ro + rd * t);
    float ratio = m.x / t;
    if (ratio < closest) {
      closest = ratio;
      tClosest = t;
    }
    // A hit once the surface is within a fraction of this pixel: rays that
    // skim an edge then land the same way as their neighbours.
    if (ratio < 0.2 * pixel) {
      id = m.y;
      break;
    }
    t += m.x;
    if (t > t1) break;
  }

  vec4 col = vec4(0.0);
  if (id > -0.5) {
    col = shade(int(id), ro + rd * t, rd);
  } else if (closest < pixel) {
    // Partly covered: shade where the ray grazed it.
    vec3 p = ro + rd * tClosest;
    int j = int(map(p).y);
    // Shade on the surface itself, not in the air beside it.
    p -= normalAt(j, p) * jelly(j, p) / 0.7;
    col = shade(j, p, rd) * (1.0 - smoothstep(0.2 * pixel, pixel, closest));
  }
  col.rgb = pow(max(col.rgb, 0.0), vec3(1.0 / 2.2));
  col.rgb = min(col.rgb, vec3(col.a));
  outColor = col + (1.0 - col.a) * under;
}`

const UNIFORMS = ["uRes", "uTime", "uPos", "uMotion", "uSpin", "uColor"]

/*
 * Where each jelly sits (fractions of the canvas, from the top left), how
 * big (world units; the canvas is 3 tall), how it is turned and how fast it
 * turns. Wide canvases keep the middle free for copy; narrow ones keep the
 * jellies to the top and bottom.
 */
type Place = { fx: number; fy: number; size: number; yaw: number; pitch: number; roll: number; spin: number }

const WIDE: Place[] = [
  { fx: 0.13, fy: 0.27, size: 0.4, yaw: 0.6, pitch: 0.45, roll: 0.2, spin: 0.22 },
  { fx: 0.87, fy: 0.7, size: 0.48, yaw: 0, pitch: 0.3, roll: -0.1, spin: 0.14 },
  { fx: 0.85, fy: 0.2, size: 0.33, yaw: 0.5, pitch: 0.35, roll: 0.3, spin: 0.3 },
  { fx: 0.15, fy: 0.78, size: 0.33, yaw: -0.3, pitch: 0.2, roll: -0.35, spin: 0.18 },
  { fx: 0.7, fy: 0.1, size: 0.15, yaw: 0, pitch: 0, roll: 0, spin: 0 },
]

const TALL: Place[] = [
  { fx: 0.16, fy: 0.08, size: 0.24, yaw: 0.6, pitch: 0.45, roll: 0.2, spin: 0.22 },
  { fx: 0.82, fy: 0.91, size: 0.3, yaw: 0, pitch: 0.3, roll: -0.1, spin: 0.14 },
  { fx: 0.84, fy: 0.07, size: 0.2, yaw: 0.5, pitch: 0.35, roll: 0.3, spin: 0.3 },
  { fx: 0.2, fy: 0.92, size: 0.22, yaw: -0.3, pitch: 0.2, roll: -0.35, spin: 0.18 },
  { fx: 0.52, fy: 0.96, size: 0.08, yaw: 0, pitch: 0, roll: 0, spin: 0 },
]

/* sRGB 0-255 to linear 0-1, for lighting. */
const linear = ([r, g, b]: RGB) =>
  [r, g, b].map((c) => (c / 255) ** 2.2) as [number, number, number]

type Body = {
  leanX: Spring
  leanY: Spring
  squash: Spring
  pop: Spring
  wobble: number
}

/* Wobbly: lots of overshoot, like set gelatin. */
const LEAN = { stiffness: 130, damping: 6 }
const SQUASH = { stiffness: 210, damping: 7 }
const POP = { stiffness: 150, damping: 10 }

function createJellyField({
  canvas,
  options,
}: CanvasEffectContext<JellyFieldOptions>): CanvasEffect | null {
  const glx = createGL(canvas)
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

  const colors = new Float32Array(COUNT * 3)
  let source = ""
  const refresh = () => {
    const list = options().colors
    source = list.join("|")
    for (let i = 0; i < COUNT; i++) {
      colors.set(linear(resolveColor(canvas, list[i % list.length] ?? "gray")), i * 3)
    }
  }
  refresh()
  const unwatch = watchTheme(refresh)

  const bodies: Body[] = Array.from({ length: COUNT }, () => ({
    leanX: spring(),
    leanY: spring(),
    squash: spring(),
    pop: spring(),
    wobble: 0,
  }))
  const pos = new Float32Array(COUNT * 4)
  const motion = new Float32Array(COUNT * 4)
  const spin = new Float32Array(COUNT * 4)
  let time = 0
  let wasDown = false

  function layout(width: number, height: number) {
    const aspect = width / height
    const places = aspect < 1.1 ? TALL : WIDE
    // Narrower wide canvases: smaller jellies, nudged toward the edges.
    const fit = aspect < 1.1 ? 1 : clamp(aspect / 1.75, 0.72, 1.08)
    return places.map((place) => ({
      ...place,
      x: (place.fx - 0.5) * aspect * 3,
      y: (0.5 - place.fy) * 3,
      size: place.size * fit,
    }))
  }

  function render(width: number, height: number, still: boolean) {
    if (options().colors.join("|") !== source) refresh()
    const places = layout(width, height)
    places.forEach((place, i) => {
      const body = bodies[i]!
      const bob = still ? 0 : Math.sin(time * 1.1 + i * 1.7) * 0.05
      const breathe = still ? 0 : Math.sin(time * 2.1 + i * 2.3) * 0.035
      pos.set([place.x, place.y + bob, 0, place.size], i * 4)
      motion.set(
        still
          ? [0, 0, 0, 0]
          : [body.leanX.value, body.leanY.value, body.squash.value + breathe, body.wobble],
        i * 4
      )
      spin.set(
        [
          place.yaw + (still ? 0 : time * place.spin),
          place.pitch,
          place.roll,
          still ? 1 : Math.max(0, body.pop.value),
        ],
        i * 4
      )
    })
    gl.useProgram(shader.program)
    gl.uniform2f(u.uRes!, canvas.width, canvas.height)
    gl.uniform1f(u.uTime!, time)
    gl.uniform4fv(u.uPos!, pos)
    gl.uniform4fv(u.uMotion!, motion)
    gl.uniform4fv(u.uSpin!, spin)
    gl.uniform3fv(u.uColor!, colors)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    draw(null)
  }

  return {
    resize() {},
    frame({ dt, pointer, width, height }) {
      const o = options()
      time += dt * o.speed
      const k = o.intensity
      const pxPerUnit = height / 3
      const pressed = pointer.down && !wasDown && pointer.inside
      wasDown = pointer.down
      const rush = Math.hypot(pointer.vx, pointer.vy)

      layout(width, height).forEach((place, i) => {
        const body = bodies[i]!
        // Pop in, one after another.
        stepSpring(body.pop, time > 0.15 + i * 0.12 ? 1 : 0, POP, dt)

        const cx = place.fx * width
        const cy = place.fy * height
        const radius = place.size * 0.95 * pxPerUnit
        const dx = pointer.x - cx
        const dy = pointer.y - cy
        const dist = Math.hypot(dx, dy)
        const near = pointer.inside ? clamp(1 - dist / (radius * 2.6), 0, 1) : 0
        const over = pointer.inside && dist < radius

        // Lean toward the cursor, then wobble back when it goes.
        const reach = near * near * 0.32 * k
        const nx = dist > 1 ? dx / dist : 0
        const ny = dist > 1 ? dy / dist : 0
        stepSpring(body.leanX, nx * reach, LEAN, dt)
        stepSpring(body.leanY, -ny * reach * 0.6, LEAN, dt)
        // A cursor rushing past shoves it and sets it jiggling.
        if (near > 0) {
          body.leanX.velocity += pointer.vx * near * dt * 0.0035 * k
          body.wobble = Math.max(body.wobble, clamp(rush / 2600, 0, 0.7) * near * k)
        }

        // Hovered: it stretches up a touch. Pressed: a big squash and bounce.
        if (pressed && over) {
          o.onPoke?.(i, pointer.x, pointer.y)
          body.squash.velocity += 9 * k
          body.wobble = Math.max(body.wobble, 0.9 * k)
          bodies.forEach((other, j) => {
            if (j !== i) other.wobble = Math.max(other.wobble, 0.18 * k)
          })
        }
        stepSpring(body.squash, over ? -0.12 * k : 0, SQUASH, dt)
        body.wobble = damp(body.wobble, 0, 2.4, dt)
      })

      render(width, height, false)
      return true
    },
    still(width, height) {
      render(width, height, true)
    },
    destroy() {
      unwatch()
      dispose()
    },
  }
}

export type UseJellyFieldOptions = Partial<JellyFieldOptions> & {
  /** Off: no canvas work at all. */
  enabled?: boolean
}

/* Mixed in oklch so the hues travel round the wheel and stay saturated. */
export const JELLY_COLORS = [
  "color-mix(in oklch, var(--destructive) 88%, white)",
  "color-mix(in oklch, color-mix(in oklch, var(--success) 45%, var(--warning)) 85%, white)",
  "var(--info)",
  "color-mix(in oklch, var(--warning) 62%, var(--destructive))",
  "color-mix(in oklch, var(--info) 45%, var(--destructive))",
]

export function useJellyField({
  colors = JELLY_COLORS,
  intensity = 1,
  speed = 1,
  onPoke,
  enabled = true,
}: UseJellyFieldOptions = {}) {
  return useCursorCanvas(
    createJellyField,
    { color: colors[0] ?? "gray", colors, intensity, speed, onPoke },
    { enabled, touch: "tap", maxDpr: 1.5 }
  )
}
