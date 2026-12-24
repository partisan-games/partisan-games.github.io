/**
 * Moves into its wheel what of a wheel a model whose wheels are already cut (`scripts/glb-wheels.py`) left on the hull,
 * as a hub cap: the hull's triangles of a material its wheel also has that lie wholly within the wheel, closer to its
 * axle than its `radius` and, along the axle, within half the radius of its middle. Left on the hull, such a cap stands
 * still while the tyre rolls round it, and does not turn with a steered wheel.
 *
 * node scripts/glb-wheel-hubs.mjs <model.glb> [out.glb]
 *
 * The file is an un-Draco'd copy (`node scripts/glb-draco.mjs --undo`); afterwards the geometry goes back under Draco.
 */
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'

const [file, out = file] = process.argv.slice(2)
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
const document = await io.read(file)
const nodes = document.getRoot().listNodes()

const transform = (m, [x, y, z], w = 1) => [0, 1, 2].map(i => m[i] * x + m[4 + i] * y + m[8 + i] * z + m[12 + i] * w)
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0)

/** The inverse of the rigid transform `m`, a rotation and a shift, as glTF nodes of these models are. */
function inverse(m) {
  const r = [m[0], m[4], m[8], 0, m[1], m[5], m[9], 0, m[2], m[6], m[10], 0, 0, 0, 0, 1]
  const shift = transform(r, m.slice(12, 15), 1)
  return [...r.slice(0, 12), -shift[0], -shift[1], -shift[2], 1]
}
/** `b` after `a`: the column-major product a·b. */
const times = (a, b) => Array.from({ length: 16 }, (_, k) => {
  const col = Math.floor(k / 4), row = k % 4
  return [0, 1, 2, 3].reduce((sum, i) => sum + a[i * 4 + row] * b[col * 4 + i], 0)
})

const isWheel = node => node.getName().startsWith('wheel-') && node.getExtras().radius
const moving = node => node.getExtras().moves || (node.getParentNode() && moving(node.getParentNode()))
const wheels = nodes.filter(isWheel).map(node => {
  const world = node.getWorldMatrix()
  return { node, world, local: inverse(world), middle: world.slice(12, 15), radius: node.getExtras().radius,
    axle: transform(world, node.getExtras().axle, 0) }
})
if (!wheels.length) throw new Error('no wheels: cut them first with scripts/glb-wheels.py')

/** The wheel all three points lie within, if any. */
function wheelOf(points, material) {
  return wheels.find(({ node, middle, radius, axle }) =>
    node.getMesh().listPrimitives().some(p => p.getMaterial() === material) && points.every(point => {
      const gap = point.map((v, i) => v - middle[i])
      const along = dot(gap, axle)
      return Math.abs(along) < radius / 2 && Math.hypot(...gap.map((v, i) => v - axle[i] * along)) < radius
    }))
}

const attributes = primitive => primitive.listSemantics().map(name => [name, primitive.getAttribute(name)])
const indicesOf = primitive => primitive.getIndices()?.getArray() ?? Uint32Array.from({ length: primitive.getAttribute('POSITION').getCount() }, (_, i) => i)
const indexArray = (values, vertices) => vertices > 65535 ? Uint32Array.from(values) : Uint16Array.from(values)

/** Keeps of `primitive` only the triangles `kept` (vertex index triples), with the vertices they use. */
function keepOnly(primitive, kept) {
  const map = new Map()
  const order = []
  const indices = kept.flat().map(i => map.get(i) ?? (map.set(i, order.length), order.push(i), order.length - 1))
  for (const [, accessor] of attributes(primitive)) {
    const size = accessor.getElementSize(), array = accessor.getArray()
    accessor.setArray(new array.constructor(order.flatMap(i => Array.from(array.subarray(i * size, (i + 1) * size)))))
  }
  primitive.getIndices().setArray(indexArray(indices, order.length))
}

/** Adds to `target` the triangles `faces` of `source`, their points and normals carried by `matrix`. */
function append(target, source, faces, matrix) {
  const start = target.getAttribute('POSITION').getCount()
  const used = [...new Set(faces.flat())]
  const map = new Map(used.map((i, n) => [i, start + n]))
  for (const [name, accessor] of attributes(target)) {
    const from = source.getAttribute(name)
    if (!from || from.getElementSize() !== accessor.getElementSize()) throw new Error(`the hull has no matching ${name}`)
    const size = accessor.getElementSize(), array = from.getArray()
    const added = used.flatMap(i => {
      const value = Array.from(array.subarray(i * size, (i + 1) * size))
      if (name === 'POSITION') return transform(matrix, value, 1)
      if (name === 'NORMAL') return transform(matrix, value, 0)
      if (name === 'TANGENT') return [...transform(matrix, value.slice(0, 3), 0), value[3]]
      return value
    })
    const old = accessor.getArray()
    const joined = new old.constructor(old.length + added.length)
    joined.set(old)
    joined.set(added, old.length)
    accessor.setArray(joined)
  }
  const old = Array.from(indicesOf(target))
  const total = start + used.length
  if (!target.getIndices()) target.setIndices(document.createAccessor().setType('SCALAR').setBuffer(source.getIndices()?.getBuffer()))
  target.getIndices().setArray(indexArray([...old, ...faces.flat().map(i => map.get(i))], total))
}

let moved = 0
for (const node of nodes) {
  const mesh = node.getMesh()
  if (!mesh || isWheel(node) || moving(node)) continue
  const world = node.getWorldMatrix()
  for (const primitive of mesh.listPrimitives()) {
    const material = primitive.getMaterial()
    const position = primitive.getAttribute('POSITION')
    const indices = indicesOf(primitive)
    const kept = [], taken = new Map()
    for (let t = 0; t < indices.length; t += 3) {
      const face = [indices[t], indices[t + 1], indices[t + 2]]
      const wheel = wheelOf(face.map(i => transform(world, position.getElement(i, []), 1)), material)
      if (wheel) taken.set(wheel, [...taken.get(wheel) ?? [], face])
      else kept.push(face)
    }
    for (const [wheel, faces] of taken) {
      const target = wheel.node.getMesh().listPrimitives().find(p => p.getMaterial() === material)
      append(target, primitive, faces, times(wheel.local, world))
      moved += faces.length
      console.log(`${faces.length} triangles of ${material?.getName()} from ${node.getName()} to ${wheel.node.getName()}`)
    }
    if (!taken.size) continue
    if (kept.length) keepOnly(primitive, kept)
    else {
      for (const [, accessor] of attributes(primitive)) accessor.dispose()
      primitive.getIndices()?.dispose()
      primitive.dispose()
    }
  }
  // a mesh with no primitives is not valid glTF
  if (!mesh.listPrimitives().length) mesh.dispose()
}
if (!moved) throw new Error('nothing of the wheels is on the hull')
await io.write(out, document)
