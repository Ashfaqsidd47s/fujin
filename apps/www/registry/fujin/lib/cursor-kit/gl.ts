/*
 * Minimal WebGL2 helpers for the GPU effects (fluid, ripple): programs, a
 * full-screen triangle, float render targets and ping-pong pairs. Every
 * resource is tracked so `dispose()` frees it all.
 */

export type Target = {
  texture: WebGLTexture
  framebuffer: WebGLFramebuffer
  width: number
  height: number
}

export type PingPong = {
  read: Target
  write: Target
  swap: () => void
}

export type Program = {
  program: WebGLProgram
  uniforms: Record<string, WebGLUniformLocation | null>
}

const VERTEX = `#version 300 es
in vec2 position;
out vec2 vUv;
void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}`

/** WebGL2 with renderable half-float targets, or null where that is missing. */
export function createGL(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: false,
    powerPreference: "high-performance",
  })
  if (!gl) return null
  if (
    !gl.getExtension("EXT_color_buffer_float") &&
    !gl.getExtension("EXT_color_buffer_half_float")
  ) {
    return null
  }

  const programs: WebGLProgram[] = []
  const shaders: WebGLShader[] = []
  const targets: Target[] = []

  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  // One triangle that covers the screen.
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader) ?? "shader")
    }
    shaders.push(shader)
    return shader
  }

  const vertex = compile(gl.VERTEX_SHADER, VERTEX)

  function program(fragment: string, names: string[]): Program {
    const p = gl!.createProgram()!
    gl!.attachShader(p, vertex)
    gl!.attachShader(p, compile(gl!.FRAGMENT_SHADER, `#version 300 es\nprecision highp float;\n${fragment}`))
    gl!.bindAttribLocation(p, 0, "position")
    gl!.linkProgram(p)
    if (!gl!.getProgramParameter(p, gl!.LINK_STATUS)) {
      throw new Error(gl!.getProgramInfoLog(p) ?? "link")
    }
    programs.push(p)
    const uniforms: Program["uniforms"] = {}
    for (const name of names) uniforms[name] = gl!.getUniformLocation(p, name)
    return { program: p, uniforms }
  }

  function target(
    width: number,
    height: number,
    format: "rgba" | "rg" | "r" = "rgba",
    filter: number = gl!.LINEAR
  ): Target {
    const [internal, base] =
      format === "rgba"
        ? [gl!.RGBA16F, gl!.RGBA]
        : format === "rg"
          ? [gl!.RG16F, gl!.RG]
          : [gl!.R16F, gl!.RED]
    const texture = gl!.createTexture()!
    gl!.bindTexture(gl!.TEXTURE_2D, texture)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, filter)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, filter)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE)
    gl!.texImage2D(gl!.TEXTURE_2D, 0, internal, width, height, 0, base, gl!.HALF_FLOAT, null)
    const framebuffer = gl!.createFramebuffer()!
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, framebuffer)
    gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT0, gl!.TEXTURE_2D, texture, 0)
    gl!.viewport(0, 0, width, height)
    gl!.clearColor(0, 0, 0, 0)
    gl!.clear(gl!.COLOR_BUFFER_BIT)
    const t = { texture, framebuffer, width, height }
    targets.push(t)
    return t
  }

  function pingPong(
    width: number,
    height: number,
    format: "rgba" | "rg" | "r" = "rgba",
    filter?: number
  ): PingPong {
    const pair = {
      read: target(width, height, format, filter),
      write: target(width, height, format, filter),
      swap() {
        const read = pair.read
        pair.read = pair.write
        pair.write = read
      },
    }
    return pair
  }

  function freeTarget(t: Target) {
    gl!.deleteTexture(t.texture)
    gl!.deleteFramebuffer(t.framebuffer)
    const index = targets.indexOf(t)
    if (index >= 0) targets.splice(index, 1)
  }

  /** Bind `texture` to texture unit `unit` and return the unit, for a sampler uniform. */
  function bind(texture: WebGLTexture, unit: number) {
    gl!.activeTexture(gl!.TEXTURE0 + unit)
    gl!.bindTexture(gl!.TEXTURE_2D, texture)
    return unit
  }

  /** Draw the full-screen triangle into `to` (or the canvas when null). */
  function draw(to: Target | null) {
    if (to) {
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, to.framebuffer)
      gl!.viewport(0, 0, to.width, to.height)
    } else {
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, null)
      gl!.viewport(0, 0, gl!.drawingBufferWidth, gl!.drawingBufferHeight)
    }
    gl!.bindBuffer(gl!.ARRAY_BUFFER, buffer)
    gl!.enableVertexAttribArray(0)
    gl!.vertexAttribPointer(0, 2, gl!.FLOAT, false, 0, 0)
    gl!.drawArrays(gl!.TRIANGLES, 0, 3)
  }

  function dispose() {
    for (const t of [...targets]) freeTarget(t)
    for (const p of programs) gl!.deleteProgram(p)
    for (const s of shaders) gl!.deleteShader(s)
    gl!.deleteBuffer(buffer)
  }

  return { gl, program, target, pingPong, freeTarget, bind, draw, dispose }
}

export type GL = NonNullable<ReturnType<typeof createGL>>
