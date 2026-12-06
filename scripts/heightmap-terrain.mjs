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
console.log(`${out}: ${grid.length / 3} -> ${simplified.length / 3} triangles, at most ${(reached * extent).toFixed(3)} m off`)
