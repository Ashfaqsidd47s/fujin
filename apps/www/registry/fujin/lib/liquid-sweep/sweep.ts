/*
 * A wave of colour that opens as a ring from a button and leaves the changed
 * page behind it. The page is two pictures held by a view transition: the new
 * one is cut to a circle that grows with the ring, and both lean a little
 * towards the button first. Without view transitions, or with reduced motion,
 * the page just changes. After the sweep of
 * github.com/bilalgursen/liquid-glass (MIT).
 */

const RUN = 1500
const EASE = "cubic-bezier(0.45, 0.05, 0.35, 1)"

const CSS = `
::view-transition { pointer-events: none; background: var(--background); }
::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) {
  animation: none; mix-blend-mode: normal;
}
::view-transition-group(liquid-wave) { z-index: 1; }
::view-transition-group(liquid-source) { z-index: 2; }
::view-transition-old(liquid-source) { display: none; }`

const VERTEX = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`

const FRAGMENT = `
precision highp float;
uniform vec2 size;    // the canvas, px
uniform vec2 at;      // where the ring opens, px from the top left
uniform float radius; // px
uniform float wake;   // how far the colour trails, px
uniform float alpha;
uniform vec3 colors[4]; // back to front

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) - at;
  float turn = atan(p.y, p.x);
  // Not quite a circle: the front rolls as it runs.
  float roll = sin(turn * 3.0 + radius * 0.006) + 0.6 * sin(turn * 5.0 - radius * 0.009);
  float behind = radius + roll * min(radius * 0.012, 7.0) - length(p);
  float back = clamp(behind / wake, 0.0, 1.0);

  // A thin pale line, the brightest colour right behind it, then the deep one.
  vec3 color = mix(colors[3], colors[2], smoothstep(3.0, 22.0, behind));
  color = mix(color, colors[1], smoothstep(16.0, 34.0 + wake * 0.14, behind));
  color = mix(color, colors[0], smoothstep(0.3, 0.85, back));
  float body = smoothstep(-2.0, 3.0, behind) * pow(1.0 - back, 1.45);
  float halo = behind < 0.0 ? 0.35 * exp(behind / (wake * 0.05)) : 0.0;
  float a = max(body * 0.94, halo) * alpha;
  gl_FragColor = vec4(color * a, a);
}`

/** Any CSS colours as rgb from 0 to 1. `host` resolves its variables. */
function readColors(host: HTMLElement, colors: readonly string[]) {
  const probe = document.createElement("span")
  const pixel = document.createElement("canvas").getContext("2d", { willReadFrequently: true })
  if (!pixel) return null
  host.append(probe)
  const rgb = colors.flatMap((color) => {
    probe.style.color = color
    pixel.fillStyle = getComputedStyle(probe).color
    pixel.fillRect(0, 0, 1, 1)
    return [...pixel.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((v) => v / 255)
  })
  probe.remove()
  return rgb
}

/** The ring on its own canvas, or null where there is no WebGL. */
function createWave(x: number, y: number, rgb: number[] | null) {
  const canvas = document.createElement("canvas")
  const gl = rgb && canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false })
  if (!gl) return null
  // Soft colour needs no more than one pixel per pixel.
  canvas.width = innerWidth
  canvas.height = innerHeight
  gl.viewport(0, 0, canvas.width, canvas.height)
  canvas.setAttribute("aria-hidden", "true")
  canvas.style.cssText =
    "position:fixed;inset:0;width:100vw;height:100vh;z-index:2147483647;pointer-events:none;view-transition-name:liquid-wave"

  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, "p")
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)
  const uniform = (name: string) => gl.getUniformLocation(program, name)
  gl.uniform2f(uniform("size"), canvas.width, canvas.height)
  gl.uniform2f(uniform("at"), x, y)
  gl.uniform3fv(uniform("colors"), rgb)
  const radius = uniform("radius")
  const wake = uniform("wake")
  const alpha = uniform("alpha")

  return {
    canvas,
    draw(front: number, trail: number, opacity: number) {
      gl.uniform1f(radius, front)
      gl.uniform1f(wake, trail)
      gl.uniform1f(alpha, opacity)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    stop() {
      canvas.remove()
      gl.getExtension("WEBGL_lose_context")?.loseContext()
    },
  }
}

const SHADES = [
  "color-mix(in oklab, currentcolor 72%, black)",
  "currentcolor",
  "color-mix(in oklab, currentcolor 62%, white)",
  "color-mix(in oklab, currentcolor 18%, white)",
]

export type SweepOptions = {
  /** Four CSS colours, from the back of the wave to its front. Defaults to shades of the button. */
  colors?: readonly [string, string, string, string]
  /**
   * Changes the page behind the wave. The new page has to be there when it
   * returns or resolves: wrap state updates in `flushSync`. Always called.
   */
  change: () => void | Promise<void>
}

/** Turns the page behind a ring of colour that opens from `button`. */
export async function sweepFrom(button: HTMLElement, { colors, change }: SweepOptions) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  if (still || document.hidden || !("startViewTransition" in document)) {
    await change()
    return
  }

  const box = button.getBoundingClientRect()
  const x = box.left + box.width / 2
  const y = box.top + box.height / 2
  const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  const trail = Math.max(280, reach * 0.55)
  // The whole wake has to leave the screen.
  const travel = reach + trail
  const fill = getComputedStyle(button).backgroundColor
  const wave = createWave(
    x,
    y,
    readColors(button, colors ?? SHADES.map((shade) => shade.replace("currentcolor", fill)))
  )

  const style = document.createElement("style")
  style.textContent = CSS
  document.head.append(style)
  // The ring comes out from under the button, which stays in front.
  button.style.setProperty("view-transition-name", "liquid-source")
  let frame = 0
  const inputs = ["pointerdown", "wheel", "keydown"] as const
  const transition = document.startViewTransition(async () => {
    await change()
    if (wave) document.body.append(wave.canvas)
  })
  // The page is wanted: stop at once.
  const skip = () => transition.skipTransition()
  for (const type of inputs) addEventListener(type, skip, { passive: true })

  try {
    await transition.ready
    const root = document.documentElement
    const timing = { duration: RUN, fill: "both" as const }
    const origin = `${x}px ${y}px`
    root.animate(
      [
        { transform: "scale(1)", transformOrigin: origin, easing: "cubic-bezier(0.3, 0, 0.3, 1)" },
        { transform: "scale(0.972)", transformOrigin: origin, offset: 0.26, easing: "cubic-bezier(0.3, 0, 0.2, 1)" },
        { transform: "scale(1)", transformOrigin: origin, offset: 0.9 },
        { transform: "scale(1)", transformOrigin: origin },
      ],
      { ...timing, pseudoElement: "::view-transition-group(root)" }
    )
    const front = root.animate(
      { clipPath: [`circle(0px at ${origin})`, `circle(${travel}px at ${origin})`] },
      { ...timing, easing: EASE, pseudoElement: "::view-transition-new(root)" }
    )
    const draw = () => {
      // Read from the cut itself, so the ring always covers its edge.
      const progress = front.effect?.getComputedTiming().progress ?? 1
      const radius = progress * travel
      wave?.draw(radius, Math.min(trail, 60 + radius * 0.7), 1 - Math.max(0, progress - 0.8) / 0.2)
      frame = requestAnimationFrame(draw)
    }
    draw()
    await transition.finished
  } catch {
    // Skipped, or the browser would not play it.
  } finally {
    cancelAnimationFrame(frame)
    for (const type of inputs) removeEventListener(type, skip)
    button.style.removeProperty("view-transition-name")
    style.remove()
    wave?.stop()
  }
  // What `change` threw belongs to the caller.
  await transition.updateCallbackDone
}
