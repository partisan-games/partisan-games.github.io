/**
 * Turns outward the faces under a model's markings that are drawn reversed, facing into the model, as SketchUp and
 * Sketchfab models often have them: a double-sided material shows them right, but a marking
 * ([markings.json](../data/markings.json)) lies only on faces that face along its normal, so it is not laid there.
 * The faces turned are those that rays from outside, along the marking's normal over its area, meet first and that
 * face against it, so a wing's underside stays, with every coplanar triangle joined to them, so a plate turns whole.
 * Each gets its winding and normals turned, a point it shares with a triangle that stays being copied first.
 *
 * node scripts/glb-flip-under-markings.mjs <repo path of the model> [file to change] [out file]
 *
 * The file is an un-Draco'd copy (`node scripts/glb-draco.mjs --undo`); afterwards the geometry goes back under Draco.
 */
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { readFileSync } from 'node:fs'

const [model, file = model, out = file] = process.argv.slice(2)
const places = JSON.parse(readFileSync(new URL('../data/markings.json', import.meta.url), 'utf8'))
const key = model.replaceAll('\\', '/').replace(/^.*assets\/models\//, '')
const marks = Object.values(places[key] ?? {}).flat()
if (!marks.length) throw new Error(`no markings for ${key}`)

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
const document = await io.read(file)

const add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s)
const sub = (a, b) => a.map((v, i) => v - b[i])
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0)
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = a => a.map(v => v / Math.hypot(...a))
const transform = (m, [x, y, z]) => [0, 1, 2].map(i => m[i] * x + m[4 + i] * y + m[8 + i] * z + m[12 + i])

/** Distance along the ray from `from` along `way` to the triangle `a b c`, or none (Möller–Trumbore). */
function hit(from, way, [a, b, c]) {
  const ab = sub(b, a), ac = sub(c, a), p = cross(way, ac), det = dot(ab, p)
  if (Math.abs(det) < 1e-12) return undefined
  const s = sub(from, a), u = dot(s, p) / det
  if (u < 0 || u > 1) return undefined
  const q = cross(s, ab), v = dot(way, q) / det
  if (v < 0 || u + v > 1) return undefined
  const distance = dot(ac, q) / det
  return distance > 0 ? distance : undefined
}

// every triangle of the model, in its space, with the primitive it is in
const parts = []
for (const node of document.getRoot().listNodes()) {
  const matrix = node.getWorldMatrix()
  for (const primitive of node.getMesh()?.listPrimitives() ?? []) {
    const indices = primitive.getIndices(), position = primitive.getAttribute('POSITION')
    if (!indices || !position) continue
    const index = Array.from(indices.getArray())
    const points = Array.from({ length: position.getCount() }, (_, i) => transform(matrix, position.getElement(i, [])))
    const corners = Array.from({ length: index.length / 3 }, (_, t) => [0, 1, 2].map(k => points[index[3 * t + k]]))
    const normals = corners.map(([a, b, c]) => unit(cross(sub(c, b), sub(a, b))))
    parts.push({ name: `${node.getName()}/${primitive.getMaterial()?.getName()}`, primitive, index, points, corners, normals,
      plate: new Set() })
  }
}

// seeds: the first faces met from outside over each marking, when they face against it
const STEPS = 6
for (const { at, normal, up, width, height } of marks) {
  const n = unit(normal), reach = Math.max(width, height)
  const y = unit(add(up, n, -dot(up, n))), x = cross(y, n)
  for (let i = 0; i <= STEPS; i++) for (let j = 0; j <= STEPS; j++) {
    const on = add(add(at, x, (i / STEPS - .5) * width), y, (j / STEPS - .5) * height)
    const from = add(on, n, reach), way = n.map(v => -v)
    let first
    for (const part of parts) part.corners.forEach((corners, t) => {
      const distance = hit(from, way, corners)
      if (distance !== undefined && distance < 2 * reach && !(first?.distance < distance)) first = { part, t, distance }
    })
    if (first && dot(first.part.normals[first.t], n) < -.2) first.part.plate.add(first.t)
  }
}

let flipped = 0
for (const { name, primitive, index, points, normals, plate } of parts) {
  if (!plate.size) continue
  // with the coplanar triangles that share a point with them
  const keyOf = i => points[i].map(v => v.toFixed(4)).join()
  const byPoint = new Map()
  index.forEach((i, at) => byPoint.set(keyOf(i), [...byPoint.get(keyOf(i)) ?? [], Math.floor(at / 3)]))
  const queue = [...plate]
  while (queue.length) {
    const t = queue.pop()
    for (let k = 0; k < 3; k++) for (const other of byPoint.get(keyOf(index[3 * t + k])))
      if (!plate.has(other) && dot(normals[other], normals[t]) > .999
        && Math.abs(dot(sub(points[index[3 * other]], points[index[3 * t]]), normals[t])) < 1e-3) {
        plate.add(other)
        queue.push(other)
      }
  }
  // points shared with triangles that stay are copied, so those keep their normals
  const users = new Map()
  index.forEach((i, at) => users.set(i, [...users.get(i) ?? [], Math.floor(at / 3)]))
  const semantics = primitive.listSemantics()
  const attributes = primitive.listAttributes()
  const arrays = attributes.map(attribute => Array.from(attribute.getArray()))
  let count = points.length
  const copies = new Map()
  for (const t of plate) {
    for (let k = 0; k < 3; k++) {
      const i = index[3 * t + k]
      if (users.get(i).every(user => plate.has(user))) continue
      if (!copies.has(i)) {
        attributes.forEach((attribute, a) => {
          const size = attribute.getElementSize()
          arrays[a].push(...arrays[a].slice(i * size, (i + 1) * size))
        })
        copies.set(i, count++)
      }
      index[3 * t + k] = copies.get(i)
    }
    ;[index[3 * t + 1], index[3 * t + 2]] = [index[3 * t + 2], index[3 * t + 1]]
  }
  const normal = semantics.indexOf('NORMAL')
  if (normal >= 0)
    for (const i of new Set([...plate].flatMap(t => [0, 1, 2].map(k => index[3 * t + k]))))
      for (let c = 0; c < 3; c++) arrays[normal][3 * i + c] *= -1
  attributes.forEach((attribute, a) => {
    const Type = attribute.getArray().constructor
    attribute.setArray(new Type(arrays[a]))
  })
  const indices = primitive.getIndices()
  const Indices = count > 65535 ? Uint32Array : indices.getArray().constructor
  indices.setArray(new Indices(index))
  flipped += plate.size
  console.log(`${name}: ${plate.size} triangles turned, ${copies.size} points copied`)
}
if (!flipped) console.log('no face under a marking faces inward')
await io.write(out, document)
