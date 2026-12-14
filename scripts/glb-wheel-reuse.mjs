/**
 * Makes every wheel of a vehicle the same wheel: one good wheel is copied to each wheel position, mirrored for the other
 * side, and the geometry that was there goes. For models whose wheels the cut of `stl-to-glb.py` or the decimation left
 * different (a broken wheel, a hub in tyre colour, a differently coloured one). The wheel is one piece or a few pieces of
 * different materials, so its triangles are taken from every primitive and each copy lands in the primitive it came from.
 * Normals of the copies are computed from the wheel's shape, as `glb-wheels.py` does; points, UVs and shade are copied.
 *
 * node scripts/glb-wheel-reuse.mjs <repo path of the model> [file to change] [out file]
 *
 * The file is an un-Draco'd copy (`node scripts/glb-draco.mjs --undo`); afterwards the pictures go to WebP and the
 * geometry back under Draco. Check the counts it prints per wheel: the source must be the wheel the others should
 * be, and the triangles must not grow. A spec has `axle`, `up` and `forward` (indices of the coordinate axes of the mesh),
 * `mirror` (the axle coordinate of the plane between the sides), `centre` (up coordinate of the axles), `radius`,
 * `inner` and `outer` (distances from the mirror plane that bound the wheel), `forwards` (where the wheels are along the
 * forward axis), `source` (`[side, forward]`, side -1 or 1 as the sign of the wheel's axle coordinate from `mirror`) and
 * `pieces`: `region` takes the triangles inside the cylinder, `component` only the connected pieces lying inside it
 * (a wheel next to a mudguard it touches), `nodes` the meshes of wheel nodes named in `nodes` (each keeps its node and extras; `source` is a node name).
 * `apart` moves the source wheel's own copy that far along the forward axis, when its hub is fused to the hull wall and so stays one
 * piece with the hull for `glb-wheels.py`; the other copies are clean.
 * `spares` (`nodes` mode) places the same wheel where the model has a spare wheel, which stays part of the hull, turned about its
 * own middle so that its outer face looks along `outward`, with its middle at `centre`: the hull's triangles inside the
 * cylinder about the axis through `centre` along `outward`, of `radius`, between `from` and `to` along it, give way to it.
 * `donor` names another model of the same frame and materials whose source wheel is taken instead, when none of the
 * model's own wheels is good. `fit` is for a donor of another size and axes (the Puma's, from the 234/4): `scale`, `axes`
 * (for each axis of this model, `[axis of the donor, sign]`; a turn, so the wheel is not mirrored), `materials` (the donor's
 * material name -> this model's, for the hub, whose `uv` is a point of this model's picture of the colour of the paint),
 * `file` (a lighter copy of the donor wheel, one node, decimated by `glb-decimate.py` tyre and hub apart, read instead of the donor model),
 * `added` (donor materials this model lacks, such as `tyre`: made in the hull's mesh), and `node`, the donor's wheel node when
 * the donor is cut already (else the wheel is the triangles in the donor's own spec, a donor not yet cut). The wheel is put where this model's
 * own `source` is. The triangle count may grow then: the donor's wheel has more of them.
 */
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import draco3d from 'draco3dgltf'

const SPECS = {
  // 234/3: tyre, hub in the paint and the outer cap; the first wheel on the left
  'assets/models/vehicle/armored-car/sdkfz-234-3/model.glb': {
    axle: 0, up: 1, forward: 2, mirror: 0, centre: 10, radius: 10.6, inner: 14.8, outer: 21.4,
    forwards: [-38.7, -14.75, 11.65, 35.7], pieces: 'region', donor: 'assets/models/vehicle/armored-car/sdkfz-234-4/model.glb'
  },
  'assets/models/vehicle/armored-car/sdkfz-234-4/model.glb': {
    axle: 0, up: 1, forward: 2, mirror: 0, centre: 10, radius: 10.6, inner: 14.8, outer: 21.4,
    forwards: [-33.25, -9.3, 17.2, 41.2], source: [-1, 17.2], pieces: 'region', apart: .01
  },
  // 8-Rad: x forward, the axle is z; the tyre is one mesh, the hub and cap are part of the paint
  'assets/models/vehicle/armored-car/sdkfz-232-8rad/model.glb': {
    axle: 2, up: 1, forward: 0, mirror: 0, centre: 4.36, radius: 4.5, inner: 5.7, outer: 8.5,
    forwards: [-20.35, -7.35, 7.25, 20.25], source: [1, 7.25], pieces: 'region'
  },
  // wheels that are nodes of their own: the origin of each is the middle of its tyre, the axle is x
  'assets/models/vehicle/armored-car/sdkfz-233/model.glb': {
    axle: 0, up: 1, forward: 2, mirror: 0, pieces: 'nodes', source: 'wheel-rear-left',
    // the spare on the rear plate, which lies at z 103.5
    spares: [{ centre: [0, 43.1, 108.4], outward: [0, 0, 1], radius: 19.2, from: -5.1, to: 9.8 }],
    nodes: ['front', 'middle-1', 'middle-2', 'rear'].flatMap(axle => ['left', 'right'].map(side => `wheel-${axle}-${side}`))
  },
  'assets/models/vehicle/armored-car/sdkfz-251/model.glb': {
    axle: 0, up: 1, forward: 2, mirror: 0, pieces: 'nodes', source: 'wheel-front-right', nodes: ['wheel-front-left', 'wheel-front-right']
  },
  'assets/models/vehicle/armored-car/sdkfz-234-puma/model.glb': {
    // the spare on the rear plate leans, its outer face looking down and back
    spares: [{ centre: [-76.69, -26.8, -0.98], outward: [0, -0.754, -0.657], radius: 5.3, from: -2.2, to: 2.2 }],
    axle: 0, up: 2, forward: 1, mirror: -76.4, centre: -2.6, radius: 5.1, inner: 7.6, outer: 11.6,
    forwards: [-18.75, -5.9, 7.75, 20.45], source: [-1, -18.75], pieces: 'component',
    // the same chassis as the 234/4, whose wheel is twice the size here, its axle x, up y, front -z (this model: up z, front +y);
    // the hub takes the picture's tan at the hub of the old wheel
    donor: 'assets/models/vehicle/armored-car/sdkfz-234-4/model.glb',
    fit: { file: 'assets/models/vehicle/armored-car/sdkfz-234-puma/wheel.glb', scale: .5, axes: [[0, 1], [2, -1], [1, 1]], node: 'wheel-rear-left', materials: { paint: '01_-_Default1' }, uv: [0.9375, 0.1758], added: ['tyre'] }
  },
  // the BA-20 of Night Sky Miniatures (1:56, mm): its print wheels, 5000 triangles each, give way to the BA-64's low poly
  // wheel (wheel.glb, cut from it with the tyre outside a radius of 6.7 as `tyre`), the same 7.00-16 tyre, scaled from
  // its 20.94 to this model's 14. The spare stays the print's: it is fused with the rear plate, which has no face behind
  // it, so a smaller wheel in its place leaves a hole
  'assets/models/vehicle/armored-car/ba-20/model.glb': {
    axle: 0, up: 1, forward: 2, mirror: 0, centre: 7, radius: 7.4, inner: 10.8, outer: 15.6,
    forwards: [-26.67, 23.33], source: [1, -26.67], pieces: 'region',
    donor: 'assets/models/vehicle/armored-car/ba-20/wheel.glb',
    fit: { file: 'assets/models/vehicle/armored-car/ba-20/wheel.glb', scale: .6686, axes: [[0, 1], [1, 1], [2, 1]], node: 'wheel' }
  },
  // the M3A1 Scout Car of the print set (1:100, mm): its print tyres, fused with the rims and mudguards, give way to the
  // BA-20's wheel from the BA-64, scaled from 20.94 to this model's 10.1 (the 8.25-20 tyre is larger than the 7.00-16)
  'assets/models/vehicle/armored-car/m3a1-scout-car/model.glb': {
    axle: 0, up: 1, forward: 2, mirror: -.06, centre: 5.05, radius: 5.25, inner: 7.5, outer: 10.25,
    forwards: [-16.97, 14.75], source: [1, -16.97], pieces: 'region',
    donor: 'assets/models/vehicle/armored-car/ba-20/wheel.glb',
    fit: { file: 'assets/models/vehicle/armored-car/ba-20/wheel.glb', scale: .4823, axes: [[0, 1], [1, 1], [2, 1]], node: 'wheel' }
  },
  // the BA-64's wheel alone, its node on the right side of the axle
  'assets/models/vehicle/armored-car/ba-20/wheel.glb': { axle: 0, mirror: 0 }
}

const SMOOTH_ANGLE = 35
const WELD = 1000
const [key, file = key, out = file] = process.argv.slice(2)
const spec = SPECS[key]
if (!spec) throw new Error(`no spec for ${key}`)
const { axle: A, up: U, forward: F } = spec
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule() })
const document = await io.read(file)
const donorDocument = spec.donor && await io.read(spec.fit?.file ?? spec.donor)

// materials of the donor this model lacks, each with a primitive of its own in the mesh of the model's largest primitive
for (const name of spec.fit?.added ?? []) {
  const from = donorDocument.getRoot().listMaterials().find(m => m.getName() === name)
  const material = document.createMaterial(name).setBaseColorFactor(from.getBaseColorFactor())
    .setRoughnessFactor(from.getRoughnessFactor()).setMetallicFactor(from.getMetallicFactor())
  const buffer = document.getRoot().listBuffers()[0]
  const empty = (type, array) => document.createAccessor().setType(type).setArray(array).setBuffer(buffer)
  const largest = document.getRoot().listMeshes().flatMap(mesh => mesh.listPrimitives().map(primitive => ({ mesh, primitive })))
    .reduce((a, b) => a.primitive.getIndices().getCount() >= b.primitive.getIndices().getCount() ? a : b)
  largest.mesh.addPrimitive(document.createPrimitive().setMaterial(material).setIndices(empty('SCALAR', new Uint16Array(0)))
    .setAttribute('POSITION', empty('VEC3', new Float32Array(0))).setAttribute('NORMAL', empty('VEC3', new Float32Array(0))))
}

const primitivesOf = document => document.getRoot().listMeshes().flatMap(mesh => mesh.listPrimitives().map(primitive => ({ mesh, primitive }))).map(({ mesh, primitive }) => {
  const semantics = primitive.listSemantics()
  const accessors = Object.fromEntries(semantics.map(s => [s, primitive.getAttribute(s)]))
  const count = accessors.POSITION.getCount()
  const vertices = Array.from({ length: count }, (_, i) => Object.fromEntries(semantics.map(s => [s, accessors[s].getElement(i, [])])))
  const index = primitive.getIndices().getArray()
  const triangles = []
  for (let i = 0; i < index.length; i += 3) triangles.push([vertices[index[i]], vertices[index[i + 1]], vertices[index[i + 2]]])
  return { mesh, primitive, semantics, accessors, triangles, name: primitive.getMaterial()?.getName() }
})
const prims = primitivesOf(document)
const before = prims.reduce((sum, p) => sum + p.triangles.length, 0)

const centroid = triangle => [0, 1, 2].map(axis => (triangle[0].POSITION[axis] + triangle[1].POSITION[axis] + triangle[2].POSITION[axis]) / 3)
const weldKey = position => position.map(v => Math.round(v * WELD)).join(',')
const SLACK = 0.1
const inside = (point, side, forward, slack = 0, { mirror, inner, outer, centre, radius } = spec) => {
  const offset = (point[A] - mirror) * side
  return offset > inner - slack && offset < outer + slack && Math.hypot(point[F] - forward, point[U] - centre) < radius + slack
}

// connected pieces, welded by position across all primitives
const parent = new Map()
const find = key => {
  let k = key
  while (parent.get(k) !== k) {
    parent.set(k, parent.get(parent.get(k)))
    k = parent.get(k)
  }
  return k
}
const piece = new Map()
if (spec.pieces === 'component') {
  const unit = 50
  const quantum = p => p.map(v => Math.round(v * unit)).join(',')
  for (const p of prims) for (const t of p.triangles) for (const v of t) parent.set(quantum(v.POSITION), quantum(v.POSITION))
  for (const p of prims) for (const t of p.triangles) for (const v of t.slice(1)) {
    const a = find(quantum(t[0].POSITION))
    const b = find(quantum(v.POSITION))
    if (a !== b) parent.set(b, a)
  }
  for (const p of prims) for (const t of p.triangles) {
    const root = find(quantum(t[0].POSITION))
    piece.set(root, [...piece.get(root) ?? [], t])
  }
}

/** The triangles of the wheel at this place, per primitive. */
const wheelTriangles = (side, forward) => {
  const taken = new Set()
  if (spec.pieces === 'region') {
    for (const p of prims) for (const t of p.triangles) if (inside(centroid(t), side, forward)) taken.add(t)
  } else
    for (const triangles of piece.values()) {
      const points = triangles.flatMap(t => t.map(v => v.POSITION))
      if (triangles.length > 20 && points.every(v => inside(v, side, forward, SLACK)))
        for (const t of triangles) taken.add(t)
    }

  return prims.map(p => p.triangles.filter(t => taken.has(t)))
}

const wheels = []
if (spec.pieces === 'nodes')
  // wheels that are nodes of their own (`glb-wheels.py`): each keeps its node, extras and origin; only its mesh changes
  for (const name of spec.nodes) {
    const node = document.getRoot().listNodes().find(n => n.getName() === name)
    if (!node) throw new Error(`no node ${name}`)
    wheels.push({ name, side: Math.sign(node.getWorldTranslation()[A] - spec.mirror), forward: 0, found: prims.map(p => p.mesh === node.getMesh() ? p.triangles : []) })
  }
else
  for (const side of [-1, 1]) for (const forward of spec.forwards) wheels.push({ side, forward, found: wheelTriangles(side, forward) })

const wheelMeshes = new Set(wheels.map(w => w.name && document.getRoot().listNodes().find(n => n.getName() === w.name).getMesh()))
for (const spare of spec.spares ?? []) {
  const { centre, outward, radius, from, to } = spare
  const inCylinder = (point, slack = 0) => {
    const along = point.reduce((sum, v, i) => sum + (v - centre[i]) * outward[i], 0)
    const across = Math.hypot(...point.map((v, i) => v - centre[i] - along * outward[i]))
    return across <= radius + slack && along >= from - slack && along <= to + slack
  }
  const taken = new Set()
  if (spec.pieces === 'component')
    for (const triangles of piece.values())
      if (triangles.length > 20 && triangles.every(t => t.every(v => inCylinder(v.POSITION, SLACK)))) for (const t of triangles) taken.add(t)

  const found = prims.map(p => wheelMeshes.has(p.mesh) ? [] : p.triangles.filter(t => spec.pieces === 'component' ? taken.has(t) : inCylinder(centroid(t))))
  wheels.push({ spare, side: 0, forward: 0, found })
}
const total = found => found.reduce((sum, list) => sum + list.length, 0)
for (const w of wheels) console.log(`${w.spare ? 'spare' : 'wheel'} ${w.name ?? `${w.side < 0 ? 'L' : 'R'} ${w.forward}`}: ${w.found.map((list, i) => `${prims[i].name} ${list.length}`).join(', ')} = ${total(w.found)}`)

/** The donor's source wheel, its triangles laid out by the primitives of this model, matched by material (and fitted, with `fit`). */
async function donorWheel() {
  const donor = SPECS[spec.donor]
  const { fit } = spec
  // a donor already cut by `glb-wheels.py` has its wheels as nodes: `fit.node` names one, all its triangles are the wheel
  const node = fit?.node && donorDocument.getRoot().listNodes().find(n => n.getName() === fit.node)
  if (fit?.node && !node) throw new Error(`the donor has no node ${fit.node}`)
  const [side, forward] = node ? [Math.sign(node.getWorldTranslation()[donor.axle] - donor.mirror), 0] : donor.source
  const taken = primitivesOf(donorDocument).map(p => ({
    name: p.name,
    found: node ? (p.mesh === node.getMesh() ? p.triangles : []) : p.triangles.filter(t => inside(centroid(t), side, forward, 0, donor))
  }))
  let place = (hub, v) => v
  if (fit) {
    // a turn and a scale about the middle of the wheel's points, to the place of this model's own source wheel
    const points = taken.flatMap(t => t.found).flat().map(v => v.POSITION)
    const middle = [0, 1, 2].map(a => (Math.min(...points.map(p => p[a])) + Math.max(...points.map(p => p[a]))) / 2)
    const there = [0, 1, 2].map(a => a === A ? spec.mirror + side * (spec.inner + spec.outer) / 2 : a === U ? spec.centre : spec.source[1])
    place = (hub, v) => ({ ...v,
      POSITION: fit.axes.map(([axis, sign], a) => there[a] + fit.scale * sign * (v.POSITION[axis] - middle[axis])),
      ...hub && { TEXCOORD_0: fit.uv } })
  }
  const found = prims.map(() => [])
  for (const { name, found: list } of taken) {
    const target = prims.findIndex(q => q.name === (fit?.materials?.[name] ?? name))
    if (list.length && target < 0) throw new Error(`the donor's ${name} is not in this model`)
    if (list.length) found[target].push(...list.map(t => t.map(v => place(name in (fit?.materials ?? {}), v))))
  }
  console.log(`donor wheel: ${found.map((list, i) => `${prims[i].name} ${list.length}`).join(', ')}`)
  return { side, forward: fit ? spec.source[1] : forward, found }
}

const source = spec.donor ? await donorWheel()
  : spec.pieces === 'nodes' ? wheels.find(w => w.name === spec.source) : wheels.find(w => w.side === spec.source[0] && w.forward === spec.source[1])
if (!source) throw new Error('source wheel is not one of the wheels')

// a spare wheel is the source turned so that its outer face looks along `outward`, about the middle of its triangles
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const sourcePoints = source.found.flat().flatMap(t => t.map(v => v.POSITION))
const sourceMiddle = [0, 1, 2].map(a => (Math.min(...sourcePoints.map(p => p[a])) + Math.max(...sourcePoints.map(p => p[a]))) / 2)
const turnTo = outward => {
  // Rodrigues' rotation of the source's outer axis (its side times the axle axis) onto `outward`
  const from = [0, 1, 2].map(a => a === A ? source.side : 0)
  const axisOf = cross(from, outward)
  const sin = Math.hypot(...axisOf)
  const cos = from.reduce((sum, v, i) => sum + v * outward[i], 0)
  if (sin < 1e-9) throw new Error('a spare wheel that looks along or against the source needs a turn about another axis')
  const k = axisOf.map(v => v / sin)
  return v => {
    const kv = cross(k, v)
    const dot = k.reduce((sum, c, i) => sum + c * v[i], 0)
    return v.map((x, i) => x * cos + kv[i] * sin + k[i] * dot * (1 - cos))
  }
}
// the normals of the source, from its shape: area-weighted over the welded corners, across edges smoother than SMOOTH_ANGLE
const sub = (a, b) => a.map((v, i) => v - b[i])
const unit = v => {
  const length = Math.hypot(...v) || 1
  return v.map(x => x / length)
}
const faces = source.found.flat().map(t => ({ t, area: cross(sub(t[1].POSITION, t[0].POSITION), sub(t[2].POSITION, t[0].POSITION)) }))
const around = new Map()
for (const f of faces) for (const v of f.t) {
  const k = weldKey(v.POSITION)
  around.set(k, [...around.get(k) ?? [], f])
}
const limit = Math.cos(SMOOTH_ANGLE * Math.PI / 180)
const shaped = new Map()
for (const f of faces) {
  const own = unit(f.area)
  shaped.set(f.t, f.t.map(v => {
    const sum = [0, 0, 0]
    for (const other of around.get(weldKey(v.POSITION))) {
      const n = unit(other.area)
      if (n[0] * own[0] + n[1] * own[1] + n[2] * own[2] >= limit) for (let i = 0; i < 3; i++) sum[i] += other.area[i]
    }
    return unit(sum)
  }))
}

// copies at every wheel position; a wheel that is a node of its own takes them into its own primitive of that material
const placed = prims.map(() => [])
for (const w of wheels) prims.forEach((p, i) => {
  if (!source.found[i].length) return
  const target = spec.pieces === 'nodes' ? prims.findIndex(q => w.found[prims.indexOf(q)].length && q.name === p.name) : i
  if (target < 0) throw new Error(`wheel ${w.name} has no ${p.name} primitive`)
  const flip = !w.spare && w.side !== source.side
  const turn = w.spare && turnTo(w.spare.outward)
  for (const t of source.found[i]) {
    const corners = t.map((v, k) => {
      const copy = Object.fromEntries(Object.entries(v).map(([s, value]) => [s, [...value]]))
      copy.NORMAL = [...shaped.get(t)[k]]
      if (turn) {
        copy.POSITION = turn(copy.POSITION.map((x, a) => x - sourceMiddle[a])).map((x, a) => x + w.spare.centre[a])
        copy.NORMAL = turn(copy.NORMAL)
        return copy
      }
      copy.POSITION[F] += w.forward - source.forward + (w === source ? spec.apart ?? 0 : 0)
      if (flip) {
        copy.POSITION[A] = 2 * spec.mirror - copy.POSITION[A]
        copy.NORMAL[A] = -copy.NORMAL[A]
      }
      return copy
    })
    placed[target].push(flip ? [corners[0], corners[2], corners[1]] : corners)
  }
})

// the primitives again: what stays, then the copies, equal corners sharing a vertex
prims.forEach((p, i) => {
  const gone = new Set(wheels.flatMap(w => w.found[i]))
  const triangles = [...p.triangles.filter(t => !gone.has(t)), ...placed[i]]
  const seen = new Map()
  const vertices = []
  const index = []
  for (const t of triangles) for (const v of t) {
    const k = p.semantics.map(s => v[s].join(',')).join('|')
    if (!seen.has(k)) {
      seen.set(k, vertices.length)
      vertices.push(v)
    }
    index.push(seen.get(k))
  }
  for (const s of p.semantics) {
    const accessor = p.accessors[s]
    const size = accessor.getElementSize()
    accessor.setArray(new (accessor.getArray().constructor)(vertices.length * size))
    vertices.forEach((v, n) => accessor.setElement(n, v[s]))
  }
  const indices = p.primitive.getIndices()
  indices.setArray(vertices.length > 65535 ? Uint32Array.from(index) : Uint16Array.from(index))
  p.after = triangles.length
})
const after = prims.reduce((sum, p) => sum + p.after, 0)
console.log(`triangles ${before} -> ${after}`)
if (after > before && !spec.donor) throw new Error('triangles grew; choose a smaller source wheel')
await io.write(out, document)
