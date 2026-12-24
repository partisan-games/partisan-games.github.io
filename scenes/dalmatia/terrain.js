import * as THREE from 'three'
import { noise, patches } from '/core/utils/noise.js'
import { road } from './road.js'

const { clamp, smoothstep } = THREE.MathUtils

/** The karst before the road is cut into it, its height in metres at `x, z`: long ridges, hills on them, hummocks. */
export const landHeight = (x, z) =>
  22 * patches(x + 1000, z, 260) + 6 * patches(x, z + 500, 60) + 1.2 * noise(x / 9, z / 9)

/**
 * The squares the land is laid in, `size` metres a side, sampled a metre apart for the wheels and every `drawn` metres
 * for the eye; there are only those within `reach` metres of the road (owner), and the haze hides where they end.
 */
export const tiles = { size: 128, drawn: 4, reach: 150 }

/**
 * The hills on either side of the road, up to `height` metres above the land along it, rising from `from` metres off
 * its middle to their full height at `to`, so that the road runs up a karst valley (owner).
 */
const valley = { from: 35, to: 150, height: 68 }
const hills = (x, z) => valley.height * (.3 + .48 * patches(x - 3000, z + 2000, 220)
  + .22 * patches(x + 600, z - 300, 48))
  + 7 * (1 - Math.abs(2 * noise(x / 19, z / 25) - 1))
/** The metres between the road's points and between the samples of the distance to them that the hills rise with. */
const far = 8

/** Metres beside the road's middle kept flat across, and over which the cut ground then blends back into the land. */
const flat = road.width / 2 + 1, blend = 10
/** The side in metres of the squares the road's points are sorted into, to find the nearest quickly. */
const cell = 8

/**
 * The karst with the road of `curve` carved in: along it the land cut and filled to a profile no steeper than
 * `road.grade`, halfway between the land cut from above and filled from below; from a crest at the start the road
 * falls at the grade for `road.downhill` metres (owner). `height(x, z)` is the ground there, `roadDistance(x, z)` the
 * metres to the road's middle, Infinity when farther than the carving reaches.
 */
export function carvedGround(curve) {
  const points = curve.getSpacedPoints(Math.ceil(curve.getLength()))
  const rise = road.grade * curve.getLength() / (points.length - 1)
  const land = points.map(({ x, z }) => landHeight(x, z))
  // the lowest and highest heights no steeper than the grade above and below the land, a pass each way
  const cut = [...land], fill = [...land]
  for (let i = 1; i < land.length; i++) {
    cut[i] = Math.min(cut[i], cut[i - 1] + rise)
    fill[i] = Math.max(fill[i], fill[i - 1] - rise)
  }
  for (let i = land.length - 2; i >= 0; i--) {
    cut[i] = Math.min(cut[i], cut[i + 1] + rise)
    fill[i] = Math.max(fill[i], fill[i + 1] - rise)
  }
  const level = cut.map((low, i) => (low + fill[i]) / 2)
  // the higher of two profiles no steeper than the grade is no steeper either
  const crest = level[0] + rise * road.downhill
  const profile = level.map((h, i) => Math.max(h, crest - rise * i))

  const offRoad = distanceTo(curve.getSpacedPoints(Math.ceil(curve.getLength() / far)))

  const cells = new Map()
  const key = (i, j) => i * 100003 + j
  points.forEach(({ x, z }, i) => {
    const at = key(Math.floor(x / cell), Math.floor(z / cell))
    if (!cells.has(at)) cells.set(at, [])
    cells.get(at).push(i)
  })
  const reach = flat + blend, around = Math.ceil(reach / cell)
  /** The nearest of the road's points to `x, z` within `reach`, and how far it is. */
  function nearest(x, z) {
    let distance = Infinity, index = -1
    const ci = Math.floor(x / cell), cj = Math.floor(z / cell)
    for (let i = ci - around; i <= ci + around; i++) for (let j = cj - around; j <= cj + around; j++)
      for (const k of cells.get(key(i, j)) ?? []) {
        const d = Math.hypot(points[k].x - x, points[k].z - z)
        if (d < distance) [distance, index] = [d, k]
      }
    return distance < reach ? { distance, index } : { distance: Infinity, index }
  }

  return {
    roadDistance: (x, z) => nearest(x, z).distance,
    height(x, z) {
      const { distance, index } = nearest(x, z)
      const distanceOff = offRoad(x, z)
      const rising = smoothstep(distanceOff, valley.from, valley.to)
      const crags = smoothstep(distanceOff, 12, 35)
        * (2.8 * noise(x / 8, z / 11) + 1.8 * noise(x / 4.5 + 100, z / 6))
      const ground = landHeight(x, z) + rising * hills(x, z) + crags
      if (distance === Infinity) return ground
      const keep = smoothstep(clamp((distance - flat) / blend, 0, 1), 0, 1)
      return profile[index] * (1 - keep) + ground * keep
    },
  }
}

/**
 * The distance from `x, z` to the nearest of `points`, read from a grid of them `far` metres apart over the land along
 * them; past the grid, the distance at which the hills are full.
 */
function distanceTo(points) {
  const margin = tiles.reach + tiles.size
  const left = Math.min(...points.map(p => p.x)) - margin, top = Math.min(...points.map(p => p.z)) - margin
  const columns = Math.ceil((Math.max(...points.map(p => p.x)) + margin - left) / far) + 1
  const rows = Math.ceil((Math.max(...points.map(p => p.z)) + margin - top) / far) + 1
  const grid = new Float32Array(columns * rows)
  for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
    const x = left + column * far, z = top + row * far
    let nearest = Infinity
    for (const p of points) nearest = Math.min(nearest, (p.x - x) ** 2 + (p.z - z) ** 2)
    grid[row * columns + column] = Math.sqrt(nearest)
  }
  return (x, z) => {
    const u = (x - left) / far, v = (z - top) / far
    if (u < 0 || v < 0 || u >= columns - 1 || v >= rows - 1) return valley.to
    const column = Math.floor(u), row = Math.floor(v), fu = u - column, fv = v - row, at = row * columns + column
    return THREE.MathUtils.lerp(THREE.MathUtils.lerp(grid[at], grid[at + 1], fu),
      THREE.MathUtils.lerp(grid[at + columns], grid[at + columns + 1], fu), fv)
  }
}

/**
 * The mountains far beyond the haze, an outline of peaks `radius` metres around the camera that goes along with it,
 * so that it seems as far as Mosor and Kozjak over Split; drawn without fog, it fades into the `haze` below.
 */
export function farMountains({ radius, haze, color = 0x98a4ab }) {
  const segments = 240, low = -radius / 4
  const positions = [], colors = [], index = []
  const hazy = new THREE.Color(haze), peak = new THREE.Color(color)
  for (let i = 0; i <= segments; i++) {
    const angle = i / segments * Math.PI * 2, x = Math.sin(angle) * radius, z = Math.cos(angle) * radius
    // the same noise all round, so that the outline closes without a step
    const top = radius * (.03 + .1 * patches(Math.sin(angle) * 60 + 100, Math.cos(angle) * 60 + 100, 14))
    // Fade out at the horizon, before the fogged foreground can cut a hard lower edge into the distant ridge.
    const fade = Math.min(top, -radius * .01)
    positions.push(x, low, z, x, fade, z, x, top, z)
    colors.push(...hazy.toArray(), ...hazy.toArray(), ...peak.toArray())
    if (i < segments) for (let row = 0; row < 2; row++) {
      const a = 3 * i + row
      index.push(a, a + 3, a + 1, a + 1, a + 3, a + 4)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setIndex(index)
  const mesh = new THREE.Mesh(geometry,
    new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }))
  mesh.frustumCulled = false
  return mesh
}

/** The middles of the squares of land within `tiles.reach` of the road of `curve`. */
export function tilesAlong(curve) {
  const { size, reach } = tiles, kept = new Map()
  for (const { x, z } of curve.getSpacedPoints(Math.ceil(curve.getLength() / 8)))
    for (let i = Math.floor((x - reach) / size); i <= Math.floor((x + reach) / size); i++)
      for (let j = Math.floor((z - reach) / size); j <= Math.floor((z + reach) / size); j++) {
        const cx = (i + .5) * size, cz = (j + .5) * size
        const dx = Math.max(Math.abs(x - cx) - size / 2, 0), dz = Math.max(Math.abs(z - cz) - size / 2, 0)
        if (Math.hypot(dx, dz) < reach) kept.set(`${i},${j}`, { x: cx, z: cz })
      }
  return [...kept.values()]
}

/**
 * The heights of `height` over the square of `centre`, a metre apart, the first row at its −z edge, as a heightfield
 * body takes them, and the lowest and highest of them.
 */
export function tileHeights(height, centre) {
  const samples = tiles.size + 1, data = new Float32Array(samples * samples)
  let min = Infinity, max = -Infinity
  for (let row = 0; row < samples; row++) for (let column = 0; column < samples; column++) {
    const h = height(centre.x - tiles.size / 2 + column, centre.z - tiles.size / 2 + row)
    data[row * samples + column] = h
    min = Math.min(min, h)
    max = Math.max(max, h)
  }
  return { data, width: samples, depth: samples, min, max }
}

/**
 * The drawn ground of the square of `centre` from its `heights`, a vertex every `tiles.drawn` metres around the height
 * `middle` its body stands at, their slopes from the heights a metre on either side, past its edge from `height`
 * itself, so that neighbouring squares meet without a seam of light; each vertex is coloured `colourAt(y)` for its
 * height `y`.
 */
export function tileMesh({ data, width }, height, centre, middle, colourAt, material, coverAt = () => 0) {
  const { size, drawn } = tiles, segments = size / drawn
  const geometry = new THREE.PlaneGeometry(size, size, segments, segments).rotateX(-Math.PI / 2)
  const { position, normal } = geometry.attributes
  const colours = new Float32Array(position.count * 3)
  const cover = new Float32Array(position.count)
  const at = (column, row) => column < 0 || row < 0 || column >= width || row >= width
    ? height(centre.x - size / 2 + column, centre.z - size / 2 + row) : data[row * width + column]
  const slope = new THREE.Vector3(), colour = new THREE.Color()
  for (let i = 0; i < position.count; i++) {
    const column = Math.round(position.getX(i) + size / 2), row = Math.round(position.getZ(i) + size / 2)
    position.setY(i, at(column, row) - middle)
    slope.set(at(column - 1, row) - at(column + 1, row), 2, at(column, row - 1) - at(column, row + 1)).normalize()
    normal.setXYZ(i, slope.x, slope.y, slope.z)
    const x = centre.x + position.getX(i), z = centre.z + position.getZ(i)
    // Bake broad limestone exposure into existing attributes, shared across tile boundaries.
    const exposure = THREE.MathUtils.smoothstep(patches(x + 180, z - 470, 24), .28, .68)
    cover[i] = coverAt(x, z, slope.y) * (1 - exposure * .2)
    colourAt(at(column, row), colour).multiplyScalar(.86 + exposure * .24).toArray(colours, i * 3)
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3))
  geometry.setAttribute('grassCover', new THREE.BufferAttribute(cover, 1))
  const mesh = new THREE.Mesh(geometry, material ?? new THREE.MeshLambertMaterial({ vertexColors: true }))
  mesh.position.set(centre.x, middle, centre.z)
  mesh.receiveShadow = true
  return mesh
}
