import * as THREE from 'three'
import { grenadier, dressOf } from '/core3d/actor/derived/ww2/GermanLowpoly.js'
import { mountainTroops } from '/core3d/actor/derived/ww2/heerUnits.js'
import withClips from '/core3d/actor/characters/withClips.js'
import { clips, modelsOf as bomberModels } from '/core3d/actor/soldiers/Bomber.js'
import { models as cannonModels, hitModel, wreckModel } from '/core3d/actor/derived/Cannon.js'

/**
 * The Germans along the road throw stick grenades at the car, as rifle fire does nothing to armour (owner). They are
 * seen from a moving car, mostly from afar, so each is the catalogue's simple rifleman of some eight hundred
 * triangles with his stick grenades, in the field uniform of mountain troops: Prinz Eugen was an SS mountain
 * division, whose own uniform the pool does not have.
 */
export const bomber = {
  description: withClips({ ...grenadier, dress: dressOf({ unit: mountainTroops }) }, clips),
  grenade: 'stick',
}

/** What to load for the Germans: the bombers and the field gun of Kraljevo, with its damaged and destroyed looks. */
export const models = [...bomberModels(bomber), ...cannonModels, hitModel, wreckModel]

/**
 * The ambushes along the road, each `at` metres from the start: its men behind short dry-stone walls, `aside` metres
 * off the road's middle (+ on its right as it runs) and `ahead` metres along it from the ambush; and whether a `barricade` of logs blocks the road `barricade` metres before it.
 */
export const ambushes = [
  { at: 260, men: [{ aside: 14, ahead: 0 }, { aside: 16, ahead: 8 }, { aside: -15, ahead: 4 }] },
  { at: 520, barricade: 25, men: [{ aside: 12, ahead: 0 }, { aside: 15, ahead: 9 }, { aside: -13, ahead: -6 },
    { aside: -16, ahead: 6 }] },
  { at: 820, men: [{ aside: -14, ahead: 0 }, { aside: -17, ahead: 10 }, { aside: 15, ahead: 5 }] },
  { at: 1080, barricade: 25, men: [{ aside: 13, ahead: 0 }, { aside: 16, ahead: 10 }, { aside: -14, ahead: 3 },
    { aside: -17, ahead: 12 }] },
  { at: 1340, men: [{ aside: 15, ahead: 0 }, { aside: -15, ahead: 6 }, { aside: -18, ahead: 14 }] },
  { at: 1620, barricade: 25, men: [{ aside: 12, ahead: 0 }, { aside: -12, ahead: 2 }, { aside: 16, ahead: 11 },
    { aside: -16, ahead: 12 }] },
]

/**
 * The anti-tank guns by the road, each `at` metres from the start and `aside` metres off its middle, by an ambush
 * without logs, so that the car drives past at speed. Prinz Eugen's own anti-tank guns of 1943 are not recorded; the
 * pool has no Pak 36, so they are the field gun of Kraljevo (owner). How many and where is a first guess.
 */
export const guns = [{ at: 840, aside: 22 }, { at: 1360, aside: -22 }]

/** How long a man's wall is, in metres, and how far before him toward the road it stands. */
const cover = { length: 3, before: 1.2 }

/** The place on the road of `curve` `at` metres from its start, and the way it runs there. */
export function roadAt(curve, at) {
  const u = THREE.MathUtils.clamp(at / curve.getLength(), 0, 1)
  return { point: curve.getPointAt(u), way: curve.getTangentAt(u) }
}

/** Where `gun` stands by the road of `curve`, `{ x, z }`, and the `front` of it on the road. */
export function gunPlace(curve, { at, aside }) {
  const { point, way } = roadAt(curve, at)
  return { x: point.x - way.z * aside, z: point.z + way.x * aside, front: { x: point.x, z: point.z } }
}

/**
 * Where the men of `ambush` stand by the road of `curve`, `{ x, z }`, facing it, and the lines of their walls,
 * between them and the road.
 */
export function ambushPlaces(curve, ambush) {
  return ambush.men.map(({ aside, ahead }) => {
    const { point, way } = roadAt(curve, ambush.at + ahead)
    const x = point.x - way.z * aside, z = point.z + way.x * aside
    // toward the road, and along it
    const back = Math.sign(aside), wx = way.z * back, wz = -way.x * back
    const mx = x + wx * cover.before, mz = z + wz * cover.before, half = cover.length / 2
    const wall = [[mx - way.x * half, mz - way.z * half], [mx + way.x * half, mz + way.z * half]]
    return { x, z, front: { x: point.x, z: point.z }, wall }
  })
}

/** Logs across the road, `count` of them, `length` long and `thick`, of `mass` kilograms each, piled two high. */
const logs = { count: 5, length: 6, thick: .45, mass: 250 }
const wood = new THREE.MeshLambertMaterial({ color: 0x6b5139 })

/**
 * A barricade of logs across the road of `curve` `at` metres from its start, on the ground `groundAt` gives, loose on
 * `physics`: an armoured car of five to eight tonnes shoves it aside, slowly.
 */
export function barricadeAt(physics, curve, at, groundAt) {
  const { point, way } = roadAt(curve, at)
  // a log, upright as made, is laid on its side along x, which then turns across the road; so its body is turned too
  const yaw = Math.atan2(way.x, way.z)
  for (let i = 0; i < logs.count; i++) {
    const row = i < 3 ? 0 : 1, along = row ? (i - 3.5) * logs.thick : (i - 1) * logs.thick
    const x = point.x + way.x * along, z = point.z + way.z * along
    const log = new THREE.Mesh(new THREE.CylinderGeometry(logs.thick / 2, logs.thick / 2, logs.length, 8), wood)
    log.position.set(x, groundAt(x, z) + logs.thick * (row + .5) + .05, z)
    log.rotation.set(0, yaw, Math.PI / 2, 'YXZ')
    log.castShadow = log.receiveShadow = true
    physics.add(log, logs.mass)
  }
}
