import Body from '../Body.js'
import ProjectilePool from '../projectiles/ProjectilePool.js'
import FallingBomb from '../projectiles/FallingBomb.js'
import { turn } from '../../angles.js'

/**
 * How a plane flown freely handles, in metres, seconds and radians: its `stall` and `top` airspeed and the push of
 * full `thrust`, which the air's drag, growing with the square of the speed, matches at the top speed; the most it
 * banks and noses up or down, how fast it rolls and pitches with full control, the `bank` and `pitch` per radian off
 * its aim it takes to turn to it, and the rudder's own yaw at most; how fast the throttle moves; and how far its nose
 * drops, stalled. On the ground it sits nosed up `groundPitch` on its tail wheel, its wheels slow it `rolling` metres a
 * second each second and it steers at most `taxiTurn` radians a second; it lifts off, told to climb, from `liftOff` times
 * its stall speed. A Potez 25: 230 km/h from its record ([data](../../../../data/modelStatistics.json)); its stall
 * speed, not found, approximated as about 85 km/h, as of biplanes of its weight and power, and its ground attitude and
 * wheels as of other tail-wheel biplanes.
 */
export const potezHandling = {
  stall: 24, top: 64, thrust: 6, maxBank: 1.2, maxPitch: 1.3, rollRate: 1.8, pitchRate: .8,
  bank: 2.5, pitch: 2, rudder: .15, throttleRate: .5, stallDive: -.6,
  groundPitch: .2, rolling: 1.2, taxiTurn: .6, liftOff: 1.15,
}

/**
 * The gentlest touch of the ground a plane lands on rather than crashes: at most `sink` metres a second down, `speed`
 * times its stall speed and `bank` radians of bank, its nose no lower than `noseDown`.
 */
export const touchdown = { sink: 3, speed: 1.7, bank: .25, noseDown: -.15 }

/** Hit down to `below` of its health, its engine gives only `power` of its thrust (approximated). */
export const engineHit = { below: .5, power: .6 }

/** Seconds a dropped bomb may fall, long enough to reach the ground from the height such a plane flies at. */
const bombLife = 30

const clamp = (value, most) => Math.max(-most, Math.min(most, value))

/**
 * Where a bomb leaves `plane`: from its body, `bombHeight` of its height over the bottom of its wheels, where its `y`
 * is, as its model is drawn standing on it (owner: the bomb fell from well under the plane).
 */
export const bombHeight = .4
export const bombFrom = plane => ({ x: plane.x, y: plane.y + plane.size.height * bombHeight, z: plane.z })

/**
 * A plane flown freely over the land, as in flight games: it flies along its nose at its `speed`, which its throttle
 * pushes and its drag and climbing slow; it turns by banking, as a real plane does, and noses up or down, to the
 * `aim` it is given, or, with none, banks and pitches as the hand on its stick tells it (`banking`, `pitching`). Under its stall speed its
 * wings lose their lift: it sinks, its nose drops and its controls go soft till it has its speed again. Shot down, it
 * falls nose first. Where it meets `groundAt(x, z)` it lands if it satisfies `touchdownAt(x, z)`, and rolls on its
 * wheels, or crashes. On the ground, as it starts unless `airborne`, the throttle pulls it along, its tail wheel steers
 * it to the aim, or as the stick banks it, and, fast enough and told to climb, it takes off. `roll` is its bank, positive to its left. It carries
 * `bombs` of `bombDamage`, dropped one every `bombInterval` seconds at most, which leave it at its own speed and fall;
 * where one bursts, on the ground or on one of its `targets`, it calls `onBurst(point)`. Hit hard (`engineHit`), its
 * engine loses power.
 */
export default class FreePlane extends Body {
  constructor({ handling = potezHandling, groundAt = () => 0, airborne = true, speed = airborne ? handling.top * .8 : 0,
    throttle = airborne ? .8 : 0, touchdownAt = () => touchdown, bombs = 0, bombDamage, bombInterval = 1, onBurst = null,
    ...rest } = {}) {
    super({ ...rest, states: { idle: {}, dead: {} } })
    Object.assign(this, { handling, groundAt, touchdownAt, speed, throttle, airborne, bombInterval, onBurst })
    this.bombsLeft = bombs
    const damage = bombDamage && { min: bombDamage, max: bombDamage }
    this.bombs = new ProjectilePool(() => new FallingBomb({ groundAt, life: bombLife, ...damage && { damage } }))
    this.sinceBomb = Infinity
    this.burstsSeen = new Map()
    /** What its bombs may hit on their way down. */
    this.targets = []
    this.roll = 0
    /** Metres a second it sinks for want of lift. */
    this.sink = 0
    if (!airborne) this.sitDown()
    /** Where it is told to fly, a direction `{ yaw, pitch }`, or none to fly on as it is. */
    this.aim = null
    /** The bank asked for by hand: 1 to its left, -1 to its right, 0 to turn to the aim. */
    this.banking = 0
    /** The elevator held by hand, with no aim: 1 nose up, -1 nose down, 0 to let it level out, trimmed for level flight. */
    this.pitching = 0
    /** The throttle opened (1) or closed (-1) by hand, or left (0). */
    this.throttling = 0
  }

  /** The share of its wings' lift it has at its speed: all of it from its stall speed on. */
  get lift() {
    return Math.min(1, (this.speed / this.handling.stall) ** 2)
  }

  get stalled() {
    return this.lift < 1
  }

  /** How much its controls answer: none stalled, all once a third of the way from its stall to its top speed. */
  get authority() {
    const { stall, top } = this.handling
    return Math.max(0, Math.min(1, (this.speed - stall) / ((top - stall) / 3)))
  }

  /** The share of its engine's thrust it still has. */
  get power() {
    return this.health.current / this.health.maximum > engineHit.below ? 1 : engineHit.power
  }

  /** Whether it stands on the ground, landed or not yet off, unhurt. */
  get parked() {
    return !this.airborne && this.alive && this.speed < 1
  }

  update(dt) {
    if (this.airborne) {
      if (this.alive) this.steer(dt)
      else this.spin(dt)
      this.fly(dt)
    } else if (this.alive) this.taxi(dt)
    this.sinceBomb += dt
    this.bombs.update(dt, this.targets)
    for (const bomb of this.bombs.projectiles) {
      if (bomb.bursts === (this.burstsSeen.get(bomb) ?? 0)) continue
      this.burstsSeen.set(bomb, bomb.bursts)
      this.onBurst?.({ x: bomb.x, y: bomb.y, z: bomb.z })
    }
    super.update(dt)
  }

  /** Lets a bomb go from its body, in flight, if it has one left and the last has gone; returns whether it did. */
  dropBomb() {
    if (!this.alive || !this.airborne || !this.bombsLeft || this.sinceBomb < this.bombInterval) return false
    this.bombs.fire(bombFrom(this), this.yaw, this.pitch, this.speed)
    this.bombsLeft--
    this.sinceBomb = 0
    return true
  }

  /** The throttle pulls it along the ground, its wheels slow it, its tail wheel turns it, and it lifts off. */
  taxi(dt) {
    const h = this.handling
    this.throttle = Math.max(0, Math.min(1, this.throttle + this.throttling * h.throttleRate * dt))
    const drag = h.thrust / h.top ** 2
    this.speed = Math.max(0, this.speed + (h.thrust * this.throttle * this.power - drag * this.speed ** 2 - h.rolling) * dt)
    const steering = h.taxiTurn * Math.min(1, this.speed / 5) * dt
    if (this.aim) this.yaw += clamp(turn(this.yaw, this.aim.yaw), steering)
    else this.yaw += this.banking * steering
    this.x += Math.cos(this.yaw) * this.speed * dt
    this.z -= Math.sin(this.yaw) * this.speed * dt
    this.y = this.groundAt(this.x, this.z)
    if (this.speed >= h.stall * h.liftOff && (this.aim ? this.aim.pitch > 0 : this.pitching > 0)) this.airborne = true
  }

  /** It stands on its wheels where it is, nose up on its tail wheel, wings level. */
  sitDown() {
    this.airborne = false
    this.y = this.groundAt(this.x, this.z)
    this.pitch = this.handling.groundPitch
    this.roll = this.sink = 0
  }

  /** Its throttle, speed, bank, pitch and heading this frame, as its controls and the air have them. */
  steer(dt) {
    const h = this.handling
    this.throttle = Math.max(0, Math.min(1, this.throttle + this.throttling * h.throttleRate * dt))
    const drag = h.thrust / h.top ** 2
    this.speed = Math.max(0, this.speed + (h.thrust * this.throttle * this.power - drag * this.speed ** 2
      - this.gravity * Math.sin(this.pitch)) * dt)
    const { authority } = this
    const yawOff = this.aim ? turn(this.yaw, this.aim.yaw) : 0
    // with no aim, the hand on the elevator pitches it, or, let go, the trim levels it
    const pitchTo = this.aim ? (this.aim.pitch - this.pitch) * h.pitch
      : this.pitching ? this.pitching * h.pitchRate : -this.pitch * h.pitch
    // banked by hand, or as far as it takes to turn to the aim; it rolls, if slowly, even stalled
    const bankTo = this.banking ? this.banking * h.maxBank : clamp(yawOff * h.bank, h.maxBank)
    this.roll += clamp(bankTo - this.roll, h.rollRate * Math.max(authority, .3) * dt)
    // stalled, its nose drops whatever it is told
    if (this.stalled) this.pitch += clamp(h.stallDive - this.pitch, h.pitchRate * dt)
    else this.pitch = clamp(this.pitch + clamp(pitchTo, h.pitchRate) * authority * dt, h.maxPitch)
    // banked, it turns, sooner the slower it flies, and its rudder takes it the last bit to the aim
    const turnRate = this.speed > 1 ? this.gravity * Math.tan(this.roll) / this.speed : 0
    this.yaw += (turnRate + clamp(yawOff * h.bank, 1) * h.rudder * authority) * dt
    // the lift it lacks no longer holds it up; flying again, it stops sinking
    this.sink = this.stalled ? this.sink + this.gravity * (1 - this.lift) * dt : this.sink * Math.exp(-2 * dt)
  }

  /** Shot down, its nose goes down and it rolls over as it falls. */
  spin(dt) {
    this.pitch += clamp(this.handling.stallDive * 1.5 - this.pitch, dt)
    this.roll += dt
    this.sink += this.gravity * dt
  }

  /** It moves along its nose and sinks; where it meets the ground, it lands, touching it gently, or is wrecked. */
  fly(dt) {
    const level = Math.cos(this.pitch) * this.speed, climb = this.climbRate
    this.x += Math.cos(this.yaw) * level * dt
    this.z -= Math.sin(this.yaw) * level * dt
    this.y += climb * dt
    const ground = this.groundAt(this.x, this.z)
    if (this.y > ground) return
    if (this.alive && this.gentle(climb)) {
      this.speed = level
      return this.sitDown()
    }
    this.y = ground
    this.airborne = false
    this.speed = this.sink = 0
    if (this.alive) this.setState('dead')
  }

  get climbRate() {
    return Math.sin(this.pitch) * this.speed - this.sink
  }

  /** The first thing to correct before touchdown, using the same limits as landing. */
  landingIssue(climb = this.climbRate) {
    const limits = this.touchdownAt(this.x, this.z)
    if (!(this.speed <= this.handling.stall * limits.speed)) return 'speed'
    if (!(Math.abs(this.roll) <= limits.bank)) return 'bank'
    if (!(this.pitch >= limits.noseDown)) return 'nose'
    if (!(climb >= -limits.sink)) return 'sink'
    return null
  }

  /** Whether it touches the ground gently enough to land, coming down `climb` metres a second. */
  gentle(climb) {
    return this.landingIssue(climb) === null
  }
}
