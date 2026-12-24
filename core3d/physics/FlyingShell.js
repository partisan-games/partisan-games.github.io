import * as THREE from 'three'
import { earthGravity } from '/core/gameplay/gravity.js'

/**
 * A gun's shell in a 3D world, the same for the player's tank and the enemy's tanks and guns: it falls `fall` metres a
 * second squared, which is the earth's pull, and lives at most `life` seconds. A target nearer than `hitWidth` metres to
 * its path is struck, unless it says otherwise in its own `hitWidth`.
 */
export const flyingShell = { fall: earthGravity, life: 5, hitWidth: .8 }

/**
 * The speed of the enemy's shells, in metres a second: far under a real 37 mm's, so the player sees one coming and may
 * drive out of its way (plan TENK-GRANATA). Chosen for play.
 */
export const enemyShot = { speed: 150 }

const away = new THREE.Vector3(), step = new THREE.Vector3()

/** Whether `object` is `whole` or one of its parts. */
const partOf = (object, whole) => {
  for (let part = object; part; part = part.parent) if (part === whole) return true
  return false
}

/** Whether `object`, or the solid it is a part of, stands fixed in the world. */
export function fixed(object) {
  for (let part = object; part; part = part.parent)
    if (part.userData.body) return part.userData.body.isStaticObject()
  return false
}

/**
 * The speed a shell needs to leave `muzzle` along `way`, a unit vector, and come down on ground `below` metres under the
 * muzzle `range` metres away on the level, falling `fall`; `most` when the barrel points into the ground before that.
 */
export function speedFor(range, below, way, { fall = flyingShell.fall, most = Infinity } = {}) {
  const level = Math.hypot(way.x, way.z), rise = below + range * way.y / level
  if (level < 1e-6 || rise <= 0) return most
  return Math.min(most, range * Math.sqrt(fall / (2 * rise)) / level)
}

/**
 * A shell flying through the meshes `solids()` gives and past the living ones of `targets`, bodies with `x`, `y`, `z`,
 * `alive` and, if wider than its `hitWidth`, their own: each step of `update` it moves along its flight and falls, and
 * the first thing that part of its path meets stops it, a solid, a target or the ground `groundAt(x, z)`, if the world
 * gives one. A target whose `mesh` is the solid met is struck. Then it holds `burst`: where it stopped, `at`, the target
 * it `struck`, if any, and the ray's `impact` on a solid, if any. `ignored` are meshes it flies through, as its own gun's;
 * `hitWidth` is how near it passes a target with none of its own to strike it.
 */
export default class FlyingShell {
  constructor({ solids = () => [], targets = [], groundAt = null, ignored = [], fall = flyingShell.fall,
    hitWidth = flyingShell.hitWidth } = {}) {
    Object.assign(this, { solids, targets, groundAt, ignored, fall, hitWidth })
    this.raycaster = new THREE.Raycaster()
    /** Where it was fired from, where it is and its velocity. */
    this.start = new THREE.Vector3()
    this.position = new THREE.Vector3()
    this.velocity = new THREE.Vector3()
    this.flying = false
    this.age = 0
    this.burst = null
  }

  /** Leaves `from` at `velocity`, a vector of metres a second. */
  launch(from, velocity) {
    this.start.copy(from)
    this.position.copy(from)
    this.velocity.copy(velocity)
    this.flying = true
    this.age = 0
    this.burst = null
  }

  /** Flies `dt` seconds; returns its `burst` if it stopped on the way. */
  update(dt) {
    if (!this.flying) return null
    this.age += dt
    const start = this.position.clone()
    // the way it falls in the step, not only at its end, so it comes down where its speed was reckoned for
    step.copy(this.velocity).multiplyScalar(dt)
    step.y -= this.fall * dt * dt / 2
    this.velocity.y -= this.fall * dt
    const length = step.length()
    const end = start.clone().add(step)
    const way = step.clone().normalize()
    let reach = length, struck = null, impact = null
    if (length > 0) {
      const solids = this.solids().filter(mesh => !this.ignored.includes(mesh))
      // the physics moves the meshes after the last frame was drawn
      for (const mesh of solids) mesh.updateMatrixWorld()
      this.raycaster.set(start, way)
      this.raycaster.far = length
      ;[impact = null] = this.raycaster.intersectObjects(solids, true)
      if (impact) {
        reach = impact.distance
        struck = this.targets.find(target => target.alive && target.mesh && partOf(impact.object, target.mesh)) ?? null
      }
      for (const target of this.targets) {
        if (!target.alive) continue
        const along = away.set(target.x, target.y, target.z).sub(start).dot(way)
        if (along < 0 || along >= reach) continue
        const aside = away.set(target.x, target.y, target.z).sub(start).addScaledVector(way, -along).length()
        if (aside < (target.hitWidth ?? this.hitWidth)) [reach, struck, impact] = [along, target, null]
      }
    }
    const at = start.clone().addScaledVector(way, reach)
    // under the ground the world gives, it stops where its path went in
    if (this.groundAt && !struck && !impact) {
      const ground = this.groundAt(end.x, end.z)
      if (end.y <= ground) {
        const before = start.y - this.groundAt(start.x, start.z), after = end.y - ground
        at.lerpVectors(start, end, before > 0 ? before / (before - after) : 0)
        at.y = this.groundAt(at.x, at.z)
        return this.stop({ at, struck: null, impact: null })
      }
    }
    if (struck || impact) return this.stop({ at: struck && !impact ? new THREE.Vector3(struck.x, struck.y, struck.z) : at, struck, impact })
    this.position.copy(end)
    if (this.age >= flyingShell.life) this.flying = false
    return null
  }

  /**
   * Fires at `aim` from `from` at `speed`, its barrel lifted for the fall over the way, and off it by up to `spread`
   * radians in a way `random` picks, as a gun's aim scatters, so it misses more often far off.
   */
  fireAt(from, aim, { speed = enemyShot.speed, spread = 0, random = Math.random } = {}) {
    const way = away.copy(aim).sub(from)
    const level = Math.hypot(way.x, way.z)
    way.y += this.fall * level ** 2 / (2 * speed ** 2)
    way.normalize()
    const side = new THREE.Vector3(-way.z, 0, way.x).normalize(), up = new THREE.Vector3().crossVectors(side, way)
    const turn = random() * Math.PI * 2, off = Math.sqrt(random()) * spread
    const scattered = way.clone().multiplyScalar(Math.cos(off))
      .addScaledVector(side, Math.cos(turn) * Math.sin(off)).addScaledVector(up, Math.sin(turn) * Math.sin(off))
    this.launch(from, scattered.multiplyScalar(speed))
  }

  stop(burst) {
    this.position.copy(burst.at)
    this.flying = false
    this.burst = burst
    return burst
  }
}
