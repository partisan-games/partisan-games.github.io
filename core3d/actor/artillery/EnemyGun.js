import * as THREE from 'three'
import Cooldown from '/core/gameplay/Cooldown.js'
import Health from '/core/gameplay/Health.js'
import { durability, hits } from '/core/gameplay/durability.js'

/**
 * A German field gun: it fires at its target nearer than `reach` metres, every `interval` seconds and first after
 * `firstShot`; its shell lands within `spread` of a metre in each of the distance away, so it misses more often far off,
 * and hits the target within `hitRadius` metres of its middle for the `damage` of its 37 mm shell. Its barrel is `height`
 * metres up; it has the `health` of a gun (owner, 2026-11-28: the guns of Kraljevo fire at the tank).
 */
export const enemyGun = { reach: 80, interval: 6, firstShot: 3, spread: .03, hitRadius: 1.6, damage: hits.shell37.damage,
  health: durability.gun.health, height: 1.2 }

const from = new THREE.Vector3(), way = new THREE.Vector3()

/**
 * A gun at `x`, `z` on ground `y` metres high firing at `target`, which has `x`, `y`, `z`, `alive`, `takeHit` and the `mesh` the shell may strike;
 * the meshes of `world` stand in the way; its own `mesh` is the solid that stands for it, which a shell may strike.
 * `clock` is the game clock; a level may have it fire every `interval` seconds of its own. It holds fire, fires at its target, or lies
 * destroyed. The catalog can also select the cold wreck directly. Views read shot, hit and blast counters.
 */
export default class EnemyGun {
  constructor({ x, y = 0, z, target, world, clock, mesh = null, firstShot = enemyGun.firstShot, interval = enemyGun.interval,
    canFire = () => true, random = Math.random }) {
    Object.assign(this, { x, z, target, world, mesh, canFire, random })
    this.y = y + enemyGun.height
    this.yaw = 0
    this.health = new Health({ maximum: enemyGun.health })
    this.states = ['idle', 'attack', 'dead', 'wreck']
    this.order = 'attack'
    this.reload = new Cooldown({ seconds: interval, clock })
    this.reload.start(firstShot)
    this.raycaster = new THREE.Raycaster()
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

  /** It turns to its target, and fires as soon as it has reloaded while the target is in reach. */
  update() {
    // the solid goes between the steps of the physics, which reports the contact during one
    if (this.crushed) {
      this.crushed = false
      this.world.remove(this.mesh)
      this.setState('dead')
    }
    const { target } = this
    if (this.state !== 'attack' || !target.alive) return
    const distance = Math.hypot(target.x - this.x, target.z - this.z)
    if (distance > enemyGun.reach) return
    this.yaw = Math.atan2(target.x - this.x, target.z - this.z)
    if (this.reload.ready && this.canFire()) this.fire(distance)
  }

  /** A shell at the target: it bursts on whatever stands in its way, or by the target, which it hits if near enough. */
  fire(distance) {
    const { target } = this
    const spread = enemyGun.spread * distance
    const angle = this.random() * Math.PI * 2, off = Math.sqrt(this.random()) * spread
    const at = new THREE.Vector3(target.x + Math.cos(angle) * off, target.y, target.z + Math.sin(angle) * off)
    from.set(this.x, this.y, this.z)
    this.raycaster.set(from, way.copy(at).sub(from).normalize())
    this.raycaster.far = from.distanceTo(at)
    const solids = this.world.rigidBodies.filter(mesh => mesh !== target.mesh)
    for (const mesh of solids) mesh.updateMatrixWorld()
    const [wall] = this.raycaster.intersectObjects(solids, true)
    if (wall) at.copy(wall.point)
    else if (off < enemyGun.hitRadius) target.takeHit(enemyGun.damage)
    this.lastBlast.copy(at)
    this.shotsFired++
    this.blasts++
    this.reload.start()
  }
}
