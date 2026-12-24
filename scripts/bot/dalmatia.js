/**
 * Race through Dalmatia played by the difficulty bot (`scripts/bot.js`): the scene's own init and update run on a game
 * clock of 30 frames a second, and a tactic drives the armoured car along the road in place of the arrows.
 */
import * as THREE from 'three'
import GameSession from '/core/runtime/GameSession.js'
import World from '/core/World.js'
import Dalmatia from '/scenes/dalmatia/Main.js'
import { route, timeLimit } from '/scenes/dalmatia/route.js'
import { midway, roadCurve } from '/scenes/dalmatia/road.js'
import { ambushes } from '/scenes/dalmatia/enemies.js'

const dt = 1 / 30
/** How far along the road ahead the driver looks, in metres, and how near its line he keeps the car's nose, in radians. */
const ahead = 14, keepLine = .04
/**
 * How far right of the road's middle the driver keeps, in metres, to pass a German vehicle within `meet` metres, as
 * they drive on their own right; and how far he swerves round a barricade of logs across the road, from `swerve`
 * metres before it.
 */
const keepRight = 2.5, meet = 60, roundLogs = 5, swerve = 50
/** How far toward the next landmark the driver keeps, within `nearing` metres of it, to pass it near enough to count. */
const towardLandmark = 2, nearing = 40
/**
 * A driver whose car stands stuck, slower than `stuck` km/h for `waits` seconds, backs up `backs` seconds with the
 * wheel turned so that the nose swings toward the road ahead, and drives on.
 */
const stuck = 3, waits = 2, backs = 2.5
/** The longest he stops for a German column, in seconds, as one that stands still never passes. */
const patience = 8
/** Where the road is, every metre of it. */
const curve = roadCurve(route)
const roadPoints = curve.getSpacedPoints(Math.round(curve.getLength()))
/** Where the ramps stand along the road, in metres from the start. */
const ramps = route.ramps.map(([from, to]) => {
  const { at } = midway(curve, from + 1, to + 1)
  return roadPoints.findIndex((point, i) => i && point.distanceTo(at) < 1 || i === roadPoints.length - 1)
})

/** Where the barricades stand along the road, in metres from the start. */
const barricades = ambushes.filter(({ barricade }) => barricade).map(({ at, barricade }) => at - barricade)

/** The angle from `a` to `b`, between -π and π. */
const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))

/**
 * Follows the road, near each landmark, on its right past the German vehicles and round the barricades, nose toward its point `ahead` metres on from the nearest, at `speed` km/h on the straight, slowing
 * to `bends` km/h where the road ahead turns and before a ramp.
 */
const drive = ({ speed, bends }) => ({ vehicle, convoy, course }, keys, progress) => {
  const { position } = vehicle.mesh
  // the nearest point of the road from a little behind where it was last
  let best = progress.at
  for (let i = Math.max(0, progress.at - 5); i < Math.min(roadPoints.length, progress.at + 40); i++)
    if (roadPoints[i].distanceToSquared(position) < roadPoints[best].distanceToSquared(position)) best = i
  progress.at = best
  const next = Math.min(best + ahead, roadPoints.length - 1)
  const along = curve.getTangentAt(next / (roadPoints.length - 1))
  const meeting = convoy.vehicles.some(({ body, done }) => !done && body.position.distanceTo(position) < meet)
  // the right of a way along +z is -x
  const right = new THREE.Vector3(-along.z, 0, along.x)
  const landmark = course.next
  const landmarkSide = Math.sign(right.dot(new THREE.Vector3(landmark.x - position.x, 0, landmark.z - position.z)))
  const nearLandmark = Math.hypot(landmark.x - position.x, landmark.z - position.z) < nearing
  // he keeps clear of the column before he makes for a landmark, and stops for it to pass one on its side
  // round the logs on the side of a landmark near them, else on the right
  const aside = barricades.some(at => at - best > -5 && at - best < swerve)
    ? roundLogs * (nearLandmark && landmarkSide < 0 ? -1 : 1)
    : meeting ? keepRight : nearLandmark ? towardLandmark * landmarkSide : 0
  progress.waited = meeting && nearLandmark && landmarkSide < 0 ? (progress.waited ?? 0) + dt : 0
  const waiting = progress.waited > 0 && progress.waited < patience
  const aim = roadPoints[next].clone().addScaledVector(right, aside)
  const forward = vehicle.mesh.getWorldDirection(new THREE.Vector3())
  const off = turn(Math.atan2(forward.x, forward.z), Math.atan2(aim.x - position.x, aim.z - position.z))
  if (!waiting && backingUp(vehicle, keys, progress, off)) return
  keys.left = off > keepLine
  keys.right = off < -keepLine
  const far = roadPoints[Math.min(best + 3 * ahead, roadPoints.length - 1)]
  const bend = Math.abs(turn(Math.atan2(aim.x - position.x, aim.z - position.z), Math.atan2(far.x - aim.x, far.z - aim.z)))
  const nearRamp = ramps.some(at => at - best > 0 && at - best < 40)
  const wanted = waiting ? 0 : bend > .35 || nearRamp ? bends : speed
  keys.up = vehicle.speed < wanted
  keys.jump = vehicle.speed > wanted + 8
}

/**
 * Backs a car that stands stuck against something, its nose `off` radians right of the way ahead, steering so that
 * the nose swings toward it; returns whether it is backing up.
 */
function backingUp(vehicle, keys, progress, off) {
  if (progress.backing > 0) {
    progress.backing -= dt
    Object.assign(keys, { up: false, jump: false, down: true, left: off < 0, right: off > 0 })
    if (progress.backing > 0) return true
    keys.down = false
  }
  progress.still = Math.abs(vehicle.speed) < stuck ? (progress.still ?? 0) + dt : 0
  if (progress.still < waits) return false
  progress.still = 0
  progress.backing = backs
  return true
}

export const tactics = {
  /** A careful driver's: 45 km/h on the straight, 25 in bends and before the ramps. */
  careful: drive({ speed: 45, bends: 25 }),
  /** A bold driver's: 70 km/h on the straight, 35 in bends and before the ramps. */
  fast: drive({ speed: 70, bends: 35 }),
  /** A hasty driver's: full throttle all the way. */
  full: drive({ speed: Infinity, bends: Infinity }),
}

/** Plays the level once with `tactic` in the `car` chosen, until it is won or lost or time runs out, and tells how it went. */
export async function play({ tactic, car = 'sdkfz222' }) {
  let outcome = null
  const scene = Object.assign(Object.create(Dalmatia.prototype), {
    session: new GameSession(), world: new World(), scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(),
    ui: { ended: false }, sceneAudio: { output: { preload() {} }, emit() {} },
  })
  const meshes = children => children.filter(child => child.mesh).map(child => child.mesh)
  Object.assign(scene, {
    add(...children) {
      this.world.add(...children)
      this.scene.add(...meshes(children))
    },
    addMesh(...added) {
      this.scene.add(...added)
    },
    removeMesh(...removed) {
      this.scene.remove(...removed)
    },
    victory: text => {
      outcome ??= { won: true, text }
    },
    lose: text => {
      outcome ??= { won: false, text }
    },
    defeat: (text = 'off the road') => {
      outcome ??= { won: false, text }
    },
  })
  await scene.init()
  await scene.prepare(car)
  scene.session.start()
  const { vehicle } = scene
  vehicle.input.end()
  const keys = { up: false, down: false, left: false, right: false, jump: false, end() {} }
  vehicle.input = keys
  const progress = { at: 0 }

  let time = 0
  for (; time < timeLimit + 1; time += dt) {
    if (outcome) break
    tactic(scene, keys, progress)
    scene.session.update(dt)
    scene.world.handleInput(dt)
    scene.update(dt, time)
  }
  const result = {
    ...outcome ?? { won: false, text: 'not over in time' }, time,
    armour: scene.armor.current / scene.armor.maximum,
    // how far along the road the car came, in metres, and how many landmarks it passed
    reached: progress.at, passed: scene.course.passed,
  }
  scene.session.finish()
  scene.world.end()
  scene.session.dispose()
  return result
}
