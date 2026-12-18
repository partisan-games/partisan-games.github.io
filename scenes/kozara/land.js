import { assets } from '/config.js'

/** Metres a degree of latitude spans, as the heights were sampled with (`scripts/dem-heightfield.mjs`). */
const metresPerLat = 111320
/** The rendered mesh uses every other elevation sample. */
export const meshStep = 2

/** The places of the flight, by their latitude and longitude. */
export const places = {
  lusciPalanka: { lat: 44.746, lon: 16.431 },
  // the artillery that shelled Kozara from Vranovac (Leković, p. 57): the village is not found on a map, so the guns
  // stand on the plain west of Kozara, between Knežica and Međuvođe (OpenStreetMap), approximated
  vranovac: { lat: 45.085, lon: 16.74 },
  // the column Kluz struck drove from Bačvani towards Knežpolje (Leković, p. 57), whose village Knežica it heads for
  bacvani: { lat: 45.201, lon: 16.648 },
  knezica: { lat: 45.103, lon: 16.676 },
  sanskiMost: { lat: 44.766, lon: 16.667 },
  prijedor: { lat: 44.98, lon: 16.71 },
  noviGrad: { lat: 45.047, lon: 16.378 },
  kozara: { lat: 45.008, lon: 16.911 },
  // the towns at the foot of Kozara the ring ran through (OpenStreetMap), and the places of its other batteries, on the
  // flat ground short of the hills, approximated
  kozarac: { lat: 44.976, lon: 16.838 },
  dubica: { lat: 45.177, lon: 16.81 },
  kozaracBattery: { lat: 44.99, lon: 16.81 },
  dubicaBattery: { lat: 45.155, lon: 16.83 },
  orlovciBattery: { lat: 45.01, lon: 16.765 },
}

/**
 * The real land of the flight: the heights `scripts/dem-heightfield.mjs` sampled, `cell` metres apart in `cols` by
 * `rows`, from north to south and west to east, about its middle: x runs east and z south, as the game flies.
 */
export class Land {
  constructor({ west, south, north, cols, rows, cell }, heights) {
    Object.assign(this, { west, north, cols, rows, cell, heights })
    this.metresPerLon = metresPerLat * Math.cos((south + north) / 2 * Math.PI / 180)
    this.width = (cols - 1) * cell
    this.depth = (rows - 1) * cell
  }

  /** Metres of the land's height at `x`, `z`, between its four nearest heights; at its edge beyond it. */
  heightAt = (x, z) => {
    const { cols, rows, cell, heights } = this
    const col = Math.max(0, Math.min(cols - 1, (x + this.width / 2) / cell))
    const row = Math.max(0, Math.min(rows - 1, (z + this.depth / 2) / cell))
    const c = Math.min(cols - 2, Math.floor(col)), r = Math.min(rows - 2, Math.floor(row))
    const fc = col - c, fr = row - r, at = (dc, dr) => heights[(r + dr) * cols + c + dc]
    return (at(0, 0) * (1 - fc) + at(1, 0) * fc) * (1 - fr) + (at(0, 1) * (1 - fc) + at(1, 1) * fc) * fr
  }

  /** The height of the same triangle the player sees in the ground mesh. */
  surfaceAt = (x, z) => {
    const { cols, rows, cell, heights, width, depth } = this
    const step = cell * meshStep
    const segments = (cols - 1) / meshStep, depthSegments = (rows - 1) / meshStep
    const col = Math.max(0, Math.min(segments, (x + width / 2) / step))
    const row = Math.max(0, Math.min(depthSegments, (z + depth / 2) / step))
    const c = Math.min(segments - 1, Math.floor(col)), r = Math.min(depthSegments - 1, Math.floor(row))
    const u = col - c, v = row - r
    const i = (r * cols + c) * meshStep
    const nw = heights[i], ne = heights[i + meshStep]
    const sw = heights[i + cols * meshStep], se = heights[i + (cols + 1) * meshStep]
    return u + v <= 1 ? nw + (ne - nw) * u + (sw - nw) * v
      : se + (sw - se) * (1 - u) + (ne - se) * (1 - v)
  }

  /** Where a place, `{ lat, lon }`, is on the land. */
  place({ lat, lon }) {
    return { x: (lon - this.west) * this.metresPerLon - this.width / 2, z: (this.north - lat) * metresPerLat - this.depth / 2 }
  }
}

/** The land of `name` under `assets/terrain/`. */
export async function loadLand(name) {
  const folder = `${assets.terrain}${name}/`
  const [meta, buffer] = await Promise.all([
    fetch(`${folder}heights.json`).then(response => response.json()),
    fetch(`${folder}heights.bin`).then(response => response.arrayBuffer()),
  ])
  return new Land(meta, new Int16Array(buffer))
}
