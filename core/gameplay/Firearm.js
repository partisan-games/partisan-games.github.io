import weaponStatistics from '../../data/weaponStatistics.json' with { type: 'json' }
import { hits } from './durability.js'
import { laidWithin, turn, turnToward } from './angles.js'

const aircraftGuns = { 'Avionski mitraljez': hits.machineGun, 'Teški avionski mitraljez': hits.heavyMachineGun, 'Avionski top': hits.cannon20,
  'Teški avionski top': hits.shell37 }
const automaticTypes = ['Automat', 'Puškomitraljez', 'Univerzalni mitraljez', 'Protivavionski top', ...Object.keys(aircraftGuns)]
/** The kind of hit of each type of gun in `hits`. */
const hitOfType = { Pištolj: hits.pistol, Automat: hits.submachineGun, Puška: hits.rifle, Puškomitraljez: hits.machineGun,
  'Univerzalni mitraljez': hits.machineGun, 'Protivavionski top': hits.cannon20, ...aircraftGuns }
/** Seconds to fill a gun again, which no source gives; the same for every gun until one does. */
const reloadSeconds = 3

/**
 * A gun of `weaponStatistics` by its `key`, from its real values: an automatic fires while its trigger is held at its
 * cyclic rate, any other gun once a pull at its practical rate; it holds its `magazine` of rounds, then takes `reload`
 * seconds to fill, and reaches its effective range in metres, or the `assumedRange` its record gives in place of an unknown one, times the game's `scale`, or
 * `reach` where neither is known, with its bullet's `speed` at the same scale; one that fires no rounds, as a flamethrower, is null. A
 * hit deals the `damage` of its type of gun in `hits`, a bullet's, which armour stops. A machine gun fires its `burst`
 * of rounds a pull, its record's `assumedBurst`. A round that is not a bullet, as a cannon's shell, is `explosive`: armour does not stop it.
 */
export function firearmOf(key, { scale = 1, reach } = {}) {
  const { type, rounds, rate, practicalRate, range, assumedRange, assumedBurst, velocity } = weaponStatistics[key]
  const metres = range?.[1] ?? assumedRange
  const automatic = automaticTypes.includes(type)
  const perMinute = automatic || !practicalRate ? rate && (rate[0] + rate[1]) / 2 : practicalRate
  if (!perMinute) return null
  return { automatic, repeat: 60 / perMinute, magazine: rounds && parseInt(rounds), reload: reloadSeconds, burst: assumedBurst,
    reach: metres ? metres * scale : reach, speed: velocity * scale, damage: hitOfType[type].damage, explosive: !hitOfType[type].bullet }
}

/**
 * How far off, in radians either way, a soldier's shot may go in battle, at any distance: some 1°, so he hits a man at
 * 30 m about every other shot, at 100 m one in 14 and at 200 m one in 50. These are the hits of riflemen at the butts
 * (Hitchman, ORO-T-160, 1952) cut to the seventh to tenth that small arms achieved under fire in over 100 battles
 * (Rowland, RUSI Journal 1986; owner, 2026-11-29).
 */
export const aimError = Math.PI / 180

/** How fast a soldier swings round to a target, in radians a second: half round in a second, approximated. */
export const soldierTurn = Math.PI

/**
 * Swings `body` round toward `target`, seen from `from`, by as far as it turns in `dt` seconds at `soldierTurn`, as a
 * man brings his gun to bear; says whether he faces it within `laidWithin`, when he may fire (plan CEV-NISAN).
 */
export function swingTo(body, from, target, dt) {
  const wanted = Math.atan2(from.z - target.z, target.x - from.x)
  body.yaw = turnToward(body.yaw, wanted, soldierTurn * dt)
  return Math.abs(turn(body.yaw, wanted)) < laidWithin
}

/** Turns `body` to fire from `from` at `target`, its yaw and pitch each off by up to `aimError`, as `random` picks. */
export function aimAt(body, from, target, random = Math.random) {
  const dx = target.x - from.x, dy = target.y - from.y, dz = target.z - from.z
  const off = () => (random() * 2 - 1) * aimError
  body.yaw = Math.atan2(-dz, dx) + off()
  body.pitch = Math.atan2(dy, Math.hypot(dx, dz)) + off()
}

/**
 * A gun in a shooter's hands, of the kind `firearmOf` gives: it fires when its trigger is pulled, a rifle once a pull,
 * an automatic again and again while it is held, each shot after `repeat` seconds. Its last round spent, it reloads for
 * `reload` seconds.
 */
export default class Firearm {
  constructor(kind) {
    Object.assign(this, kind)
    this.rounds = kind.magazine
    this.wait = 0
    this.held = false
  }

  get reloading() {
    return this.rounds === 0
  }

  /** How far it is through working its bolt or reloading, from 0 just after a shot to 1 when it can fire again. */
  get readiness() {
    if (this.wait <= 0) return 1
    return 1 - this.wait / (this.reloading ? this.reload : this.repeat)
  }

  /**
   * Whether it fires this frame. A rifle requires a fresh press when ready. An automatic keeps firing while held.
   * Track the trigger even when `canFire` is false so an earlier press cannot become a new one.
   */
  pull(held, dt, canFire = true) {
    this.wait -= dt
    const firing = canFire && held && (this.automatic || !this.held)
    this.held = held
    if (this.reloading && this.wait <= 0) this.rounds = this.magazine
    // the time a shot is late carries over to the next, so its rate keeps to `repeat` at any frame rate
    if (!firing) this.wait = Math.max(0, this.wait)
    if (!firing || this.wait > 0) return false
    this.rounds--
    this.wait += this.reloading ? this.reload : this.repeat
    return true
  }
}
