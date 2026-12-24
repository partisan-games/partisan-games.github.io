/**
 * Whether three.js draws each GLB model as it drew its old version: the same nodes in the same places, every mesh with
 * as many triangles and the same materials, and every corner of it found again in the new one, in place, with its
 * normal, UV and bone weights; a compressor may order the corners differently.
 *
 * node --import ./tests/unit/setup/register.js scripts/glb-compare.mjs OLD_ROOT model.glb...
 * OLD_ROOT holds the old versions at the same paths; a line starting with DIFF names what moved.
 */
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

// of a mesh's size and of the span of its UVs: Draco keeps them within a 65,536th; a normal within a 4,096th
const PLACE = 1e-4, NORMAL = .005, UV = 1e-4, WEIGHT = .01

const load = async path => {
  const bytes = await readFile(path)
  const { scene } = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  scene.updateMatrixWorld(true)
  return scene
}

const partsOf = scene => {
  const parts = []
  scene.traverse(part => parts.push(part))
  return parts
}

/** Value `i` of attribute `name`, its missing components 0: `fromBufferAttribute` would read the next value's. */
const corner = (geometry, name, i) => {
  const attribute = geometry.attributes[name]
  return new THREE.Vector4(...[0, 1, 2, 3].map(c => c < attribute.itemSize ? attribute.getComponent(i, c) : 0))
}
const gap = (a, b) => a.sub(b).length()

/** The diagonal of the box around the values of attribute `name`, of any width. */
const span = (geometry, name) => {
  const attribute = geometry.attributes[name], low = corner(geometry, name, 0), high = low.clone()
  for (let i = 1; i < attribute.count; i++) {
    const value = corner(geometry, name, i)
    low.min(value)
    high.max(value)
  }
  return high.sub(low).length()
}

/** Whether corner `j` of `b` stands for corner `i` of `a`, within `near` in place and `uvNear` in its UV. */
function same(a, i, b, j, near, uvNear) {
  if (gap(corner(a, 'position', i), corner(b, 'position', j)) > near) return false
  if (a.attributes.normal && gap(corner(a, 'normal', i), corner(b, 'normal', j)) > NORMAL) return false
  if (a.attributes.uv && gap(corner(a, 'uv', i), corner(b, 'uv', j)) > uvNear) return false
  return !a.attributes.skinWeight || gap(corner(a, 'skinWeight', i), corner(b, 'skinWeight', j)) <= WEIGHT
}

/** The first corner of `a` not found in `b`, or -1, both of a mesh of `size`. */
function missing(a, b, size) {
  const near = PLACE * size, uvNear = a.attributes.uv ? UV * Math.max(1, span(a, 'uv')) : 0
  const cell = near * 4 || 1
  const cellOf = p => [p.x, p.y, p.z].map(c => Math.floor(c / cell))
  const cells = new Map()
  for (let j = 0; j < b.attributes.position.count; j++) {
    const k = cellOf(corner(b, 'position', j)).join()
    cells.set(k, [...cells.get(k) ?? [], j])
  }
  for (let i = 0; i < a.attributes.position.count; i++) {
    const [x, y, z] = cellOf(corner(a, 'position', i))
    let found = false
    for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) for (const dz of [-1, 0, 1])
      found ||= (cells.get([x + dx, y + dy, z + dz].join()) ?? []).some(j => same(a, i, b, j, near, uvNear))
    if (!found) return i
  }
  return -1
}

/** `geometry` without the triangles too thin to see in a mesh of `size`, which Draco may drop; its groups as they were. */
function drawn(geometry, size) {
  const { position } = geometry.attributes, kept = []
  const [p, q, r, s] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]
  for (let i = 0; i < position.count; i += 3) {
    p.fromBufferAttribute(position, i)
    q.fromBufferAttribute(position, i + 1).sub(p)
    r.fromBufferAttribute(position, i + 2).sub(p)
    const longest = Math.max(q.length(), r.length(), s.subVectors(r, q).length())
    // its height over the longest side: a corner Draco moves onto that side leaves nothing to draw
    if (q.cross(r).length() / longest > PLACE * size) kept.push(i, i + 1, i + 2)
  }
  if (kept.length === position.count) return geometry
  const plain = new THREE.BufferGeometry()
  for (const [name, attribute] of Object.entries(geometry.attributes)) {
    const values = new attribute.array.constructor(kept.length * attribute.itemSize)
    kept.forEach((i, at) => values.set(attribute.array.subarray(i * attribute.itemSize, (i + 1) * attribute.itemSize), at * attribute.itemSize))
    plain.setAttribute(name, new THREE.BufferAttribute(values, attribute.itemSize, attribute.normalized))
  }
  plain.groups = geometry.groups
  return plain
}

async function compare(old, now) {
  const [a, b] = [await load(old), await load(now)]
  const [partsA, partsB] = [partsOf(a), partsOf(b)]
  const size = new THREE.Box3().setFromObject(a).getSize(new THREE.Vector3()).length()
  if (partsA.length !== partsB.length) return `parts ${partsA.length} -> ${partsB.length}`
  for (const [n, x] of partsA.entries()) {
    const y = partsB[n]
    if (x.name !== y.name) return `part ${n} ${x.name} -> ${y.name}`
    if (x.matrixWorld.elements.some((value, i) => Math.abs(value - y.matrixWorld.elements[i]) > PLACE * size))
      return `${x.name || n} moved`
    if (!x.isMesh) continue
    const meshSize = span(x.geometry, 'position')
    const [fullA, fullB] = [x.geometry.toNonIndexed(), y.geometry.toNonIndexed()]
    const [ga, gb] = [drawn(fullA, meshSize), drawn(fullB, meshSize)]
    const triangles = geometry => geometry.attributes.position.count / 3
    // a triangle near the limit may fall on either side of it once Draco moves its corners
    const doubtful = [fullA, fullB].reduce((sum, full) => sum + triangles(drawn(full, meshSize / 4)) - triangles(drawn(full, meshSize * 4)), 0)
    if (Math.abs(triangles(ga) - triangles(gb)) > doubtful) return `triangles of ${x.name || n}: ${triangles(ga)} -> ${triangles(gb)}`
    if (JSON.stringify(ga.groups) !== JSON.stringify(gb.groups)) return `materials of ${x.name || n}`
    const lost = missing(ga, fullB, meshSize), extra = missing(gb, fullA, meshSize)
    if (lost >= 0) return `corner ${lost} of ${x.name || n}`
    if (extra >= 0) return `new corner ${extra} of ${x.name || n}`
  }
  return ''
}

const [root, ...files] = process.argv.slice(2)
for (const file of files) {
  const difference = await compare(`${root}/${file}`, file).catch(error => error.message)
  console.log(difference ? `DIFF ${file}: ${difference}` : `same ${file}`)
}
