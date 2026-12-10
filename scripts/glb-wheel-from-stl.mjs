/**
 * Puts a wheel cut from the print STL at full detail (`stl-wheel.py`) into the wheel nodes of a model, in place of the
 * wheel the model's own simplification left a polygon: the tyre in the material `tyre`, the hub in `paint`, mirrored for
 * the node on the other side. What the model kept of the old wheel (its hub, the ring the tyre was cut out of) goes: the
 * triangles of the hull whose middles lie in the wheel's cylinder, which the script lists, to be checked. The nodes keep
 * their extras but get the wheel's radius; the steering nodes above them move to the middle of the wheel. The corners'
 * shade is dropped from the whole model, as the new wheel has none: bake it again with
 * `python -B scripts/glb-bake-occlusion.py --moving=...` (the command is printed).
 *
 * node scripts/glb-wheel-from-stl.mjs <repo path of the model> <file to change> <prefix of stl-wheel.py>
 *
 * The file is an un-Draco'd copy (`node scripts/glb-draco.mjs --undo`). A spec has `offset` (what moves the STL's points
 * into the model's), `centre` (the wheel's y and z in the STL), `span` (its x range there), `radius` (of the cylinder cut
 * out of the hull), `nodes` (the wheel node, the steering node above it and the wheel's x in the STL, for the wheel that
 * was cut; the second node, the other side's, is its mirror about the middle of the vehicle) and `smooth` (degrees).
 */
import { readFileSync } from 'node:fs'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { prune } from '@gltf-transform/functions'
import draco3d from 'draco3dgltf'

const SPECS = {
  // the 251's front wheels: round tyres of 36 sides, the hub in the army's colour
  'assets/models/vehicle/armored-car/sdkfz-251/model.glb': {
    offset: [-10.7462, 0, -29.733], centre: [4.1156, 53.7501], span: [0.3, 3.8], radius: 4.2, smooth: 30,
    nodes: [['wheel-front-right', 'steer-front-right', 2.401], ['wheel-front-left', 'steer-front-left']]
  }
}

const [key, file, prefix] = process.argv.slice(2)
const spec = SPECS[key]
if (!spec) throw new Error(`no spec for ${key}`)
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule() })
const document = await io.read(file)
const root = document.getRoot()
const [oy, , oz] = [spec.offset[1], 0, spec.offset[2]]
const [cy, cz] = spec.centre
const [lowX, highX] = spec.span
const [sx] = spec.nodes[0].slice(2)

const stl = path => {
  const data = readFileSync(path)
  const count = data.readUInt32LE(80)
  return Array.from({ length: count }, (_, i) => [0, 1, 2].map(k => [0, 1, 2].map(a => data.readFloatLE(84 + i * 50 + 12 + k * 12 + a * 4))))
}
const sub = (a, b) => a.map((v, i) => v - b[i])
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = v => v.map(x => x / (Math.hypot(...v) || 1))
const inCylinder = (point, x0, x1) => point[0] >= x0 && point[0] <= x1 && Math.hypot(point[1] - cy, point[2] - cz) <= spec.radius

// the hull loses what lies in the two cylinders; the STL's x is the model's x moved by offset
const centreX = sx + spec.offset[0]
const wheelCentres = [centreX, -centreX].map(x => [x, cy + oy, cz + oz])
const hull = root.listNodes().find(n => n.getName() === 'hull').getMesh()
for (const primitive of hull.listPrimitives()) {
  const material = primitive.getMaterial().getName()
  if (material !== 'paint' && material !== 'tyre') continue
  const position = primitive.getAttribute('POSITION')
  const index = primitive.getIndices().getArray()
  const kept = []
  let gone = 0
  let longest = 0
  for (let i = 0; i < index.length; i += 3) {
    const corners = [0, 1, 2].map(k => position.getElement(index[i + k], []))
    const middle = [0, 1, 2].map(a => (corners[0][a] + corners[1][a] + corners[2][a]) / 3)
    const away = wheelCentres.some(([x, y, z]) => Math.abs(middle[0] - x) <= (highX - lowX) / 2 + 0.05 && Math.hypot(middle[1] - y, middle[2] - z) <= spec.radius)
    if (away) {
      gone++
      longest = Math.max(longest, ...[[0, 1], [1, 2], [2, 0]].map(([a, b]) => Math.hypot(...sub(corners[a], corners[b]))))
    } else kept.push(index[i], index[i + 1], index[i + 2])
  }
  console.log(`hull ${material}: ${gone} triangles go, the longest edge ${longest.toFixed(2)}`)
  const used = [...new Set(kept)].sort((a, b) => a - b)
  const renumber = new Map(used.map((old, now) => [old, now]))
  for (const semantic of primitive.listSemantics()) {
    const accessor = primitive.getAttribute(semantic)
    if (semantic === 'COLOR_0') {
      primitive.setAttribute(semantic, null)
      continue
    }
    const size = accessor.getElementSize()
    const array = new (accessor.getArray().constructor)(used.length * size)
    used.forEach((old, now) => accessor.getElement(old, []).forEach((v, k) => {
      array[now * size + k] = v
    }))
    accessor.setArray(array)
  }
  const indices = primitive.getIndices()
  indices.setArray(new (index.constructor)(kept.map(old => renumber.get(old))))
}
for (const mesh of root.listMeshes()) for (const primitive of mesh.listPrimitives()) primitive.setAttribute('COLOR_0', null)

// the wheel: triangles of the STL moved into the model and about the wheel's middle
const material = name => root.listMaterials().find(m => m.getName() === name)
const parts = [['tyre', stl(`${prefix}-tyre.stl`)], ['paint', stl(`${prefix}-hub.stl`)]]
const limit = Math.cos(spec.smooth * Math.PI / 180)
const built = parts.map(([name, triangles]) => {
  const moved = triangles.map(t => t.map(p => [p[0] + spec.offset[0] - wheelCentres[0][0], p[1] + oy - wheelCentres[0][1], p[2] + oz - wheelCentres[0][2]]))
  const faces = moved.map(t => ({ t, area: cross(sub(t[1], t[0]), sub(t[2], t[0])) }))
  const around = new Map()
  const weld = p => p.map(v => Math.round(v * 1000)).join(',')
  for (const f of faces) for (const p of f.t) around.set(weld(p), [...around.get(weld(p)) ?? [], f])
  const normalsOf = f => f.t.map(p => {
    const own = unit(f.area)
    const sum = [0, 0, 0]
    for (const other of around.get(weld(p))) {
      const n = unit(other.area)
      if (n[0] * own[0] + n[1] * own[1] + n[2] * own[2] >= limit) for (let i = 0; i < 3; i++) sum[i] += other.area[i]
    }
    return unit(sum)
  })
  return { name, faces: faces.map(f => ({ t: f.t, n: normalsOf(f) })) }
})

spec.nodes.forEach(([wheelName, steerName], side) => {
  const wheel = root.listNodes().find(n => n.getName() === wheelName)
  const steer = root.listNodes().find(n => n.getName() === steerName)
  const flip = side === 1
  const mesh = wheel.getMesh()
  for (const primitive of mesh.listPrimitives()) mesh.removePrimitive(primitive)
  for (const { name, faces } of built) {
    const positions = []
    const normals = []
    const index = []
    for (const f of faces) {
      const corners = f.t.map((p, k) => ({ p: flip ? [-p[0], p[1], p[2]] : p, n: flip ? [-f.n[k][0], f.n[k][1], f.n[k][2]] : f.n[k] }))
      for (const k of flip ? [0, 2, 1] : [0, 1, 2]) {
        index.push(positions.length / 3)
        positions.push(...corners[k].p)
        normals.push(...corners[k].n)
      }
    }
    const make = (array, type) => document.createAccessor().setType(type).setArray(array).setBuffer(root.listBuffers()[0])
    mesh.addPrimitive(document.createPrimitive().setMaterial(material(name))
      .setAttribute('POSITION', make(new Float32Array(positions), 'VEC3'))
      .setAttribute('NORMAL', make(new Float32Array(normals), 'VEC3'))
      .setIndices(make(new Uint32Array(index), 'SCALAR')))
  }
  steer.setTranslation(wheelCentres[side])
  wheel.setExtras({ ...wheel.getExtras(), radius: cy })
  console.log(`${wheelName}: ${built.map(b => `${b.name} ${b.faces.length}`).join(', ')}`)
})
await document.transform(prune({ keepLeaves: true }))
await io.write(file, document)
const moving = root.listNodes().filter(n => n.getExtras().moves).map(n => n.getName())
console.log(`bake the shade again: python -B scripts/glb-bake-occlusion.py --moving=${moving.join(',')} ${file}`)
