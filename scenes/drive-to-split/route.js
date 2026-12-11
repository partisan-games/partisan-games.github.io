import * as THREE from 'three'
import { createFlag, createTremplin } from '/core3d/geometry/index.js'
import { createRock, rockMaterial } from '/core3d/geometry/rocks.js'
import { trees } from '/core3d/actor/nature/Tree.js'
import { loadedModel } from '/core3d/assets/models.js'
import { Ammo, createRigidBody } from '/core3d/physics/index.js'

/** The seconds the courier has from the start to the staff. */
export const timeLimit = 180
/** How near the car must pass a landmark, in metres along the ground. */
export const passDistance = 7

/**
 * The route over the 257 m map: the start, the landmarks of the karst the courier passes in order (a boulder or a lone
 * tree, not a race flag; owner), the staff house, and the ramps between two landmarks.
 */
export const route = {
  // on level ground, where the car does not roll away before the player drives
  start: { x: -104, z: -60 },
  landmarks: [{ x: -40, z: -60, kind: 'rock' }, { x: 30, z: -90, kind: 'lowpoly-dead' }, { x: 90, z: -20, kind: 'rock' },
    { x: 60, z: 60, kind: 'burnt-oak' }, { x: -10, z: 40, kind: 'rock' }],
  staff: { x: -80, z: 100 },
  ramps: [[0, 1], [2, 3]],
}

/**
 * The ground height at `x, z` of a heightfield made by `getHeightData` and lifted by `lift`, as `createTerrain` places
 * it: one sample a metre, the first row at the far edge (−z).
 */
export function heightAt({ data, width, depth }, lift, { x, z }) {
  const column = THREE.MathUtils.clamp(Math.round(x + (width - 1) / 2), 0, width - 1)
  const row = THREE.MathUtils.clamp(Math.round(z + (depth - 1) / 2), 0, depth - 1)
  return data[row * width + column] + lift
}

/** The turn about y that faces from `from` toward `to`, for a model whose front is +z. */
export const yawToward = (from, to) => Math.atan2(to.x - from.x, to.z - from.z)

/** The tree models the landmarks need loaded. */
export const landmarkModels = [...new Set(route.landmarks.map(({ kind }) => kind))]
  .filter(kind => trees[kind]).map(kind => trees[kind].model)

const karst = rockMaterial()

// a boulder of some hundred tonnes the car cannot move, and the loose stones around it, a few hundred kilograms at most
const boulder = { width: 4, height: 3, depth: 3.5 }
const stones = { count: 6, size: [.4, .65], ring: [3.2, 5] }
// kilograms a cubic metre of limestone; a rough stone fills about half of its box
const limestone = 2600 * .5

/** A tree of `trees` standing on the ground at `place`. */
export function treeAt(ground, place) {
  const tree = loadedModel(trees[place.kind].model).clone(true)
  tree.position.set(place.x, ground(place) - .3, place.z)
  return tree
}

/** A rock of `size` resting on the ground at `place`, centred on its middle, as a body turns about it. */
function rockAt(ground, place, size, sink) {
  const rock = createRock({ ...size, material: karst })
  rock.geometry.translate(0, -size.height / 2, 0)
  rock.position.set(place.x, ground(place) - sink + size.height / 2, place.z)
  return rock
}

/** Gives `rock` a body of its own shape, so the car glances off its faces, of `mass` (0 for one that never moves). */
function withHull(physics, rock, mass) {
  const hull = physics.own(new Ammo.btConvexHullShape())
  hull.setMargin(.02)
  const point = physics.own(new Ammo.btVector3())
  const { position } = rock.geometry.attributes
  for (let i = 0; i < position.count; i++) {
    point.setValue(position.getX(i), position.getY(i), position.getZ(i))
    hull.addPoint(point, i === position.count - 1)
  }
  rock.userData.body = createRigidBody({ own: physics.own, mesh: rock, mass, shape: hull, friction: .8 })
  physics.add(rock, mass)
  return rock
}

/** A karst boulder at `place`, fixed, with loose stones scattered around it that the car can knock aside. */
export function boulderAt(physics, ground, place) {
  withHull(physics, rockAt(ground, place, boulder, .3), 0)
  const { randFloat } = THREE.MathUtils
  for (let i = 0; i < stones.count; i++) {
    const angle = (i + Math.random() * .6) / stones.count * Math.PI * 2, distance = randFloat(...stones.ring)
    const at = { x: place.x + Math.sin(angle) * distance, z: place.z + Math.cos(angle) * distance }
    const width = randFloat(...stones.size)
    const size = { width, height: width * .75, depth: width * .9 }
    withHull(physics, rockAt(ground, at, size, .05), size.width * size.height * size.depth * limestone)
  }
}

/** A flag standing on the ground at `place`. */
export function flagAt(ground, place) {
  const flag = createFlag()
  flag.position.set(place.x, ground(place), place.z)
  return flag
}

/** A ramp halfway between two places, rising toward the second, its low edge in the ground. */
export function rampBetween(ground, from, to) {
  const ramp = createTremplin({ color: 0x9a9890 })
  const middle = { x: (from.x + to.x) / 2, z: (from.z + to.z) / 2 }
  ramp.position.set(middle.x, ground(middle) - 1.5, middle.z)
  ramp.quaternion.setFromEuler(new THREE.Euler(-Math.PI / 15, yawToward(from, to), 0, 'YXZ'))
  return ramp
}

/** The courier's progress: the next landmark to pass, then the staff, which ends the drive. */
export class Course {
  passed = 0

  get done() {
    return this.passed > route.landmarks.length
  }

  get next() {
    return route.landmarks[this.passed] ?? route.staff
  }

  /** Counts the next landmark or the staff once the car at `place` is near it; returns whether it did. */
  reach(place) {
    if (this.done || Math.hypot(place.x - this.next.x, place.z - this.next.z) > passDistance) return false
    this.passed++
    return true
  }
}
