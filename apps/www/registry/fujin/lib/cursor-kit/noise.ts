/*
 * 3D simplex noise, after Stefan Gustavson's public-domain reference.
 * Returns roughly -1..1. Seeded, so an effect looks the same on every load.
 */

const GRAD = new Float32Array([
  1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1, 0, 1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0,
  -1, 0, 1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1,
])

const F3 = 1 / 3
const G3 = 1 / 6

export function createNoise3D(seed = 1) {
  const perm = new Uint8Array(512)
  const source = new Uint8Array(256)
  for (let i = 0; i < 256; i++) source[i] = i
  let s = seed >>> 0 || 1
  for (let i = 255; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0
    const j = s % (i + 1)
    const t = source[i]!
    source[i] = source[j]!
    source[j] = t
  }
  for (let i = 0; i < 512; i++) perm[i] = source[i & 255]!

  const corner = (gi: number, x: number, y: number, z: number) => {
    let t = 0.6 - x * x - y * y - z * z
    if (t < 0) return 0
    const g = (perm[gi]! % 12) * 3
    t *= t
    return t * t * (GRAD[g]! * x + GRAD[g + 1]! * y + GRAD[g + 2]! * z)
  }

  return function noise3D(x: number, y: number, z: number) {
    const s = (x + y + z) * F3
    const i = Math.floor(x + s)
    const j = Math.floor(y + s)
    const k = Math.floor(z + s)
    const t = (i + j + k) * G3
    const x0 = x - i + t
    const y0 = y - j + t
    const z0 = z - k + t
    let i1, j1, k1, i2, j2, k2
    if (x0 >= y0) {
      if (y0 >= z0) [i1, j1, k1, i2, j2, k2] = [1, 0, 0, 1, 1, 0]
      else if (x0 >= z0) [i1, j1, k1, i2, j2, k2] = [1, 0, 0, 1, 0, 1]
      else [i1, j1, k1, i2, j2, k2] = [0, 0, 1, 1, 0, 1]
    } else if (y0 < z0) [i1, j1, k1, i2, j2, k2] = [0, 0, 1, 0, 1, 1]
    else if (x0 < z0) [i1, j1, k1, i2, j2, k2] = [0, 1, 0, 0, 1, 1]
    else [i1, j1, k1, i2, j2, k2] = [0, 1, 0, 1, 1, 0]
    const ii = i & 255
    const jj = j & 255
    const kk = k & 255
    const n =
      corner(ii + perm[jj + perm[kk]!]!, x0, y0, z0) +
      corner(
        ii + i1 + perm[jj + j1 + perm[kk + k1]!]!,
        x0 - i1 + G3,
        y0 - j1 + G3,
        z0 - k1 + G3
      ) +
      corner(
        ii + i2 + perm[jj + j2 + perm[kk + k2]!]!,
        x0 - i2 + 2 * G3,
        y0 - j2 + 2 * G3,
        z0 - k2 + 2 * G3
      ) +
      corner(
        ii + 1 + perm[jj + 1 + perm[kk + 1]!]!,
        x0 - 1 + 3 * G3,
        y0 - 1 + 3 * G3,
        z0 - 1 + 3 * G3
      )
    return 32 * n
  }
}
