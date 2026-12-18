// Real heights of a piece of land for a 3D level, from the public Terrarium tiles of the AWS Terrain Tiles (SRTM and
// other open elevation data): `node scripts/dem-heightfield.mjs <out folder> <west> <south> <east> <north> [cell metres]`.
// Writes `heights.bin`, metres as little-endian Int16 rows from north to south, west to east, and `heights.json` with
// the box, the grid and the cell size. ImageMagick decodes the tiles.
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const [out, ...numbers] = process.argv.slice(2)
const [west, south, east, north, cell = 120] = numbers.map(Number)
if (!out || [west, south, east, north].some(Number.isNaN)) {
  console.error('usage: node scripts/dem-heightfield.mjs <out folder> <west> <south> <east> <north> [cell metres]')
  process.exit(1)
}

const zoom = 11, size = 256
const tileX = lon => (lon + 180) / 360 * 2 ** zoom
const tileY = lat => (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * 2 ** zoom
const x0 = Math.floor(tileX(west)), x1 = Math.floor(tileX(east)), y0 = Math.floor(tileY(north)), y1 = Math.floor(tileY(south))
const width = (x1 - x0 + 1) * size, height = (y1 - y0 + 1) * size
const mosaic = new Float32Array(width * height)
const work = mkdtempSync(join(tmpdir(), 'dem-'))

for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
  const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${zoom}/${tx}/${ty}.png`
  const response = await fetch(url, { headers: { 'User-Agent': 'dem-heightfield/1.0' } })
  if (!response.ok) throw new Error(`${url}: ${response.status}`)
  const png = join(work, `${tx}-${ty}.png`)
  writeFileSync(png, Buffer.from(await response.arrayBuffer()))
  const rgb = execFileSync('magick', [png, '-depth', '8', 'rgb:-'], { maxBuffer: size * size * 3 + 1 })
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = (y * size + x) * 3
    mosaic[((ty - y0) * size + y) * width + (tx - x0) * size + x] = rgb[i] * 256 + rgb[i + 1] + rgb[i + 2] / 256 - 32768
  }
}

/** The height at a longitude and latitude, between the four nearest pixels of the mosaic. */
function heightAt(lon, lat) {
  const px = (tileX(lon) - x0) * size - .5, py = (tileY(lat) - y0) * size - .5
  const ix = Math.max(0, Math.min(width - 2, Math.floor(px))), iy = Math.max(0, Math.min(height - 2, Math.floor(py)))
  const fx = px - ix, fy = py - iy, at = (x, y) => mosaic[y * width + x]
  return (at(ix, iy) * (1 - fx) + at(ix + 1, iy) * fx) * (1 - fy) + (at(ix, iy + 1) * (1 - fx) + at(ix + 1, iy + 1) * fx) * fy
}

const middle = (south + north) / 2
const metresPerLat = 111320, metresPerLon = 111320 * Math.cos(middle * Math.PI / 180)
const cols = Math.round((east - west) * metresPerLon / cell) + 1, rows = Math.round((north - south) * metresPerLat / cell) + 1
const heights = new Int16Array(cols * rows)
for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++)
  heights[row * cols + col] = Math.round(heightAt(west + col * cell / metresPerLon, north - row * cell / metresPerLat))

mkdirSync(out, { recursive: true })
writeFileSync(join(out, 'heights.bin'), Buffer.from(heights.buffer))
writeFileSync(join(out, 'heights.json'), `${JSON.stringify({ west, south, east, north, cols, rows, cell }, null, 2)}\n`)
const low = heights.reduce((a, b) => Math.min(a, b)), high = heights.reduce((a, b) => Math.max(a, b))
console.log(`${cols} × ${rows} heights, ${low}–${high} m`)
