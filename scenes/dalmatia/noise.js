import * as THREE from 'three'

const { lerp } = THREE.MathUtils

/**
 * A smooth noise of `x, z`, from 0 to 1, its features about a unit apart: a hash of the lattice, eased between. The
 * same `x, z` always give the same value, so the karst is the same each time it is driven.
 */
export function noise(x, z) {
  // an integer hash of the lattice point, from 0 to 1; many times faster than one of sines
  const hash = (i, j) => {
    let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0
    h = Math.imul(h ^ h >>> 13, 1274126177)
    return ((h ^ h >>> 16) >>> 0) / 4294967296
  }
  const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz)
  return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v)
}

/** Noise of three octaves, the largest patches `size` metres across. */
export const patches = (x, z, size) => (noise(x / size, z / size) * 4 + noise(x / size * 2.3, z / size * 2.3) * 2
  + noise(x / size * 5.1, z / size * 5.1)) / 7
