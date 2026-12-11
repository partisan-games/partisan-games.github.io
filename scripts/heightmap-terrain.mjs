/**
 * Write the terrain of a grey heightmap as a GLB, simplified as far as it stays within `error` metres of the full grid:
 * a point for each pixel, a metre apart, as high as the pixel's grey over 12 times `heightFactor`, with the picture's
 * UV, so the heightmap shader colours it as it did the grid. Its border stays, and Draco compresses it afterwards
 * (`node scripts/glb-draco.mjs`).
 *
 * node scripts/heightmap-terrain.mjs heightmap.png HEIGHT_FACTOR ERROR out.glb
 */
import sharp from 'sharp'
import { MeshoptSimplifier } from 'meshoptimizer'
import { Document, NodeIO } from '@gltf-transform/core'

const [file, heightFactor, error, out] = process.argv.slice(2)
if (!out) {
  console.log('node scripts/heightmap-terrain.mjs heightmap.png HEIGHT_FACTOR ERROR out.glb')
  process.exit(1)
}
const { data, info: { width, height: depth, channels } } = await sharp(file).raw().toBuffer({ resolveWithObject: true })
const count = width * depth
const position = new Float32Array(count * 3), normal = new Float32Array(count * 3), uv = new Float32Array(count * 2)
for (let row = 0; row < depth; row++) for (let column = 0; column < width; column++) {
  const i = row * width + column
  let grey = 0
  for (let c = 0; c < Math.min(channels, 3); c++) grey += data[i * channels + c]
  if (channels < 3) grey *= 3
  // as THREE.PlaneGeometry(width, depth, width - 1, depth - 1) laid flat
  position.set([column * width / (width - 1) - width / 2, grey / (12 * heightFactor), row * depth / (depth - 1) - depth / 2], i * 3)
  normal.set([0, 1, 0], i * 3)
  uv.set([column / (width - 1), 1 - row / (depth - 1)], i * 2)
}
const grid = new Uint32Array((width - 1) * (depth - 1) * 6)
let k = 0
for (let row = 0; row < depth - 1; row++) for (let column = 0; column < width - 1; column++) {
  const a = row * width + column, b = a + width
  grid.set([a, b, a + 1, b, b + 1, a + 1], k)
  k += 6
}
await MeshoptSimplifier.ready
const extent = Math.max(width, depth)
const [simplified, reached] = MeshoptSimplifier.simplify(grid, position, 3, 0, Number(error) / extent, ['LockBorder'])
const used = [...new Set(simplified)].sort((a, b) => a - b), index = new Map(used.map((old, i) => [old, i]))
const pick = (array, size) => Float32Array.from(used.flatMap(i => [...array.subarray(i * size, i * size + size)]))

const document = new Document()
const buffer = document.createBuffer()
const accessor = (array, type) => document.createAccessor().setArray(array).setType(type).setBuffer(buffer)
const primitive = document.createPrimitive()
  .setAttribute('POSITION', accessor(pick(position, 3), 'VEC3'))
  .setAttribute('NORMAL', accessor(pick(normal, 3), 'VEC3'))
  .setAttribute('TEXCOORD_0', accessor(pick(uv, 2), 'VEC2'))
  .setIndices(accessor(Uint32Array.from(simplified, i => index.get(i)), 'SCALAR'))
const mesh = document.createMesh('Terrain').addPrimitive(primitive)
document.createScene().addChild(document.createNode('Terrain').setMesh(mesh))
await new NodeIO().write(out, document)

// meshoptimizer's error is its own estimate, which the heights between the points it kept exceed several times, so each
// pixel's point is measured where it ends up: on the simplified triangle above or below it
const height = i => position[i * 3 + 1]
const surface = new Float32Array(count).fill(NaN)
for (let t = 0; t < simplified.length; t += 3) {
  const corners = [...simplified.subarray(t, t + 3)].map(i => [i % width, Math.floor(i / width), height(i)])
  const [[x1, z1, y1], [x2, z2, y2], [x3, z3, y3]] = corners
  const area = (z2 - z3) * (x1 - x3) + (x3 - x2) * (z1 - z3)
  for (let row = Math.min(z1, z2, z3); row <= Math.max(z1, z2, z3); row++)
    for (let column = Math.min(x1, x2, x3); column <= Math.max(x1, x2, x3); column++) {
      const a = ((z2 - z3) * (column - x3) + (x3 - x2) * (row - z3)) / area
      const b = ((z3 - z1) * (column - x3) + (x1 - x3) * (row - z3)) / area
      if (a >= 0 && b >= 0 && a + b <= 1) surface[row * width + column] = a * y1 + b * y2 + (1 - a - b) * y3
    }
}
let most = 0, sum = 0
for (let i = 0; i < count; i++) {
  const off = Math.abs(surface[i] - height(i))
  most = Math.max(most, off)
  sum += off
}
console.log(`${out}: ${grid.length / 3} -> ${simplified.length / 3} triangles; meshoptimizer's error ${(reached * extent).toFixed(3)} m, measured at most ${most.toFixed(2)} m off, ${(sum / count).toFixed(3)} m on average`)
