import * as THREE from 'three'
import Cooldown from '/core/gameplay/Cooldown.js'
import Health from '/core/gameplay/Health.js'
import { durability, hits } from '/core/gameplay/durability.js'
import turretAim from '/core3d/actor/derived/turretAim.js'
import * as partNames from '/core3d/assets/partNames.js'
import FlyingShell from '/core3d/physics/FlyingShell.js'

/**
 * How an enemy tank fights, in metres and seconds. It sees the target within `sight` metres, looking every `look`
 * seconds, and sights its turret, `sightRise` above its middle. It drives at `speed` metres a second, slowing for each
 * point of its way from `slowFrom` metres off, to a `crawl` at the points between and a stop at the last, and turns at
 * `turnRate` radians a second; it holds still within `closest` metres of the target. It fires from a halt of `halt`
 * seconds once its gun lies within `tolerance` radians of the target, gives up aiming after `aimLimit` seconds, and
 * fires again after `interval` seconds, first after `firstShot`; its aim scatters up to `spread` radians, so it misses
 * more far off, and its shell strikes the target passing within `hitRadius` metres of its middle for the `damage` of
 * its 37 mm shell. Hit, it turns its front to the shooter for `shield` seconds; below `retreatBelow` of its
 * health it drives back the way it came. The numbers other than the shell's are chosen for play.
 */
export const enemyTank = { sight: 75, look: .25, speed: 3, accel: 1.2, brake: 3, slowFrom: 12, crawl: .8, arrive: 1, turnRate: .6,
  closest: 14, halt: .7, tolerance: .03, aimLimit: 8, interval: 6, firstShot: 4, recoil: .6, spread: .05, hitRadius: 1.6,
  damage: hits.shell37.damage, height: .9, sightRise: .5, hitWidth: 1.2, shield: 4, retreatBelow: .4 }

const from = new THREE.Vector3(), way = new THREE.Vector3(), aimed = new THREE.Vector3()
const wrap = angle => Math.atan2(Math.sin(angle), Math.cos(angle))

/**
 * A tank of the enemy, standing for `mesh`, the model of a tank with parts `turret`, `gun` and `muzzle` (a pool model,
 * facing -z), which it places itself, at the height `groundAt(x, z)` of the ground. It drives the `path` of `{ x, z }`
 * points the game gives it, fights `target`, which has `x`, `y`, `z`, `alive`, `takeHit` and the `mesh` that shells
 * pass through, and is a target itself: `takeHit` takes its health, of the `kind` of tank it is. It has no body in the
 * physics world, so it meets no other tank; the meshes of `solids`, which the game keeps up, stand in the way of its
 * sight and stop its shell, which flies down to the ground too. Its `yaw` is a character's: it faces `x = cos`, `z = -sin`. `clock` is the game clock;
 * `canSee(from, to)` is the game's own limit of sight, in `from` and `to` points. It is in one of four states: `drive`, `aim`, `fire` or `wreck`. Views read the
 * shot, hit and blast counters.
 */
export default class EnemyTank {
  constructor({ mesh, path, target, solids = [], clock, kind = 'lightTank', groundAt = () => 0, canSee = () => true, random = Math.random }) {
    Object.assign(this, { mesh, path, target, solids, clock, groundAt, canSee, random })
    this.x = path[0].x
    this.z = path[0].z
    this.yaw = path.length > 1 ? Math.atan2(-(path[1].z - this.z), path[1].x - this.x) : 0
    this.y = groundAt(this.x, this.z) + enemyTank.height
    this.hitWidth = enemyTank.hitWidth
    this.health = new Health({ maximum: durability[kind].health })
    this.aim = turretAim(mesh.getObjectByName(partNames.turret), mesh.getObjectByName(partNames.gun))
    this.muzzle = mesh.getObjectByName(partNames.muzzle)
    this.reload = new Cooldown({ seconds: enemyTank.interval, clock })
    this.reload.start(enemyTank.firstShot)
    this.raycaster = new THREE.Raycaster()
    this.shell = new FlyingShell({ solids: () => this.solids, targets: [target], groundAt, ignored: [mesh],
      hitWidth: enemyTank.hitRadius })
    this.route = path
    this.next = 1
    this.speed = 0
    this.mode = 'drive'
    this.contact = false
    this.retreating = false
    this.seenAt = -Infinity
    this.reactUntil = -Infinity
    this.haltedFor = 0
    this.aimedFor = 0
    this.fireUntil = -Infinity
    this.shotsFired = 0
    this.hitsTaken = 0
    this.blasts = 0
    this.lastBlast = new THREE.Vector3()
    this.place()
  }

  get alive() {
    return this.health.alive
  }

  get dead() {
    return !this.alive
  }

  /** A shell's burst beside it does not go through its armour: only one that strikes it does. */
  get armored() {
    return true
  }

  get state() {
    return this.dead ? 'wreck' : this.mode
  }

  /** Whether it has driven the whole of its way, or, retreating, the way back. */
  get arrived() {
    return this.next >= this.route.length
  }

  takeHit(damage) {
    const before = this.health.current
    const killed = this.health.damage(damage)
    if (this.health.current < before) {
      this.hitsTaken++
      this.reactUntil = this.clock.now + enemyTank.shield
    }
    return killed
  }

  /** The hull on its place and heading, and the model's parts as the engine of the model sets them. */
  place() {
    const { mesh } = this
    mesh.position.set(this.x, this.y - enemyTank.height, this.z)
    // the model faces -z, the body +x at yaw 0
    mesh.rotation.set(0, this.yaw - Math.PI / 2, 0)
    mesh.updateMatrixWorld(true)
  }

  /** Whether the target stands within sight and nothing of the world stands between: the tank looks only now and then. */
  look() {
    const { target } = this
    if (this.clock.now - this.seenAt < enemyTank.look) return this.contact
    this.seenAt = this.clock.now
    this.contact = false
    if (!target.alive || Math.hypot(target.x - this.x, target.z - this.z) > enemyTank.sight) return false
    this.muzzle.getWorldPosition(from)
    aimed.set(target.x, target.y + enemyTank.sightRise, target.z)
    if (!this.canSee(from, aimed)) return false
    this.contact = !this.blocked(from, aimed)[0]
    return this.contact
  }

  /** What of the world stands between `from` and `to`, nearest first, the target's own mesh apart. */
  blocked(start, end) {
    this.raycaster.set(start, way.copy(end).sub(start).normalize())
    this.raycaster.far = start.distanceTo(end)
    const stands = this.solids.filter(mesh => mesh !== this.target.mesh)
    for (const mesh of stands) mesh.updateMatrixWorld()
    return this.raycaster.intersectObjects(stands, true)
  }

  /** Where the turret turns: to the target in sight, else straight ahead, as it rests. */
  gunPoint() {
    const { target } = this
    if (this.contact) return aimed.set(target.x, target.y, target.z)
    return aimed.set(this.x + Math.cos(this.yaw) * 40, this.y + .6, this.z - Math.sin(this.yaw) * 40)
  }

  /** Turns the hull toward `yaw` for `dt` seconds, and returns how far it is off. */
  steer(yaw, dt) {
    const off = wrap(yaw - this.yaw)
    const turn = enemyTank.turnRate * dt
    this.yaw = wrap(this.yaw + THREE.MathUtils.clamp(off, -turn, turn))
    return off
  }

  /** Brings the speed toward `wanted`: slowly up, quickly down. */
  throttle(wanted, dt) {
    const step = (wanted > this.speed ? enemyTank.accel : enemyTank.brake) * dt
    this.speed = THREE.MathUtils.clamp(wanted, this.speed - step, this.speed + step)
  }

  /** Drives along its route: turns to the next point, slows before it, and goes on to the one after. */
  drive(dt) {
    const point = this.route[this.next]
    if (!point) return this.throttle(0, dt)
    const reach = Math.hypot(point.x - this.x, point.z - this.z)
    const last = this.next === this.route.length - 1
    if (reach < enemyTank.arrive) {
      this.next++
      return this.throttle(last ? 0 : enemyTank.crawl, dt)
    }
    const off = this.steer(Math.atan2(-(point.z - this.z), point.x - this.x), dt)
    // a steady slowing: the speed falls with the root of the way left
    const slowing = Math.sqrt(THREE.MathUtils.clamp((reach - enemyTank.arrive) / enemyTank.slowFrom, 0, 1))
    const floor = last ? 0 : enemyTank.crawl
    const ahead = Math.max(0, Math.cos(off)) ** 2
    this.throttle((floor + (enemyTank.speed - floor) * slowing) * ahead, dt)
  }

  /** The way back along what it has driven, so it leaves the way it came. */
  retreat() {
    this.retreating = true
    this.mode = 'drive'
    this.route = this.path.slice(0, this.next).reverse()
    this.next = 0
  }

  /** A shell at the target, from its muzzle. */
  fire() {
    const { target } = this
    this.muzzle.getWorldPosition(from)
    this.shell.fireAt(from, aimed.set(target.x, target.y + enemyTank.sightRise, target.z),
      { spread: enemyTank.spread, random: this.random })
    this.shotsFired++
    this.reload.start()
    this.mode = 'fire'
    this.fireUntil = this.clock.now + enemyTank.recoil
  }

  /** Its shell flies on `dt` seconds; where it comes down it bursts, and the target it strikes takes its damage. */
  fly(dt) {
    const burst = this.shell.update(dt)
    if (!burst) return
    if (burst.struck) burst.struck.takeHit(enemyTank.damage)
    this.lastBlast.copy(burst.at)
    this.blasts++
  }

  /** Aims from its halt and fires once the gun lies on the target, or gives the aim up for a while. */
  aiming(dt) {
    this.throttle(0, dt)
    if (!this.contact || this.retreating) {
      this.mode = 'drive'
      return
    }
    this.aimedFor += dt
    if (this.speed < .05) this.haltedFor += dt
    const { turn, lift } = this.aim.offBy(this.gunPoint())
    const aligned = Math.abs(turn) < enemyTank.tolerance && Math.abs(lift) < enemyTank.tolerance
    if (this.haltedFor >= enemyTank.halt && aligned && !this.shell.flying) this.fire()
    else if (this.aimedFor > enemyTank.aimLimit) {
      this.mode = 'drive'
      this.reload.start(2)
    }
  }

  update(dt) {
    this.fly(dt)
    if (this.dead) this.throttle(0, dt)
    else {
      const looking = this.look()
      if (!this.retreating && this.health.current < this.health.maximum * enemyTank.retreatBelow) this.retreat()
      const { target } = this
      // hit, it turns its front to the shooter; near him it holds
      const reacting = !this.retreating && this.clock.now < this.reactUntil
      const holding = !this.retreating && (reacting || looking && Math.hypot(target.x - this.x, target.z - this.z) < enemyTank.closest)
      if (reacting) this.steer(Math.atan2(-(target.z - this.z), target.x - this.x), dt)
      if (this.mode === 'fire') {
        this.throttle(0, dt)
        if (this.clock.now >= this.fireUntil) this.mode = 'drive'
      } else if (this.mode === 'aim') this.aiming(dt)
      else if (looking && this.reload.ready && !this.retreating) {
        this.mode = 'aim'
        this.haltedFor = this.aimedFor = 0
      } else if (holding) this.throttle(0, dt)
      else this.drive(dt)
      this.aim.aimAt(this.gunPoint(), dt)
    }
    this.x += Math.cos(this.yaw) * this.speed * dt
    this.z -= Math.sin(this.yaw) * this.speed * dt
    this.y = this.groundAt(this.x, this.z) + enemyTank.height
    this.place()
  }
}
