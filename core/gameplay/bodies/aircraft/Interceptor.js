import Body from '../Body.js'
import Cooldown from '../../Cooldown.js'
import ProjectilePool from '../projectiles/ProjectilePool.js'
import Bullet from '../projectiles/Bullet.js'
import FallingBomb from '../projectiles/FallingBomb.js'
import { hits, toughness } from '../../durability.js'
import { firearmOf } from '../../Firearm.js'
import { mayEnter, stillOnGround, touchdown, wreckOnGround } from './planeStates.js'

/**
 * A fighter that hunts a bomber, in the bomber's own frame, where the world flows past: it closes at `speed` metres a
 * second, turns `turn` radians a second, and fires at it when it is within `range` metres and `cone` radians of its
 * nose, its rounds flying for `life` seconds at `pace` of their real speed, as the game flies at a fraction of the real
 * one; only `hitShare` of them fly true, as some two in a hundred of the Luftwaffe pilots' rounds hit a bomber (TWZ,
 * "This Is What It Took To Defend A B-17 Bomber"), and the rest pass it by; a plane whose guns are not known fires a machine gun's round every `interval` seconds at `bulletSpeed`. It is
 * as tough as a fighter of `durability`, and drops a bomb at most every `bombReload` seconds.
 * Nearer than `breakAway` it pulls away, and comes round again once `reach` metres off; it keeps between `floor` and
 * `ceiling` metres above the ground. Shot down, it dives at `fall` metres a second, rolling `crashRoll` a second; set to
 * land, it glides down `glide` radians nose down, the last `flare` metres raising its nose to how it stands on its
 * wheels and sinking down to `touchdown` of its glide, and on the ground brakes as every plane does.
 * Flown by a player, it climbs or dives at up to `climb` radians.
 */
export const interceptor = { speed: 45, turn: 1.2, range: 150, cone: .15, interval: .15, bulletSpeed: 160, life: 1.5,
  pace: .2, hitShare: .02, breakAway: 30, reach: 220, floor: 12, ceiling: 140, fall: 18, crashRoll: 2,
  glide: .15, flare: 8, touchdown: .15, climb: .5, bombReload: .5 }

/**
 * A gun of a plane as it fires: the rounds of its kind, from `weaponStatistics` by its `gun` key, or a machine gun's
 * where none is given, each as often as it fires, as fast as it flies in the game and dealing its damage.
 */
function mounted({ gun, rounds = Infinity, at }, clock) {
  const kind = gun ? firearmOf(gun, { scale: interceptor.pace })
    : { repeat: interceptor.interval, speed: interceptor.bulletSpeed, damage: hits.machineGun.damage, explosive: false }
  const { repeat, speed, damage, explosive } = kind
  return { at, rounds, speed, damage, explosive, reload: new Cooldown({ seconds: repeat, clock }) }
}

/** The rate at which a heading turns toward `to` from `from`, both in radians, the short way round. */
const turnToward = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from))

/** It flies straight on, wings level, holding its fire. */
const straight = { update: (plane, dt) => plane.fly(0, dt) }

const states = {
  idle: straight,
  move: straight,
  /** It stands still. */
  still: stillOnGround,
  /** It glides down to the ground and rolls to a stop, for good. */
  land: {
    update: (plane, dt) => {
      const height = plane.y - plane.groundAt(plane.x, plane.z) - plane.restHeight
      if (height > 0) {
        // lower than `flare` it raises its nose, easing to how it stands on its wheels, and sinks ever slower
        const share = Math.min(1, height / interceptor.flare)
        plane.fly(share * -interceptor.glide + (1 - share) * plane.restPitch, dt)
        plane.vy = -plane.speed * Math.sin(interceptor.glide) * Math.max(share, interceptor.touchdown)
        return
      }
      // on its wheels it rolls level along the ground, its nose at rest
      plane.speed = Math.max(0, plane.speed - touchdown.brake * dt)
      plane.fly(0, dt)
      plane.pitch = plane.restPitch
      plane.vy = 0
    },
  },
  /** It flies at its target and fires when it has it in its sights. */
  attack: {
    update: (plane, dt) => {
      plane.steerTo(plane.target, dt)
      if (plane.distance < interceptor.breakAway) plane.setState('extend')
      else if (plane.inSights) plane.fire()
    },
  },
  /** It pulls away the way it flies, to a point `reach` metres on, until far enough to turn and come again. */
  extend: {
    enter: plane => {
      plane.goal = plane.ahead(interceptor.reach * 1.5)
      plane.goal.y = plane.target.y + interceptor.floor
    },
    update: (plane, dt) => {
      plane.steerTo(plane.goal, dt)
      if (plane.distance > interceptor.reach) plane.setState('attack')
    },
  },
  /** A player flies it: it turns, banking, and climbs or dives as told, firing only when told. */
  flown: {
    update: (plane, dt) => {
      const { across, climb } = plane.command
      const step = interceptor.turn * dt
      plane.yaw -= across * step
      plane.pitch += Math.max(-step, Math.min(step, climb * interceptor.climb - plane.pitch))
      plane.roll += (-across - plane.roll) * Math.min(1, dt * 3)
      plane.cruise()
    },
  },
  dead: {},
  /** It lies wrecked on the ground. */
  wreck: wreckOnGround,
}

/**
 * An enemy fighter, which makes pass after pass at `target`, a body, firing at it; `groundAt(x, z)` is the ground under
 * it and `clock` the game clock. Its `guns` fire together, each `gun` of `weaponStatistics` at its own rate, with the
 * damage of its kind, from each of its muzzles `at`, `ahead` of the plane's middle, `up` and to its `side`, in
 * metres, until its `rounds` a muzzle are spent; with none given it has a machine gun in its nose, and with none at all
 * no guns that fire ahead. It carries `bombs`, as many as it did, and drops them one by one.
 * Shot down, it falls to the ground and lies there.
 */
export default class Interceptor extends Body {
  constructor({ target, clock, groundAt = () => 0, size = { length: 4, height: 1.5, width: 4 }, guns, bombs = 0,
    hitShare = interceptor.hitShare, random = Math.random, restHeight = size.height / 2, restPitch = 0, ...rest } = {}) {
    super({ size, ...toughness('fighter'), ...rest, states, initial: 'attack' })
    Object.assign(this, { target, groundAt, hitShare, random, restHeight, restPitch, speed: interceptor.speed })
    this.guns = (guns ?? [{ at: [{ ahead: size.length / 2, up: 0, side: 0 }] }]).map(gun => mounted(gun, clock))
    this.roll = 0
    /** What a player tells it, each from -1 to 1: right or left, and up or down. */
    this.command = { across: 0, climb: 0 }
    this.goal = null
    this.rounds = new ProjectilePool(() => new Bullet({ life: interceptor.life }))
    this.bombsLeft = bombs
    this.bombs = bombs ? new ProjectilePool(() => new FallingBomb({ groundAt })) : null
    this.bombReload = new Cooldown({ seconds: interceptor.bombReload, clock })
    this.aim()
  }

  /** How far its target is, in metres. */
  get distance() {
    const { target } = this
    return Math.hypot(target.x - this.x, target.y - this.y, target.z - this.z)
  }

  /** Whether its living target is within range and in front of its nose. */
  get inSights() {
    const { target } = this
    if (!target.alive || this.distance > interceptor.range) return false
    const way = { x: target.x - this.x, y: target.y - this.y, z: target.z - this.z }
    const yaw = Math.atan2(-way.z, way.x), pitch = Math.atan2(way.y, Math.hypot(way.x, way.z))
    return Math.abs(turnToward(this.yaw, yaw)) < interceptor.cone && Math.abs(pitch - this.pitch) < interceptor.cone
  }

  get airborne() {
    return this.y > this.groundAt(this.x, this.z) + this.restHeight
  }

  /** Points its nose straight at its target. */
  aim() {
    const { target } = this
    const way = { x: target.x - this.x, y: target.y - this.y, z: target.z - this.z }
    this.yaw = Math.atan2(-way.z, way.x)
    this.pitch = Math.atan2(way.y, Math.hypot(way.x, way.z))
  }

  /** Turns its nose toward `point` as fast as it can, banking into the turn, and flies on along it. */
  steerTo(point, dt) {
    const way = { x: point.x - this.x, y: point.y - this.y, z: point.z - this.z }
    const step = interceptor.turn * dt
    const yawTurn = turnToward(this.yaw, Math.atan2(-way.z, way.x))
    const pitchTurn = Math.atan2(way.y, Math.hypot(way.x, way.z)) - this.pitch
    this.yaw += Math.max(-step, Math.min(step, yawTurn))
    this.pitch += Math.max(-step, Math.min(step, pitchTurn))
    this.roll += (Math.max(-1, Math.min(1, yawTurn)) - this.roll) * Math.min(1, dt * 3)
    const ground = this.groundAt(this.x, this.z)
    if (this.y < ground + interceptor.floor) this.pitch = Math.max(this.pitch, .2)
    if (this.y > ground + interceptor.ceiling) this.pitch = Math.min(this.pitch, -.2)
    this.cruise()
  }

  /** Flies at its speed along its nose. */
  cruise() {
    const level = Math.cos(this.pitch) * this.speed
    this.vx = Math.cos(this.yaw) * level
    this.vy = Math.sin(this.pitch) * this.speed
    this.vz = -Math.sin(this.yaw) * level
  }

  /** A player's `across` and `climb`, each from -1 to 1, take it over from what it was doing, as the game's keys do. */
  steer({ across, climb }) {
    this.command = { across, climb }
    if ((across || climb) && this.state !== 'flown') this.setState('flown')
  }

  /** Flies on its heading, its nose easing to `pitch` and its wings to level. */
  fly(pitch, dt) {
    const step = interceptor.turn * dt
    this.pitch += Math.max(-step, Math.min(step, pitch - this.pitch))
    this.roll -= this.roll * Math.min(1, dt * 3)
    this.cruise()
  }

  /** Set to land, it comes down and rolls to a stop. */
  get landing() {
    return this.state === 'land'
  }

  /** Landing or shot down, it does not take off again; a landing plane can still be shot down. */
  setState(name) {
    if (mayEnter(this, name)) super.setState(name)
  }

  /** Where a muzzle of its guns is, where it flies now. */
  muzzleAt({ ahead, up, side }) {
    const point = this.ahead(ahead, up)
    return { x: point.x + Math.sin(this.yaw) * side, y: point.y, z: point.z + Math.cos(this.yaw) * side }
  }

  /**
   * Where a round flying at `speed` goes: along its nose if it flies true, as `hitShare` of them do, by default a
   * fighter's against a bomber, or else off it by just enough to pass its target by, also as far as the target can move
   * while the round flies to it, at its top `speed` if it has one, as a swinging bomber speeds up across within the
   * flight, which way round `random` picks, so its tracer is seen to miss.
   */
  aimOf(speed) {
    const { yaw, pitch, target, distance } = this
    if (this.random() < this.hitShare) return { yaw, pitch }
    const { length = 4, height = 4, width = 4 } = target.size ?? {}
    const { x = target.vx ?? 0, y = target.vy ?? 0, z = target.vz ?? 0 } = target.velocity ?? {}
    const drift = Math.max(Math.hypot(x, y, z), target.speed ?? 0) * distance / speed
    const clear = Math.atan2(Math.hypot(length, height, width) / 2 + drift, Math.max(1, distance)) * (1.2 + this.random())
    const way = this.random() * Math.PI * 2
    return { yaw: yaw + Math.cos(way) * clear, pitch: pitch + Math.sin(way) * clear }
  }

  /** Fires every gun that has reloaded and has rounds left, from all its muzzles, along its nose. */
  fire() {
    let fired = false
    for (const gun of this.guns) {
      if (!gun.rounds || !gun.reload.ready) continue
      for (const muzzle of gun.at) {
        const { yaw, pitch } = this.aimOf(gun.speed)
        const round = this.rounds.fire(this.muzzleAt(muzzle), yaw, pitch, gun.speed)
        Object.assign(round, { damage: gun.damage, explosive: gun.explosive })
      }
      gun.rounds--
      gun.reload.start()
      fired = true
    }
    if (fired) this.shotsFired++
  }

  /** Drops one of its bombs, if it has any left and has reloaded; it falls on as the plane flew. Returns whether. */
  dropBomb() {
    if (this.dead || !this.bombsLeft || !this.bombReload.ready) return false
    const bomb = this.bombs.fire({ x: this.x, y: this.y - this.size.height / 2, z: this.z }, this.yaw, 0, 0)
    Object.assign(bomb, { vx: this.vx, vy: this.vy, vz: this.vz })
    this.bombsLeft--
    this.bombReload.start()
    return true
  }

  update(dt) {
    if (this.dead && this.airborne) {
      this.vy = -interceptor.fall
      this.roll += interceptor.crashRoll * dt
    }
    super.update(dt)
    if ((this.dead || this.landing) && !this.airborne) {
      if (this.dead) this.vx = this.vz = 0
      else this.pitch = this.restPitch
      this.vy = 0
      this.y = this.groundAt(this.x, this.z) + this.restHeight
    }
    this.rounds.update(dt, [this.target])
    this.bombs?.update(dt, [this.target])
  }
}
