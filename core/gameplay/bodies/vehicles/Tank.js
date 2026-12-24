import Body from '../Body.js'
import { earthGravity } from '../../gravity.js'
import Cooldown from '../../Cooldown.js'
import ProjectilePool from '../projectiles/ProjectilePool.js'
import Shell, { shell } from '../projectiles/Shell.js'
import modelStatistics from '../../../../data/modelStatistics.json' with { type: 'json' }
import { toughness } from '../../durability.js'

/**
 * Measured from the earlier pixel tank at 25 px a metre and 30 frames a second. `thrust` is metres a second squared
 * at full drive, `reverse` its share driving back, `recoil` the push of a shot or a hit in metres a second; `keep` is
 * the share of speed kept each second, moving and almost standing, below `standingBelow` metres a second; it burns at
 * `burnBelow` of its health or less, whatever its health is. The barrel
 * turns `barrelSpeed` radians a second up to `highestBarrel`, and is raised one radian for each `aimReach` metres. A hit
 * that does not destroy it breaks its drive with the `breakdown.drive` chance, after which it drives with the `slower`
 * share of its thrust, and its gun with the `breakdown.gun` chance, after which it reloads `longerReload` times as long.
 * A player charges a shot as the Ustanak guns are charged, close to the feel of the shell's own speed: a tap fires at
 * `force.least` of it, and holding fire adds `force.perSecond` of it each second, up to `force.most` of it.
 */
export const tank = {
  thrust: 25.78, reverse: .6, recoil: .97, reloadTime: 1, burnBelow: .2,
  keep: { moving: .9 ** 30, standing: .7 ** 30 }, standingBelow: .0044,
  barrelSpeed: .5, highestBarrel: Math.PI * .2, aimReach: 259.6, shellSpeed: 20.24, shellFall: 3.61 / earthGravity,
  breakdown: { drive: .2, gun: .2, slower: .5, longerReload: 2 }, force: { least: .85, most: 1.25, perSecond: .4 },
}

/** The speed of a shell tapped off, and of one charged full, in metres a second. */
export const shotForce = { min: tank.shellSpeed * tank.force.least, max: tank.shellSpeed * tank.force.most }

/**
 * How a model of tank drives and fights against the plain one, a medium tank with a 75 mm gun: its speed and the
 * damage of its shells as shares, and its toughness.
 */
const plainPerformance = { speed: 1, firepower: 1, ...toughness('mediumTank') }

/**
 * The hit box and the barrel of each tank in metres: its pivot ahead of the centre and above it, at the front of the
 * turret in the art and half its height, and its length from there.
 */
export const tankKinds = {
  partisan: { physical: modelStatistics.partisanTank, size: { length: 5.98, height: 2.55, width: 2.64 }, turretAxis: 0, barrel: { ahead: .7, above: .7, length: 3.61 } },
  german: { physical: modelStatistics['panzer-iv'], size: { length: 6.51, height: 2.73, width: 2.9 }, turretAxis: -.33, barrel: { ahead: 1.1, above: .79, length: 3.29 } },
  somua: { physical: modelStatistics['somua-s35'], size: { length: 7.57, height: 3.34, width: 1.85 }, turretAxis: 1.09, barrel: { ahead: 2.32, above: .72, length: 1 } },
}

/**
 * The tank stands, moves ahead at its `cruise` share of the throttle, attacks by firing where its barrel points as
 * often as it reloads, or lies destroyed.
 */
const states = {
  idle: {},
  move: { update: (body, dt) => body.drive(body.forward, dt, body.cruise) },
  attack: { update: body => body.shoot() },
  dead: {},
}

/**
 * A tank on flat ground: it faces right (yaw 0) or left (yaw π) and keeps between `bounds.min` and `bounds.max`.
 * `clock` is the game clock, so reloading, `reloadTime` seconds, waits in a pause; its shells hit the living ones of
 * `targets`, an array the scene owns, and leave play below `groundAt(x, z)`. It fires only while `canFire()`. With
 * no key held it rolls at its `march`, in metres a second, as in a column on the move, and stands by default. A game
 * whose tanks do not break down passes `breakdown` with no chances; `random` decides each breakdown and shell spread.
 * `performance` is its model's, from the shared list of model performance.
 */
export default class Tank extends Body {
  constructor({ kind = tankKinds.partisan, clock, targets = [], bounds = { min: -Infinity, max: Infinity },
    groundAt = () => 0, cruise = 1, march = 0, reloadTime = tank.reloadTime, canFire = () => true, random = Math.random,
    breakdown = tank.breakdown, rearAim = true, performance = plainPerformance, ...rest } = {}) {
    const model = { ...plainPerformance, ...performance }
    super({ size: kind.size, health: model.health, bulletShare: model.bulletShare, ...rest, states })
    this.performance = model
    this.physical = model.physical ?? kind.physical
    Object.assign(this, { kind, targets, bounds, cruise, march, canFire, random })
    this.breakdown = { ...tank.breakdown, ...breakdown }
    this.rearAim = rearAim
    this.turretBack = false
    /** Whether a hit has broken its drive or its gun. */
    this.broken = { drive: false, gun: false }
    this.vx = march
    /** The barrel's angle above level, in radians. */
    this.elevation = tank.highestBarrel / 2
    this.reload = new Cooldown({ seconds: reloadTime, clock })
    /** The speed the next charged shot leaves at. */
    this.force = shotForce.min
    const damage = { min: shell.damage.min * model.firepower, max: shell.damage.max * model.firepower }
    this.shells = new ProjectilePool(() => new Shell({ gravity: this.gravity, fall: tank.shellFall, groundAt, damage, random }))
  }

  /** The way it faces: 1 right, -1 left. */
  get forward() {
    return Math.cos(this.yaw) < 0 ? -1 : 1
  }

  get burning() {
    return this.health.current <= this.health.maximum * tank.burnBelow
  }

  /** Drives right (1) or left (-1): full thrust ahead, less in reverse; `power` is the share of the throttle. */
  drive(way, dt, power = 1) {
    const thrust = tank.thrust * this.performance.speed * (this.broken.drive ? this.breakdown.slower : 1)
    this.vx += way * thrust * (way === this.forward ? 1 : tank.reverse) * power * dt
  }

  raiseBarrel(dt) {
    this.elevation = Math.min(tank.highestBarrel, this.elevation + tank.barrelSpeed * dt)
  }

  lowerBarrel(dt) {
    this.elevation = Math.max(0, this.elevation - tank.barrelSpeed * dt)
  }

  get barrelLength() {
    return this.kind.barrel.length
  }

  get barrelYaw() {
    return this.turretBack ? this.yaw + Math.PI : this.yaw
  }

  get gunDirection() {
    return this.turretBack ? -this.forward : this.forward
  }

  /** Where the barrel turns, and its mouth. */
  get barrelPivot() {
    const { ahead, above } = this.kind.barrel
    const offset = this.turretBack ? 2 * this.kind.turretAxis - ahead : ahead
    return { x: this.x + this.forward * offset, y: this.y + above, z: this.z }
  }

  get muzzle() {
    const pivot = this.barrelPivot, { length } = this.kind.barrel
    return { x: pivot.x + this.gunDirection * Math.cos(this.elevation) * length, y: pivot.y + Math.sin(this.elevation) * length, z: pivot.z }
  }

  /** Fires where the barrel points at `speed` if it has reloaded, and recoils; returns whether it fired. */
  shoot(speed = tank.shellSpeed) {
    if (this.dead || !this.canFire() || !this.reload.ready) return false
    this.reload.start(this.reload.seconds * (this.broken.gun ? this.breakdown.longerReload : 1))
    const shell = this.shells.fire(this.muzzle, this.barrelYaw, this.elevation, speed)
    shell.vx += this.vx
    shell.vz += this.vz
    this.shotsFired++
    this.vx -= this.gunDirection * tank.recoil
    return true
  }

  /** Builds up the speed of the next shot while fire is held, up to a full charge. */
  charge(dt) {
    this.force = Math.min(shotForce.max, this.force + tank.shellSpeed * tank.force.perSecond * dt)
  }

  /** Whether fire has been held, so letting it go fires. */
  get charged() {
    return this.force > shotForce.min
  }

  /** The speed of the next shot as a share of a full charge, as the Ustanak guns show it: a tap's share at rest. */
  get forceShare() {
    return this.force / shotForce.max
  }

  /** Fires the charged shot if it can, and the next one starts uncharged; returns whether it fired. */
  launch() {
    if (!this.shoot(this.force)) return false
    this.force = shotForce.min
    return true
  }

  /** As far as the barrel raised highest carries. */
  get reach() {
    return tank.highestBarrel * tank.aimReach
  }

  /** The shots of the barrel, as the point ahead and above it for each: level for a near target, high for a far one. */
  get shots() {
    return { straight: { x: 11.97, y: 0 }, up: { x: this.reach, y: 0 }, ...(this.rearAim && { behind: { x: -11.97, y: 0 } }) }
  }

  /** Turns the turret toward the target, keeping the chassis pointed along its course. */
  aimAt(point) {
    const direction = Math.sign(point.x - this.x)
    if (!direction || (direction !== this.forward && !this.rearAim)) return false
    this.turretBack = direction !== this.forward
    this.elevation = Math.min(tank.highestBarrel, Math.hypot(point.x - this.x, point.y - this.y) / tank.aimReach)
    return true
  }

  takeHit(damage, source) {
    if (this.alive) this.vx -= this.forward * tank.recoil
    const killed = super.takeHit(damage, source)
    if (this.alive) for (const part of ['drive', 'gun']) if (this.random() < this.breakdown[part]) this.broken[part] = true
    return killed
  }

  update(dt) {
    super.update(dt)
    // friction slows it to its march, on its own
    const own = this.vx - this.march
    const keep = Math.abs(own) > tank.standingBelow ? tank.keep.moving : tank.keep.standing
    this.vx = this.march + own * keep ** dt
    this.x = Math.min(Math.max(this.x, this.bounds.min), this.bounds.max)
    this.shells.update(dt, this.targets)
  }
}
