"use client"

import {
  resolveColor,
  watchTheme,
  type RGB,
} from "@/registry/fujin/lib/cursor-kit/canvas"
import { createGL } from "@/registry/fujin/lib/cursor-kit/gl"
import {
  clamp,
  spring,
  springs,
  stepSpring,
} from "@/registry/fujin/lib/cursor-kit/motion"
import {
  useCursorCanvas,
  type CanvasEffect,
  type CanvasEffectContext,
  type CursorEffectOptions,
} from "@/registry/fujin/lib/cursor-kit/use-cursor-canvas"

/*
 * A glossy vinyl-toy head, ray-marched in one fragment shader: signed
 * distance shapes for the head, ears, nose, hair, bun, eyes, neck, hoodie
 * and two chrome hoop earrings, lit by a key light, a coloured rim light and
 * a soft studio box for the reflections. Edges are anti-aliased from the
 * ray's closest approach, so the canvas stays transparent around it.
 *
 * The head turns toward the cursor on springs, its eyes look a little
 * further, the hoops swing when it turns, it blinks on its own clock, bobs
 * while idle, and squashes when pressed.
 */

export type ToonHeadOptions = CursorEffectOptions & {
  hair: string
  metal: string
  rim: string
  cloth: string
}

const FRAGMENT = `
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uTurn;
uniform vec2 uLook;
uniform float uSquash;
uniform float uSwing;
uniform float uBlink;
uniform float uBob;
uniform vec3 uSkin;
uniform vec3 uHair;
uniform vec3 uMetal;
uniform vec3 uRim;
uniform vec3 uCloth;
out vec4 outColor;

mat2 rot(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, s, -s, c);
}

float sdEllipsoid(vec3 p, vec3 r) {
  float k0 = length(p / r);
  float k1 = length(p / (r * r));
  return k0 * (k0 - 1.0) / k1;
}

// A ring standing in the xy plane.
float sdRing(vec3 p, float R, float r) {
  vec2 q = vec2(length(p.xy) - R, p.z);
  return length(q) - r;
}

float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a;
  vec3 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float smax(float a, float b, float k) {
  return -smin(-a, -b, k);
}

const vec3 PIVOT = vec3(0.0, -0.6, 0.0);
const vec3 HEAD = vec3(0.0, 0.85, 0.0);

// World point to the head's own space (centred on the head).
vec3 toHead(vec3 p) {
  vec3 q = p - PIVOT;
  q.y -= uBob;
  q.xz = rot(uTurn.x) * q.xz;
  q.yz = rot(uTurn.y) * q.yz;
  q -= HEAD;
  // Squash: shorter and wider, about the chin.
  q.y = (q.y + 0.9) / (1.0 - 0.14 * uSquash) - 0.9;
  q.xz /= 1.0 + 0.09 * uSquash;
  return q;
}

// 1 skin, 2 hair, 3 eye, 4 metal, 5 cloth
vec2 map(vec3 p) {
  vec3 b = p;
  b.xz = rot(uTurn.x * 0.3) * b.xz;
  float cloth = sdEllipsoid(b - vec3(0.0, -1.62, -0.05), vec3(1.3, 0.66, 0.78));
  cloth = smin(cloth, length(vec2(length(b.xz) - 0.38, b.y + 1.02)) - 0.12, 0.1);
  float neck = sdCapsule(b, vec3(0.0, -1.2, 0.0), vec3(0.0, -0.45, 0.0), 0.3);

  vec3 h = toHead(p);
  float skin = sdEllipsoid(h, vec3(1.0, 0.94, 0.9));
  vec3 e = vec3(abs(h.x), h.y, h.z) - vec3(0.97, -0.07, 0.0);
  skin = smin(skin, sdEllipsoid(e, vec3(0.15, 0.21, 0.11)), 0.06);
  skin = smin(skin, length(h - vec3(0.0, -0.15, 0.9)) - 0.085, 0.05);
  skin = min(smin(skin, neck, 0.12), neck);

  // Hair: a shell over the head, cut along a hairline with a wavy fringe.
  float line = h.y - (0.0 + 0.47 * h.z) - 0.03 * sin(h.x * 8.0 + 1.0);
  float hair = smax(sdEllipsoid(h - vec3(0.0, 0.03, -0.03), vec3(1.035, 0.98, 0.94)), -line, 0.11);
  hair = smin(hair, length(h - vec3(0.0, 1.08, -0.2)) - 0.36, 0.12);

  vec3 ec = vec3(abs(h.x) - 0.37, h.y + 0.02, h.z - 0.72);
  float eye = sdEllipsoid(ec, vec3(0.21, max(0.245 * (1.0 - uBlink), 0.012), 0.16));

  // Hoops, hanging from the lobes and swinging the same way.
  float side = sign(h.x);
  vec3 a = vec3(abs(h.x) - 1.0, h.y + 0.26, h.z - 0.02);
  a.xy = rot(uSwing * side) * a.xy;
  a.y += 0.22;
  a.xz = rot(0.95) * a.xz;
  float hoop = sdRing(a, 0.21, 0.032);

  vec2 res = vec2(skin, 1.0);
  if (hair < res.x) res = vec2(hair, 2.0);
  if (eye < res.x) res = vec2(eye, 3.0);
  if (hoop < res.x) res = vec2(hoop, 4.0);
  if (cloth < res.x) res = vec2(cloth, 5.0);
  return res;
}

vec3 normalAt(vec3 p) {
  const vec2 k = vec2(1.0, -1.0) * 0.0015;
  return normalize(
    k.xyy * map(p + k.xyy).x +
    k.yyx * map(p + k.yyx).x +
    k.yxy * map(p + k.yxy).x +
    k.xxx * map(p + k.xxx).x
  );
}

// A dark studio with a soft box up and to the left.
vec3 studio(vec3 r) {
  vec3 c = mix(vec3(0.015), vec3(0.22), smoothstep(-0.4, 0.9, r.y));
  c += vec3(1.6) * smoothstep(0.86, 0.95, dot(r, normalize(vec3(-0.5, 0.65, 0.6))));
  c += uRim * 1.2 * smoothstep(0.7, 0.95, dot(r, normalize(vec3(0.9, 0.2, -0.3))));
  return c;
}

vec3 shade(vec3 p, vec3 rd, float id) {
  vec3 n = normalAt(p);
  vec3 v = -rd;
  vec3 l = normalize(vec3(-0.55, 0.75, 0.65));
  vec3 r = reflect(rd, n);
  float wrap = clamp(dot(n, l) * 0.5 + 0.5, 0.0, 1.0);
  float dif = clamp(dot(n, l), 0.0, 1.0);
  float spec = pow(clamp(dot(r, l), 0.0, 1.0), 48.0);
  float fre = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 3.0);
  float rim = pow(clamp(dot(n, normalize(vec3(0.85, 0.25, -0.5))), 0.0, 1.0), 2.0);
  float ao = 0.55 + 0.45 * clamp(map(p + n * 0.14).x / 0.14, 0.0, 1.0);
  vec3 h = toHead(p);
  vec3 col;

  if (id < 1.5) {
    vec3 base = uSkin;
    // Cheeks, a smile and brows, painted on.
    vec2 ch = vec2(abs(h.x) - 0.55, h.y + 0.24);
    base = mix(base, uRim * 1.1, 0.55 * smoothstep(0.2, 0.0, length(ch)) * step(0.4, h.z));
    float smile = abs(length(h.xy - vec2(0.0, 0.08)) - 0.44);
    float mouth = (1.0 - smoothstep(0.022, 0.034, smile)) * step(h.y, -0.24) * step(abs(h.x), 0.22) * step(0.5, h.z);
    float brow = abs(length(vec2(abs(h.x) - 0.37, h.y + 0.02)) - 0.37);
    float brows = (1.0 - smoothstep(0.02, 0.032, brow)) * step(0.3, h.y) * step(abs(abs(h.x) - 0.37), 0.14) * step(0.5, h.z);
    base = mix(base, uHair, max(mouth, brows));
    col = base * (0.18 + 0.9 * wrap * wrap) + base * 0.06;
    col += vec3(spec) * 0.5 + studio(r) * 0.08 * (1.0 - max(mouth, brows));
    col += uRim * fre * 0.8;
  } else if (id < 2.5) {
    col = uHair * (0.4 + 0.6 * dif) + vec3(spec) * 0.6 + studio(r) * 0.22 + uRim * fre * 0.5;
  } else if (id < 3.5) {
    vec3 ec = vec3(h.x - sign(h.x) * 0.37, h.y + 0.02, h.z - 0.72);
    float look = dot(normalize(ec), normalize(vec3(uLook, 1.0)));
    vec3 eye = mix(vec3(0.92), uRim * 0.5, smoothstep(0.78, 0.8, look));
    eye = mix(eye, vec3(0.01), smoothstep(0.86, 0.88, look));
    col = eye * (0.35 + 0.7 * wrap) + vec3(pow(clamp(dot(r, l), 0.0, 1.0), 200.0)) * 2.0 + studio(r) * 0.12;
  } else if (id < 4.5) {
    col = studio(r) * uMetal * 1.3 + vec3(spec) * 1.5 + fre * 0.3;
  } else {
    col = uCloth * (0.25 + 0.6 * wrap) + vec3(spec) * 0.08 + uRim * fre * 0.45;
  }
  if (id < 2.5 || id > 4.5) col += uRim * rim * 0.45;
  return col * ao;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec3 ro = vec3(0.0, 0.05, 5.0);
  float focal = 1.42;
  vec3 rd = normalize(vec3(uv, -focal));
  rd.yz = rot(-0.02) * rd.yz;
  float pixel = 1.6 / (uRes.y * focal);

  float t = 0.0;
  float id = -1.0;
  float closest = 1e9;
  float tClosest = 0.0;
  for (int i = 0; i < 90; i++) {
    vec3 p = ro + rd * t;
    vec2 m = map(p);
    float ratio = m.x / max(t, 1e-3);
    if (ratio < closest) {
      closest = ratio;
      tClosest = t;
    }
    if (m.x < 0.0008 * t) {
      id = m.y;
      break;
    }
    t += m.x * 0.9;
    if (t > 9.0) break;
  }

  vec3 col = vec3(0.0);
  float alpha = 0.0;
  if (id > 0.0) {
    col = shade(ro + rd * t, rd, id);
    alpha = 1.0;
  } else if (closest < pixel) {
    // Partly covered: shade where the ray grazed it.
    vec3 p = ro + rd * tClosest;
    col = shade(p, rd, map(p).y);
    alpha = 1.0 - smoothstep(0.0, pixel, closest);
  }
  col = pow(col, vec3(1.0 / 2.2));
  outColor = vec4(col * alpha, alpha);
}`

const UNIFORMS = [
  "uRes",
  "uTime",
  "uTurn",
  "uLook",
  "uSquash",
  "uSwing",
  "uBlink",
  "uBob",
  "uSkin",
  "uHair",
  "uMetal",
  "uRim",
  "uCloth",
]

/* sRGB 0-255 to linear 0-1, for lighting. */
const linear = ([r, g, b]: RGB) =>
  [r, g, b].map((c) => (c / 255) ** 2.2) as [number, number, number]

const between = (min: number, max: number) => min + Math.random() * (max - min)

function createToonHead({
  canvas,
  options,
  color,
}: CanvasEffectContext<ToonHeadOptions>): CanvasEffect | null {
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

  let palette = { hair: [0, 0, 0], metal: [0, 0, 0], rim: [0, 0, 0], cloth: [0, 0, 0] } as Record<
    "hair" | "metal" | "rim" | "cloth",
    [number, number, number]
  >
  let source = ""
  const refresh = () => {
    const o = options()
    source = [o.hair, o.metal, o.rim, o.cloth].join("|")
    palette = {
      hair: linear(resolveColor(canvas, o.hair)),
      metal: linear(resolveColor(canvas, o.metal)),
      rim: linear(resolveColor(canvas, o.rim)),
      cloth: linear(resolveColor(canvas, o.cloth)),
    }
  }
  refresh()
  const unwatch = watchTheme(refresh)

  const yaw = spring()
  const pitch = spring()
  const lookX = spring()
  const lookY = spring()
  const swing = spring()
  const squash = spring()
  let lastYaw = 0
  let wasDown = false
  let time = 0
  let nextBlink = between(1.2, 3)
  let blinkStart = -1

  function render(blink: number, bob: number) {
    const o = options()
    if ([o.hair, o.metal, o.rim, o.cloth].join("|") !== source) refresh()
    gl.useProgram(shader.program)
    gl.uniform2f(u.uRes!, canvas.width, canvas.height)
    gl.uniform1f(u.uTime!, time)
    gl.uniform2f(u.uTurn!, yaw.value, pitch.value)
    gl.uniform2f(u.uLook!, lookX.value, lookY.value)
    gl.uniform1f(u.uSquash!, squash.value)
    gl.uniform1f(u.uSwing!, swing.value)
    gl.uniform1f(u.uBlink!, blink)
    gl.uniform1f(u.uBob!, bob)
    gl.uniform3f(u.uSkin!, ...linear(color()))
    gl.uniform3f(u.uHair!, ...palette.hair)
    gl.uniform3f(u.uMetal!, ...palette.metal)
    gl.uniform3f(u.uRim!, ...palette.rim)
    gl.uniform3f(u.uCloth!, ...palette.cloth)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    draw(null)
  }

  return {
    resize() {},
    frame({ dt, pointer, width, height }) {
      const o = options()
      time += dt * o.speed

      // Where to look: the cursor anywhere near, or a slow idle glance.
      const nx = pointer.inside ? clamp((pointer.x / width) * 2 - 1, -1.2, 1.2) : Math.sin(time * 0.45) * 0.25
      const ny = pointer.inside ? clamp((pointer.y / height) * 2 - 0.9, -1.4, 1.4) : 0
      const k = o.intensity
      stepSpring(yaw, nx * 0.42 * k, springs.gentle, dt)
      stepSpring(pitch, ny * 0.3 * k, springs.gentle, dt)
      stepSpring(lookX, clamp(nx * 0.4, -0.45, 0.45), springs.snappy, dt)
      stepSpring(lookY, clamp(-ny * 0.35, -0.4, 0.4), springs.snappy, dt)

      // Hoops lag behind the turn, then settle.
      const turnSpeed = dt > 0 ? (yaw.value - lastYaw) / dt : 0
      lastYaw = yaw.value
      stepSpring(swing, clamp(-turnSpeed * 0.5, -0.7, 0.7), { stiffness: 40, damping: 3 }, dt)

      // A press on the head squashes it.
      const over = pointer.x >= 0 && pointer.y >= 0 && pointer.x <= width && pointer.y <= height
      if (pointer.down && !wasDown && pointer.inside && over) squash.velocity += 9
      wasDown = pointer.down
      stepSpring(squash, 0, { stiffness: 260, damping: 9 }, dt)

      // Blinks, now and then a double.
      nextBlink -= dt
      if (nextBlink <= 0) {
        blinkStart = time
        nextBlink = Math.random() < 0.2 ? 0.25 : between(2.4, 5)
      }
      const since = (time - blinkStart) / 0.16
      const blink = blinkStart >= 0 && since < 1 ? Math.sin(since * Math.PI) : 0

      render(blink, Math.sin(time * 1.3) * 0.05)
      return true
    },
    still() {
      render(0, 0)
    },
    destroy() {
      unwatch()
      dispose()
    },
  }
}

export type UseToonHeadOptions = Partial<ToonHeadOptions> & {
  /** Off: no canvas work at all. */
  enabled?: boolean
}

export function useToonHead({
  color = "color-mix(in oklab, var(--chart-4) 58%, var(--destructive))",
  hair = "color-mix(in oklab, var(--chart-4) 12%, black)",
  metal = "color-mix(in oklab, var(--muted-foreground) 40%, white)",
  rim = "color-mix(in oklab, var(--chart-4) 70%, white)",
  cloth = "color-mix(in oklab, var(--chart-4) 8%, color-mix(in oklab, white 17%, black))",
  intensity = 1,
  speed = 1,
  enabled = true,
}: UseToonHeadOptions = {}) {
  return useCursorCanvas(
    createToonHead,
    { color, hair, metal, rim, cloth, intensity, speed },
    // The whole hero steers the head, not just its box.
    { enabled, touch: "tap", margin: 600, maxDpr: 1.5 }
  )
}
