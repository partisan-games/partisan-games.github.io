import { clamp } from '/core/utils/math.js'

const mix = (a, b, factor) => a + (b - a) * factor

/** An integer hash of the lattice point `i, j`, from 0 to 1; many times faster than one of sines. */
export function hash(i, j) {
  let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0
  h = Math.imul(h ^ h >>> 13, 1274126177)
  return ((h ^ h >>> 16) >>> 0) / 4294967296
}

/**
 * A smooth noise of `x, z`, from 0 to 1, its features about a unit apart: a hash of the lattice, eased between. The
 * same `x, z` always give the same value, so the land is the same each time.
 */
export function noise(x, z) {
  const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz)
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v)
}

/** Noise of three octaves, the largest patches `size` metres across. */
export const patches = (x, z, size) => (noise(x / size, z / size) * 4 + noise(x / size * 2.3, z / size * 2.3) * 2
  + noise(x / size * 5.1, z / size * 5.1)) / 7

/**
 * How much of a meadow at `x`, `z` is, for `kind` 0, grass dried by the autumn and, for `kind` 1, bare earth: 0 to 1,
 * in large uneven patches of crossed waves, so the field is not the same all over.
 */
export function meadowCover(x, z, kind) {
  const [a, b, c] = [[.071, .023, .089], [.053, .061, .043]][kind]
  const wave = Math.sin(x * a + z * b + kind * 2.3) + Math.sin(z * c - x * .037 + 1.7 + kind)
    + .6 * Math.sin((x - z * kind) * .19)
  return clamp((wave - (kind ? .9 : .4)) / 1.2, 0, 1)
}
