/** Close an open trunk base on a tree used lying down. Keeps the bark and foliage intact.
 * node --import ./tests/unit/setup/register.js scripts/glb-close-tree-base.mjs <uncompressed.glb> <trunk node> <bark material> <wood shade in hex>
 */
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { Box3, Color, Matrix4, ShapeUtils, Vector2, Vector3 } from 'three'

const [file, trunkName, barkName, shade] = process.argv.slice(2)
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
const document = await io.read(file)
const trunk = document.getRoot().listNodes().find(node => node.getName() === trunkName)
const mesh = trunk.getMesh()
const bark = mesh.listPrimitives().find(part => part.getMaterial().getName() === barkName)
const position = bark.getAttribute('POSITION').getArray()
const indices = bark.getIndices().getArray()
const world = new Matrix4().fromArray(trunk.getWorldMatrix())
const points = Array.from({ length: position.length / 3 }, (_, i) => new Vector3().fromArray(position, i * 3).applyMatrix4(world))
const box = new Box3().setFromPoints(points)
const height = box.max.y - box.min.y
const tolerance = height / 100000

// The bark has duplicate corners at its UV seams. Count edges once per spatial corner.
const shared = new Map()
const vertices = points.map((point, i) => {
  const key = point.toArray().map(value => Math.round(value / tolerance)).join(',')
  if (!shared.has(key)) shared.set(key, i)
  return shared.get(key)
})
const edges = new Map()
for (let i = 0; i < indices.length; i += 3) {
  const triangle = indices.slice(i, i + 3).map(index => vertices[index])
  for (let side = 0; side < 3; side++) {
    const a = triangle[side], b = triangle[(side + 1) % 3]
    if (a === b || Math.max(points[a].y, points[b].y) > box.min.y + height * .004) continue
    const key = a < b ? `${a},${b}` : `${b},${a}`
    if (edges.has(key)) edges.get(key).count++
    else edges.set(key, { a, b, count: 1 })
  }
}
const rim = new Map()
for (const { a, b, count } of edges.values()) {
  if (count !== 1) continue
  if (!rim.has(a)) rim.set(a, [])
  if (!rim.has(b)) rim.set(b, [])
  rim.get(a).push(b)
  rim.get(b).push(a)
}
if (rim.size < 3 || [...rim.values()].some(neighbors => neighbors.length !== 2))
  throw new Error(`${trunkName}: expected a single open trunk rim`)

const first = rim.keys().next().value
const ring = [first]
let previous = first
let next = rim.get(first)[0]
while (next !== first && ring.length < rim.size) {
  ring.push(next)
  const following = rim.get(next).find(vertex => vertex !== previous)
  previous = next
  next = following
}
if (next !== first || ring.length !== rim.size) throw new Error(`${trunkName}: incomplete trunk rim`)

const polygon = ring.map(vertex => new Vector2(points[vertex].x, points[vertex].z))
if (ShapeUtils.isClockWise(polygon)) {
  polygon.reverse()
  ring.reverse()
}
// Positive winding in XZ faces downwards in the standing model, outwards once it is laid on its side.
const faces = ShapeUtils.triangulateShape(polygon, [])
if (faces.length !== ring.length - 2) throw new Error(`${trunkName}: trunk rim could not be triangulated`)
const normal = new Vector3(0, -1, 0).transformDirection(world.clone().invert()).toArray()
const buffer = bark.getAttribute('POSITION').getBuffer()
const cutPosition = document.createAccessor().setBuffer(buffer).setType('VEC3')
  .setArray(new Float32Array(ring.flatMap(i => [...position.slice(i * 3, i * 3 + 3)])))
const cutNormal = document.createAccessor().setBuffer(buffer).setType('VEC3')
  .setArray(new Float32Array(ring.flatMap(() => normal)))
const cutIndices = document.createAccessor().setBuffer(buffer).setType('SCALAR')
  .setArray(new Uint16Array(faces.flat()))
const colour = new Color().setHex(Number.parseInt(shade, 16)).toArray()
const cut = document.createMaterial('wood-cut').setBaseColorFactor([...colour, 1]).setMetallicFactor(0).setRoughnessFactor(.95)
mesh.addPrimitive(document.createPrimitive().setMaterial(cut).setIndices(cutIndices)
  .setAttribute('POSITION', cutPosition).setAttribute('NORMAL', cutNormal))
await io.write(file, document)
console.log(`${trunkName}: closed ${ring.length} edges with ${faces.length} triangles`)
