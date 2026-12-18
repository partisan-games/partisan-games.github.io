import * as THREE from 'three'
import Cooldown from '/core/gameplay/Cooldown.js'
import Health from '/core/gameplay/Health.js'
import { durability, hits } from '/core/gameplay/durability.js'
import FlyingShell from '/core3d/physics/FlyingShell.js'
import { laidWithin, turnToward, turn } from '/core/gameplay/angles.js'
import { turretSpeed } from '/core3d/actor/derived/turretAim.js'

/**
 * A German field gun: it fires at its target nearer than `reach` metres, every `interval` seconds and first after
 * `firstShot`; its aim scatters up to `spread` radians, so it misses more often far off, and its shell strikes the
 * target passing within `hitRadius` metres of its middle, or its solid, for the `damage` of its 37 mm shell. Its barrel
 * is `height` metres up; it has the `health` of a gun (owner, 2026-11-28: the guns of Kraljevo fire at the tank).
 */
export const enemyGun = { reach: 80, interval: 6, firstShot: 3, spread: .03, hitRadius: 1.6, damage: hits.shell37.damage,
  health: durability.gun.health, height: 1.2 }

const from = new THREE.Vector3(), aim = new THREE.Vector3()

/**
 * A gun at `x`, `z` on ground `y` metres high firing at `target`, which has `x`, `y`, `z`, `alive`, `takeHit` and the `mesh` the shell may strike;
 * its shell flies through the meshes of `world`, which stop it, and down to the ground `groundAt(x, z)`, if given; its
 * own `mesh` is the solid that stands for it, which a shell may strike, and `yaw` the way it is laid at first.
 * `clock` is the game clock; a level may have it fire every `interval` seconds of its own. It holds fire, fires at its target, or lies
 * destroyed. The catalog can also select the cold wreck directly. Views read shot, hit and blast counters.
 */
export default class EnemyGun {
  constructor({ x, y = 0, z, target, world, clock, mesh = null, firstShot = enemyGun.firstShot, interval = enemyGun.interval,
    canFire = () => true, random = Math.random, groundAt = null, yaw = 0 }) {
    Object.assign(this, { x, z, target, world, mesh, canFire, random })
    this.y = y + enemyGun.height
    this.yaw = yaw
    this.health = new Health({ maximum: enemyGun.health })
    this.states = ['idle', 'attack', 'dead', 'wreck']
    this.order = 'attack'
    this.reload = new Cooldown({ seconds: interval, clock })
    this.reload.start(firstShot)
    this.shell = new FlyingShell({ solids: () => this.world.rigidBodies, targets: [target], groundAt,
      ignored: mesh ? [mesh] : [], hitWidth: enemyGun.hitRadius })
    this.shotsFired = 0
    this.hitsTaken = 0
    this.blasts = 0
    this.lastBlast = new THREE.Vector3()
  }

  get alive() {
    return this.health.alive
  }

  get dead() {
    return !this.alive
  }

  get state() {
    if (this.dead) return this.order === 'wreck' ? 'wreck' : 'dead'
    return this.order
  }

  /** Holds fire, fires, or is destroyed at once; a destroyed gun stays so. */
  setState(name) {
    if (!this.states.includes(name)) return
    if (name === 'dead' || name === 'wreck') {
      this.health.damage(this.health.current)
      this.order = name
    } else if (this.alive) this.order = name
  }

  takeHit(damage) {
    const before = this.health.current
    const killed = this.health.damage(damage)
    if (this.health.current < before) this.hitsTaken++
    return killed
  }

  /**
   * Run into by the rigid `body` of a tank, it is crushed: its solid gives way, so the tank rolls on over its wreck
   * (owner, 2026-11-28). It needs a `world` that reports contacts, the physics world of a game.
   */
  crushedBy(body) {
    const { contacts } = this.world
    const crusher = contacts.pointerOf(body)
    const watch = () => contacts.once(this.mesh.userData.body, (point, other) => {
      if (other === crusher) this.crushed = true
      else watch()
    })
    watch()
  }

  /**
   * It turns to its target in reach, and fires as soon as it is laid on it and has reloaded; its shell flies on. `yaw`
   * is its heading as its model shows it, `atan2(x, z)` of the way it points.
   */
  update(dt = 0) {
    // the solid goes between the steps of the physics, which reports the contact during one
    if (this.crushed) {
      this.crushed = false
      this.world.remove(this.mesh)
      this.setState('dead')
    }
    this.fly(dt)
    const { target } = this
    if (this.state !== 'attack' || !target.alive) return
    const distance = Math.hypot(target.x - this.x, target.z - this.z)
    if (distance > enemyGun.reach) return
    // the crew turns the gun to the target at a turret's speed, and it fires only once laid on it (plan CEV-NISAN)
    const wanted = Math.atan2(target.x - this.x, target.z - this.z)
    this.yaw = turnToward(this.yaw, wanted, turretSpeed * dt)
    const laid = Math.abs(turn(this.yaw, wanted)) < laidWithin
    if (laid && this.reload.ready && !this.shell.flying && this.canFire()) this.fire()
  }

  /** A shell at the target, from its barrel. */
  fire() {
    const { target } = this
    this.shell.fireAt(from.set(this.x, this.y, this.z), aim.set(target.x, target.y, target.z),
      { spread: enemyGun.spread, random: this.random })
    this.shotsFired++
    this.reload.start()
  }

  /** Its shell flies on `dt` seconds; where it comes down it bursts, and the target it strikes takes its damage. */
  fly(dt) {
    const burst = this.shell.update(dt)
    if (!burst) return
    if (burst.struck) burst.struck.takeHit(enemyGun.damage)
    this.lastBlast.copy(burst.at)
    this.blasts++
  }
}
