import * as THREE from 'three'
import { createFlag, createTremplin } from '/core3d/geometry/index.js'
import { createRock, rockMaterial } from '/core3d/geometry/rocks.js'
import { trees } from '/core3d/actor/nature/Tree.js'
import { loadedModel } from '/core3d/assets/models.js'
import { Ammo, createRigidBody } from '/core3d/physics/index.js'
import { mayRest } from './resting.js'

/** The seconds the courier has from the start to the staff. */
export const timeLimit = 480
/** How near the car must pass a landmark, in metres along the ground. */
export const passDistance = 7

/**
 * The route over the karst, about 2 km (owner): the start, the landmarks the courier passes in order (a boulder or a
 * lone tree, not a race flag; owner), about a hundred metres apart, the staff house, and the ramps on the road halfway
 * between two landmarks.
 */
export const route = {
  start: { x: 0, z: 0 },
  landmarks: [
    { x: 100, z: 15, kind: 'rock' }, { x: 200, z: -45, kind: 'lowpoly-dead' }, { x: 310, z: -20, kind: 'rock' },
    { x: 400, z: 60, kind: 'burnt-oak' }, { x: 500, z: 45, kind: 'rock' }, { x: 590, z: -35, kind: 'lowpoly-dead' },
    { x: 700, z: -70, kind: 'rock' }, { x: 800, z: -5, kind: 'burnt-oak' }, { x: 870, z: 90, kind: 'rock' },
    { x: 970, z: 140, kind: 'lowpoly-dead' }, { x: 1080, z: 105, kind: 'rock' }, { x: 1180, z: 160, kind: 'burnt-oak' },
    { x: 1260, z: 240, kind: 'rock' }, { x: 1360, z: 215, kind: 'lowpoly-dead' }, { x: 1460, z: 265, kind: 'rock' },
    { x: 1550, z: 330, kind: 'burnt-oak' },
  ],
  staff: { x: 1660, z: 300 },
  ramps: [[1, 2], [5, 6], [9, 10], [13, 14]],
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
  if (mass) mayRest(rock)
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

/** A ramp on the road `at` a place, rising the way the road runs `along`, its low edge in the ground. */
export function rampOn(ground, { at, along }) {
  const ramp = createTremplin({ color: 0x9a9890 })
  ramp.position.set(at.x, ground(at) - 1.5, at.z)
  ramp.quaternion.setFromEuler(new THREE.Euler(-Math.PI / 15, Math.atan2(along.x, along.z), 0, 'YXZ'))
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
