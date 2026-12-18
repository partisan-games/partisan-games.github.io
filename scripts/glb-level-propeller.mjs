/**
 * Level a plane modelled as it stands on the ground, its nose up: turn the whole model about the origin of its scene, in
 * the vertices of each part, so the shaft of its propellers (the axis along which their vertices, seen from the side,
 * spread least) lies level. The turn is about the axis across the plane (x) only, so the wings stay as they were. Nodes
 * keep their places and axes, so a propeller still turns about the axis of its node nearest the line of flight, now
 * along its shaft. Prints the angle and how a point of the scene, such as a muzzle, moves: `[x, y, z]`
 * becomes the matrix times it.
 *
 * node scripts/glb-level-propeller.mjs model.glb [Propeller]
 * Parts named, or under a node named, with the second argument first are the propellers; the model is written back in
 * place, without Draco: compress it again with glb-draco.mjs, which keeps the project's precision.
 */
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import draco3d from 'draco3dgltf'

const [file, prefix = 'Propeller'] = process.argv.slice(2)
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule() })
const doc = await io.read(file)
doc.getRoot().listExtensionsUsed().find(extension => extension.extensionName === 'KHR_draco_mesh_compression')?.dispose()
const nodes = doc.getRoot().listNodes()
const meshNodes = nodes.filter(node => node.getMesh())
for (const node of meshNodes)
  if (node.getMesh().listParents().filter(p => p.propertyType === 'Node').length > 1) throw new Error(`${node.getName()} shares its mesh`)

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const unit = v => v.map(x => x / Math.hypot(...v))
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

// affine maps as a 3 × 3 `linear` part (rows) and a `shift`
const ofMatrix = m => ({ linear: [0, 1, 2].map(r => [m[r], m[4 + r], m[8 + r]]), shift: [m[12], m[13], m[14]] })
const apply = ({ linear, shift }, v) => linear.map((row, r) => dot(row, v) + shift[r])
const compose = (a, b) => ({ linear: a.linear.map(row => [0, 1, 2].map(col => dot(row, b.linear.map(r => r[col])))),
  shift: apply(a, b.shift) })
const transpose = m => [0, 1, 2].map(r => m.map(row => row[r]))
function invert({ linear: m, shift }) {
  const cofactors = [0, 1, 2].map(r => cross(m[(r + 1) % 3], m[(r + 2) % 3]))
  const det = dot(m[0], cofactors[0])
  const linear = transpose(cofactors).map(row => row.map(x => x / det))
  return { linear, shift: linear.map(row => -dot(row, shift)) }
}

/**
 * The direction, in the plane of the plane's height and length (y, z), along which the points seen from the side spread
 * least: the smallest eigenvector of their covariance there. Seen from the side the blades spread across the shaft and
 * only their twist along it; in three dimensions a two-bladed propeller spreads as little along its chord as along its
 * shaft, which leaned the shaft sideways (Hs 123 (52+A13), 3°) and the turn rolled the wings.
 */
function leastSpread(points) {
  const [cy, cz] = [1, 2].map(k => points.reduce((sum, p) => sum + p[k], 0) / points.length)
  let [yy, yz, zz] = [0, 0, 0]
  for (const p of points) {
    yy += (p[1] - cy) ** 2
    yz += (p[1] - cy) * (p[2] - cz)
    zz += (p[2] - cz) ** 2
  }
  const least = (yy + zz) / 2 - Math.hypot((yy - zz) / 2, yz)
  return unit(Math.abs(yz) > 1e-12 ? [0, yz, least - yy] : yy < zz ? [0, 1, 0] : [0, 0, 1])
}

const vertices = nodes => nodes.flatMap(node => {
  const world = ofMatrix(node.getWorldMatrix())
  return node.getMesh().listPrimitives().flatMap(p => {
    const a = p.getAttribute('POSITION')
    return Array.from({ length: a.getCount() }, (_, i) => apply(world, a.getElement(i, [])))
  })
})
const under = (node, name) => node && (node.getName() === name || under(node.getParentNode(), name))

const propellers = nodes.filter(n => n.getName().startsWith(prefix) && !n.getParentNode()?.getName().startsWith(prefix))
if (!propellers.length) throw new Error(`no part named ${prefix}…`)
// one shaft for all, pointing the same way
const axes = propellers.map(p => leastSpread(vertices(meshNodes.filter(n => under(n, p.getName())))))
const shaft = unit(axes.reduce((sum, a) => sum.map((x, k) => x + Math.sign(dot(a, axes[0])) * a[k]), [0, 0, 0]))
const level = unit([shaft[0], 0, shaft[2]])
const angle = Math.acos(Math.min(1, dot(shaft, level)))
// Rodrigues: turn by `angle` about shaft × level, taking the shaft onto the level
const k = unit(cross(shaft, level))
const [s, c] = [Math.sin(angle), Math.cos(angle)]
const matrix = [0, 1, 2].map(r => [0, 1, 2].map(col => (r === col ? c : 0) + (1 - c) * k[r] * k[col] +
  s * [[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]][r][col]))
const turn = { linear: matrix, shift: [0, 0, 0] }

const turned = new Set()
for (const node of meshNodes) {
  // the turn in the part's own space: out to the scene, turned, and back
  const world = ofMatrix(node.getWorldMatrix())
  const local = compose(invert(world), compose(turn, world))
  const normals = transpose(invert(local).linear)
  for (const p of node.getMesh().listPrimitives()) {
    const maps = { POSITION: v => apply(local, v), NORMAL: v => unit(normals.map(row => dot(row, v))),
      TANGENT: v => [...unit(local.linear.map(row => dot(row, v))), v[3]] }
    for (const [semantic, map] of Object.entries(maps)) {
      const a = p.getAttribute(semantic)
      if (turned.has(a)) throw new Error(`${node.getName()} shares its ${semantic} with another part`)
      if (a) turned.add(a)
      for (let i = 0; i < (a?.getCount() ?? 0); i++) a.setElement(i, map(a.getElement(i, [])))
    }
  }
}
await io.write(file, doc)
console.log(`turned by ${(angle * 180 / Math.PI).toFixed(2)}°; a point goes to`, JSON.stringify(matrix.map(row => row.map(x => +x.toFixed(6)))))
