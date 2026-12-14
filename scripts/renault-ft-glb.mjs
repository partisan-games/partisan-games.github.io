/**
 * The Renault FT of its FBX as a GLB whose turret a game turns and whose gun it raises: nodes `turret`, its child `gun`
 * and the gun's child `muzzle`, the parts an `EnemyTank` aims with (`core3d/actor/derived/turretAim.js`). The FBX is
 * one mesh of loose triangles, its turret the last of them and its gun a run among those; the hull keeps the rest in
 * their order, as `core3d/actor/derived/RenaultTracks.js` finds the belts by their place in it. The geometry, its
 * normals and UVs stay as they are, each part moved only into the frame of its node.
 *
 * node --import ./tests/unit/setup/register.js scripts/renault-ft-glb.mjs
 *
 * No Draco: it would reorder the triangles the belts are found by. Each attribute apart, not interleaved, as the belts
 * rewrite the UVs of their own copy.
 */
import fs from 'node:fs'
import { Document, NodeIO, VertexLayout } from '@gltf-transform/core'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'

const folder = 'assets/models/tank/renault-ft/'
// the first vertex of the turret and the run of the gun, in the FBX's triangles: its housing, then the barrel and the
// tube under it, each a square prism hardly out of the housing, drawn here as a round one of `sides` that reaches
// `end`, about 25 cm out, the lower one raised to lie against the barrel, as the two stand before the mantlet of the FT
// in Belgrade's military museum (photo, owner)
const turretFrom = 2214
const gun = [2334, 2472]
const housing = [2334, 2412]
const barrel = { run: [2412, 2442], end: 152 }
const tubes = [barrel, { run: [2442, 2472], end: 147, under: barrel }]
const sides = 12
// the turret's walls, the ring of its first triangles, give its upright axis
const walls = [2214, 2262]
// the FT's own limits are on record only in games; those of its 37 mm SA 18 in the R35's APX-R turret
// (littlewars.se/french1940/r35.html), an approximation
const elevation = [-16, 20]

const bytes = fs.readFileSync(folder + 'textured.fbx')
const imported = new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
const source = imported.getObjectByName('GUN_FT17P_LP')
const { position, normal, uv } = source.geometry.attributes
if (position.count !== 2592) throw new Error(`The FBX has ${position.count} vertices, not the 2592 this cut is for`)

/** The bounds of the vertices `from` to `to`, per axis. */
function bounds(from, to) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity]
  for (let i = from; i < to; i++) for (let a = 0; a < 3; a++) {
    min[a] = Math.min(min[a], position.getComponent(i, a))
    max[a] = Math.max(max[a], position.getComponent(i, a))
  }
  return { min, max, middle: min.map((v, a) => (v + max[a]) / 2) }
}

const wallBounds = bounds(...walls)
const turretBounds = bounds(turretFrom, position.count)
const gunBounds = bounds(...gun)
// the turret turns about the middle of its walls, from their foot
const turretAt = [wallBounds.middle[0], turretBounds.min[1], wallBounds.middle[2]]
// the gun rises about its breech, where it leaves the turret's front, and fires from its tip; it points along +z
const gunAt = [gunBounds.middle[0], gunBounds.middle[1], gunBounds.min[2]]
const barrelBounds = bounds(...barrel.run)
const muzzleAt = [barrelBounds.middle[0], barrelBounds.middle[1], barrel.end]

const document = new Document()
const buffer = document.createBuffer()
const material = document.createMaterial(source.material.name).setRoughnessFactor(1).setMetallicFactor(0)
const scene = document.createScene()

/** The vertices `from` to `to` of the FBX, each its place, normal and UV. */
const vertices = (from, to) => Array.from({ length: to - from }, (_, k) => [position, normal, uv]
  .map(attribute => Array.from({ length: attribute.itemSize }, (_, a) => attribute.getComponent(from + k, a))))

const minus = (a, b) => a.map((v, i) => v - b[i])
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x]
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0)

/**
 * The square prism of the vertices of `run`, lying along z, as a round one of `sides` through its corners up to `end`,
 * open at the back, which lies in the housing; its UV the middle of the prism's. A tube `under` another lies against it.
 */
const radiusOf = ([from, to]) => {
  const { min, max } = bounds(from, to)
  return (max[0] - min[0]) / 2
}
function tube({ run: [from, to], end, under }) {
  const { min, middle } = bounds(from, to)
  const max = [0, 0, end]
  const radius = radiusOf([from, to])
  if (under) middle[1] = bounds(...under.run).middle[1] - radiusOf(under.run) - radius
  const picture = vertices(from, to).reduce((sum, [, , [u, v]]) => [sum[0] + u, sum[1] + v], [0, 0]).map(v => v / (to - from))
  const round = (angle, z) => [middle[0] + radius * Math.cos(angle), middle[1] + radius * Math.sin(angle), z]
  const out = angle => [Math.cos(angle), Math.sin(angle), 0]
  const made = []
  // a triangle facing the way of its normals, whichever order its corners come in
  const triangle = corners => {
    const [a, b, c] = corners.map(([place]) => place)
    const facing = dot(cross(minus(b, a), minus(c, a)), corners[0][1]) > 0
    made.push(...(facing ? corners : [corners[0], corners[2], corners[1]]).map(([place, n]) => [place, n, picture]))
  }
  for (let k = 0; k < sides; k++) {
    const [a, b] = [k, k + 1].map(i => i / sides * 2 * Math.PI)
    triangle([[round(a, min[2]), out(a)], [round(b, min[2]), out(b)], [round(b, max[2]), out(b)]])
    triangle([[round(a, min[2]), out(a)], [round(b, max[2]), out(b)], [round(a, max[2]), out(a)]])
    triangle([[[middle[0], middle[1], max[2]], [0, 0, 1]], [round(a, max[2]), [0, 0, 1]], [round(b, max[2]), [0, 0, 1]]])
  }
  return made
}

/** A mesh of `made`, vertices of three each a triangle, moved by `-origin`. */
function part(name, made, origin = [0, 0, 0]) {
  const accessor = (array, type) => document.createAccessor().setType(type).setArray(new Float32Array(array)).setBuffer(buffer)
  const primitive = document.createPrimitive().setMaterial(material)
    .setAttribute('POSITION', accessor(made.flatMap(([place]) => minus(place, origin)), 'VEC3'))
    .setAttribute('NORMAL', accessor(made.flatMap(([, n]) => n), 'VEC3'))
    .setAttribute('TEXCOORD_0', accessor(made.flatMap(([, , picture]) => picture), 'VEC2'))
  return document.createMesh(name).addPrimitive(primitive)
}

const hull = document.createNode(source.name).setMesh(part(source.name, vertices(0, turretFrom)))
  .setTranslation(source.position.toArray()).setRotation(source.quaternion.toArray())
const turret = document.createNode('turret').setMesh(part('turret', [...vertices(turretFrom, gun[0]), ...vertices(gun[1], position.count)], turretAt))
  .setTranslation(turretAt).setExtras({ moves: 1 })
const gunNode = document.createNode('gun').setMesh(part('gun', [...vertices(...housing), ...tubes.flatMap(tube)], gunAt))
  .setTranslation(minus(gunAt, turretAt)).setExtras({ moves: 1, elevation })
const muzzle = document.createNode('muzzle').setTranslation(minus(muzzleAt, gunAt))
gunNode.addChild(muzzle)
turret.addChild(gunNode)
hull.addChild(turret)
scene.addChild(document.createNode('RenaultFT').addChild(hull))

await new NodeIO().setVertexLayout(VertexLayout.SEPARATE).write(folder + 'model.glb', document)
console.log({ turretAt, gunAt, muzzleAt })
