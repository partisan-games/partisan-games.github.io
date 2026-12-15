import Body from '../Body.js'
import { toughness } from '../../durability.js'
import Cooldown from '../../Cooldown.js'
import ProjectilePool from '../projectiles/ProjectilePool.js'
import Bullet from '../projectiles/Bullet.js'
import Grenade, { lob } from '../projectiles/Grenade.js'
import { stand } from '../ground.js'
import geometry from '../../reinforcementGeometry.js'
import { aimError, firearmOf } from '../../Firearm.js'

/**
 * Metres of the side view to a real metre, for a gun's reach and its bullet: a rifle's 760 m/s round crosses the
 * screen at 30 m/s and reaches about 20 m, as the soldiers were measured at 30.8 px a metre.
 */
const sideScale = 30 / 760

/**
 * A soldier's gun by its `weaponStatistics` key, at its real rate (`interval` seconds between shots), magazine, reach
 * and bullet speed in the side view, and the damage of its round on the shared scale of `durability`.
 */
export const sideGun = key => {
  const { repeat, ...gun } = firearmOf(key, { scale: sideScale })
  return { ...gun, firearm: key, interval: repeat }
}

/** How steep, in radians, a shot must be for a soldier to raise his rifle to the sky. */
const steep = .6

/**
 * A grenade's throw: it lasts `duration` seconds and lets the grenade go at `release` from his hand; it flies `flight`
 * seconds to the ground `feet` metres down the view from his middle, from `short` metres in front of his middle for
 * the gentlest throw to `ahead` for the strongest, which a player gets by holding the throw `charge` seconds. Where
 * his `hand` lets go, ahead of his middle and above that ground, is measured from the picture of his throw.
 */
export const grenadeThrow = { duration: .5, release: .25, flight: .5, short: 2.5, ahead: 5, feet: .9, charge: .5,
  hand: { ahead: .375, up: 1.675 } }

const lineRifle = (name, key) => ({ ...sideGun(key), ahead: true, muzzle: { level: geometry[name] } })
const partisanRifle = (role, key = 'mauserM24') => lineRifle('partisan-' + role, key)

/**
 * The numbers of each soldier seen from the side, which a game picks and may change: his hit box in metres, his
 * walking pace in metres a second, the seconds he takes to kneel or rise (`kneel.rise`), kneeling at rest to fire
 * (`kneel.rests`) or walking crouched at `kneel.pace` of his pace, the seconds to reload after a shot
 * (`reloadTime`), whether he has a `special` action of his role, as a loader's work or an officer's signal, and his `weapon`. A gun fires bullets every `interval` seconds
 * and pauses `reload` seconds after its `magazine` (ammunition never runs out), or only counts its shots
 * (`bullets: false`), the first after a wait (`waits`); it can `turn` to aim, only `above`
 * him or only `ahead`, stops him to fire unless he fires on the move (`onTheMove`), and fires from its `muzzle`, level
 * or raised, ahead of his middle and above it, at the `shots` a story offers. A grenade is thrown as `grenadeThrow`.
 */
export const sideSoldiers = {
  skirmisher: { size: { length: 2.2, height: 2, width: .25 }, speed: 1, kneel: { rise: .6, rests: true },
    weapon: { ...sideGun('mauserM24'), bullets: false, waits: true } },
  rifleman: { size: { length: 1.41, height: 1.83, width: .43 }, speed: .97,
    weapon: { ...sideGun('mp40'), steep, turns: true, above: true, staggered: true, muzzle: { level: { ahead: .68, above: .36 }, up: { ahead: .26, above: 1.06 } },
      shots: { straight: { x: 13, y: 1.93 }, up: { x: 6.5, y: 13 } } } },
  courier: { size: { length: 2.21, height: 1.66, width: .43 }, speed: .97,
    weapon: { ...sideGun('mauserM24'), steep, turns: true, above: true, staggered: true, muzzle: {
      level: { ahead: 0.9254022988505747, above: 0.1526436781609195 },
      up: { ahead: 0.6868965517241379, above: 0.9063218390804598 } },
    shots: { straight: { x: 13, y: 1.93 }, up: { x: 6.5, y: 13 } } } },
  runner: { size: { length: .7, height: 1.8, width: .55 }, speed: 8,
    weapon: { ...partisanRifle('runner'), onTheMove: true, shots: { straight: { x: 10, y: 0 } } } },
  lmg: { size: { length: .7, height: 1.8, width: .55 }, speed: 3,
    weapon: { ...partisanRifle('lmg', 'zb26'), shots: { straight: { x: 10, y: 0 } } } },
  rear: { size: { length: .7, height: 1.8, width: .55 }, speed: 2,
    weapon: { ...partisanRifle('rear'), onTheMove: true, shots: { straight: { x: 10, y: 0 } } } },
  loader: { size: { length: .7, height: 1.8, width: .55 }, speed: 2, special: true },
  germanInfantry: { size: { length: .9, height: 1.8, width: .43 }, speed: 1.05, kneel: { rise: .175, pace: .5 },
    weapon: { ...lineRifle('german-infantry', 'kar98k'), shots: { straight: { x: 10, y: 0 } } } },
  germanPackInfantry: { size: { length: .9, height: 1.8, width: .43 }, speed: 1.05,
    weapon: { ...lineRifle('german-pack-infantry', 'kar98k'), shots: { straight: { x: 10, y: 0 } } } },
  germanGunner: { size: { length: .9, height: 1.8, width: .43 }, speed: 1.05,
    weapon: { ...lineRifle('german-gunner', 'mp40'), shots: { straight: { x: 10, y: 0 } } } },
  germanOfficer: { size: { length: .9, height: 1.8, width: .43 }, speed: 1.05, special: true,
    weapon: { ...lineRifle('german-officer', 'kar98k'), shots: { straight: { x: 10, y: 0 } } } },
  chetnikRifleman: { size: { length: .9, height: 1.8, width: .43 }, speed: 1.4,
    weapon: { ...lineRifle('chetnik-rifleman', 'mauserM24'), shots: { straight: { x: 10, y: 0 } } } },
  chetnikAssault: { size: { length: .9, height: 1.8, width: .43 }, speed: 4,
    weapon: { ...lineRifle('chetnik-assault', 'mauserM24'), onTheMove: true, shots: { straight: { x: 10, y: 0 } } } },
  chetnikGunner: { size: { length: .9, height: 1.8, width: .43 }, speed: 1.2,
    weapon: { ...lineRifle('chetnik-gunner', 'zb26'), shots: { straight: { x: 10, y: 0 } } } },
  // he walks as fast as the keys of Krupanj take him at most
  grenadier: { size: { length: 1.65, height: 1.8, width: 1.8 }, speed: 5.26, weapon: { grenade: grenadeThrow } },
}

/** Stops him, unless a controller steers his speed itself, as the keys glide a grenadier to a stop; a dead one stops. */
const stop = soldier => {
  if (!soldier.steered || soldier.dead) soldier.vx = soldier.vz = 0
}

/**
 * One shot of `fireOnce`, the same in every game: he stops and aims `aim` seconds, fires, an automatic at its rate,
 * and goes on `after` seconds after his first round. Set to attack, as in the catalogue, he fires as his gun is ready.
 */
export const shot = { aim: .8, after: .2 }

/** He stands, walks the way he faces, fires his weapon, or lies dead; some also kneel, reload or do their role's `special` action. */
const baseStates = {
  idle: { enter: stop },
  move: {
    enter: (soldier, from) => {
      // one made walking enters it before he has his numbers, and starts standing
      if (soldier.kind?.kneel?.rests && from !== 'standUp') soldier.setState('standUp')
    },
    update: soldier => {
      if (!soldier.steered) soldier.vx = soldier.forward * soldier.speed * (soldier.crouched ? soldier.kind.kneel.pace : 1)
    },
  },
  attack: {
    enter: soldier => {
      if (!soldier.kind.weapon.onTheMove) stop(soldier)
      soldier.weapon.begin(soldier)
    },
    update: (soldier, dt) => {
      // one shot is aimed before it is fired
      if (soldier.afterShot === null || soldier.stateTime >= shot.aim) soldier.weapon.attack(soldier, dt)
      soldier.finishShot()
    },
  },
  dead: { enter: stop },
}

/** He rises or kneels where he stands, then does what he did before, or walks on after rising to walk. */
const kneelStates = {
  standUp: {
    enter: stop,
    update: soldier => {
      if (soldier.stateTime < soldier.kind.kneel.rise) return
      soldier.standing = true
      soldier.setState(soldier.kind.kneel.rests ? 'move' : soldier.afterKneel || 'idle')
    },
  },
  kneel: {
    enter: stop,
    update: soldier => {
      if (soldier.stateTime < soldier.kind.kneel.rise) return
      soldier.standing = false
      soldier.setState(soldier.afterKneel || 'idle')
    },
  },
}

/** His states, from what his numbers give him. */
function statesOf(kind, walks) {
  const { idle, move, attack, dead } = baseStates
  return {
    idle,
    ...walks && { move },
    ...kind.weapon && { attack },
    ...walks && kind.kneel && kneelStates,
    ...kind.reloadTime && { reload: {
      enter: stop,
      update: soldier => {
        if (soldier.stateTime >= soldier.kind.reloadTime) soldier.setState('idle')
      },
    } },
    ...kind.special && { special: { enter: stop } },
    dead,
  }
}

/** A gun that fires bullets at the living ones of `targets`, or only counts its shots, pausing to fill its magazine. */
class Rifle {
  constructor(soldier, gun, { clock, targets, view, bulletLife, random }) {
    this.gun = gun
    this.targets = targets
    this.random = random
    this.reload = new Cooldown({ seconds: gun.interval, clock: clock ?? soldier })
    this.rounds = gun.magazine ?? Infinity
    // soldiers standing together do not fire together
    if (gun.staggered) this.reload.start(random() * gun.interval)
    this.bullets = gun.bullets === false ? null
      : new ProjectilePool(() => new Bullet({ view, life: bulletLife, random, damage: { min: gun.damage, max: gun.damage } }))
  }

  begin() {
    if (this.gun.waits) this.reload.start()
  }

  attack(soldier) {
    soldier.shoot()
  }

  /** Fires towards the aimed point, or level with none, if it has reloaded; returns whether it fired. */
  shoot(soldier) {
    if (soldier.state === 'reload' || !soldier.canFire() || !this.reload.ready) return false
    if (this.bullets) {
      const from = soldier.muzzle, aim = soldier.aimPoint
      const pitch = aim ? Math.atan2(aim.y - from.y, Math.abs(aim.x - from.x)) : 0
      const error = aim ? aimError : 0
      this.bullets.fire(from, soldier.yaw, pitch + (this.random() * 2 - 1) * error, this.gun.speed)
    }
    // an empty magazine takes its time to fill, and he fires again from a full one
    if (--this.rounds > 0) this.reload.start()
    else {
      this.rounds = this.gun.magazine
      this.reload.start(this.gun.reload)
    }
    return true
  }

  update(soldier, dt) {
    this.bullets?.update(dt, this.targets)
  }
}

/** Grenades thrown the way he faces; `onBurst(point)` is where one bursts, for the world to judge. */
class GrenadeBag {
  constructor(soldier, { grenade }, { onBurst, grenades }) {
    this.throw = grenade
    this.grenades = grenades
    this.grenade = new Grenade({ onBurst, gravity: soldier.gravity })
    this.strength = 1
  }

  begin() {
    this.released = false
  }

  attack(soldier) {
    // set to throw with no grenade to hand or one still flying, as a story's button may, he does not
    if (!this.released && (this.grenades <= 0 || this.grenade.active)) return soldier.setState('idle')
    // also when a long step passes the moment of release
    if (!this.released && soldier.stateTime >= this.throw.release) this.release(soldier)
    if (soldier.stateTime >= this.throw.duration) soldier.setState('idle')
  }

  /** Begins a throw, from his gentlest (`strength` 0) to his strongest (1), if he can; returns whether he began. */
  shoot(soldier, strength = 1) {
    if (soldier.state === 'attack' || this.grenade.active || this.grenades <= 0) return false
    this.strength = Math.min(1, Math.max(0, strength))
    soldier.vx = soldier.vz = 0
    soldier.setState('attack')
    return soldier.state === 'attack'
  }

  /** The grenade leaves his hand to fall on the ground in front of him after its flight. */
  release(soldier) {
    this.released = true
    soldier.shotsFired++
    soldier.sinceShot = 0
    this.grenades--
    const { short, ahead, hand, flight, feet } = this.throw
    const reach = short + (ahead - short) * this.strength
    const from = { x: soldier.x + soldier.forward * hand.ahead, y: hand.up, z: soldier.z + feet }
    this.grenade.launch(from, lob(from, { x: soldier.x + soldier.forward * reach, y: 0, z: from.z }, flight, this.grenade.gravity))
  }

  update(soldier, dt) {
    this.grenade.update(dt)
  }
}

/**
 * A soldier on foot seen from the side, the same in every game of that view: he faces right (yaw 0) or left (yaw π),
 * walks the way he faces, and fires his weapon, a rifle or grenades; his numbers, one of `sideSoldiers`, are his
 * `kind`, and his `role` names it. A game makes him go and may extend his moves without changing him: a controller
 * that sets his speed itself marks him `steered`, as the keys walk a grenadier up and down the view in Krupanj. One
 * that cannot `walk` only kneels and fires. He is as tough as a soldier of `durability`, and each of his rounds deals the
 * damage of his gun. Standing on `groundAt(x)`, he falls when it gives way; his bullets hit the
 * living ones of `targets`; `clock` is the game clock, so reloading waits in a pause, and he fires only while
 * `canFire()`.
 */
export default class SideSoldier extends Body {
  constructor({ kind = sideSoldiers.rifleman, role, walks = true, groundAt = null, clock, targets = [], view = null,
    bulletLife, canFire = () => true, random = Math.random, onBurst, grenades = Infinity, ...rest } = {}) {
    super({ size: kind.size, ...toughness('soldier'), ...rest, states: statesOf(kind, walks) })
    Object.assign(this, { kind, role, groundAt, canFire, speed: kind.speed })
    /** Seconds he has lived, the clock of a rifle with no game clock. */
    this.now = 0
    this.sinceShot = Infinity
    this.steered = false
    /** Whether he stands; one who kneels at rest starts kneeling. */
    this.standing = !kind.kneel?.rests
    this.fellStanding = false
    /** The point he aims at, whether his rifle is raised to the sky for it, and whether he shows his aim at rest. */
    this.aimPoint = null
    this.raised = false
    this.aiming = false
    /** What he does again after one shot of `fireOnce`, and when its first round went, or null. */
    this.afterShot = this.shotFrom = null
    const { weapon } = kind
    this.weapon = !weapon ? null : weapon.grenade ? new GrenadeBag(this, weapon, { onBurst, grenades })
      : new Rifle(this, weapon, { clock, targets, view, bulletLife, random })
    if (groundAt) this.y = groundAt(this.x) + this.size.height / 2
  }

  /** The way he faces: 1 right, -1 left. */
  get forward() {
    return Math.cos(this.yaw) < 0 ? -1 : 1
  }

  face(way) {
    this.yaw = way < 0 ? Math.PI : 0
  }

  /** Whether he kneels or crouches, as one who can does. */
  get crouched() {
    return Boolean(this.kind.kneel) && !this.standing
  }

  setState(name) {
    if ((this.dead && name !== 'dead') || !this.states.includes(name)) return
    // any other state, or attack set again, ends one shot for good
    if (name !== 'attack' || this.state === 'attack') this.afterShot = this.shotFrom = null
    const { kneel } = this.kind
    if (kneel && this.states.includes('kneel')) {
      if (name === 'dead') this.fellStanding = this.standing || this.state === 'standUp'
      if (kneel.rests && ['idle', 'attack'].includes(name) && this.standing) {
        this.afterKneel = name
        return super.setState('kneel')
      }
      // one who crouches at will keeps doing what he did, and does not kneel twice
      if (!kneel.rests && ['kneel', 'standUp'].includes(name)) {
        if (this.standing === (name === 'standUp')) return
        if (!['kneel', 'standUp'].includes(this.state)) this.afterKneel = this.state
      }
    }
    super.setState(name)
  }

  get reach() {
    return this.kind.weapon?.reach
  }

  /** The points his rifle can be aimed at, ahead of him and above. */
  get shots() {
    return this.kind.weapon?.shots ?? {}
  }

  /**
   * Aims at `point`: a rifle that `turns` faces it and is raised if it is steep; one that fires only `above` him or
   * only `ahead` cannot aim elsewhere. Returns whether he can aim there.
   */
  aimAt(point) {
    const gun = this.kind.weapon
    if (!gun || gun.grenade) return false
    if (gun.above && point.y <= this.y) return false
    if (gun.ahead && this.forward * (point.x - this.x) <= 0) return false
    if (gun.turns && point.x !== this.x) this.face(point.x - this.x)
    this.raised = Math.atan2(point.y - this.y, Math.abs(point.x - this.x)) > (gun.steep ?? Infinity)
    this.aimPoint = { x: point.x, y: point.y }
    return true
  }

  /** Where his shot leaves: his rifle's muzzle, level or raised, or else his middle. */
  get muzzle() {
    const muzzle = this.kind.weapon?.muzzle
    const point = this.raised ? muzzle?.up : muzzle?.level
    if (!point) return { x: this.x, y: this.y, z: this.z }
    return { x: this.x + this.forward * point.ahead, y: this.y + point.above, z: this.z }
  }

  /** Fires his weapon now, a grenade as hard as `strength`, from 0 to 1, if he can; returns whether he did. */
  shoot(strength) {
    if (this.dead || !this.weapon) return false
    const shot = this.weapon.shoot(this, strength)
    if (shot && !this.kind.weapon.grenade) {
      this.shotsFired++
      this.sinceShot = 0
      if (this.afterShot !== null) this.shotFrom ??= this.now
    }
    return shot
  }

  /**
   * One `shot`, as a story's attack fires over and over: he stops, aims, fires as soon as his gun is ready and then goes
   * back to what he did. Returns whether he began it; he does not while he fires, kneels or rises.
   */
  fireOnce() {
    const before = this.state
    if (this.dead || !this.kind.weapon || this.kind.weapon.grenade || ['attack', 'kneel', 'standUp'].includes(before))
      return false
    this.setState('attack')
    if (!['attack', 'kneel'].includes(this.state)) return false
    this.afterShot = before
    return true
  }

  /** Ends one shot of `fireOnce` its `after` seconds after its first round. */
  finishShot() {
    if (this.afterShot !== null && this.shotFrom !== null && this.now - this.shotFrom >= shot.after)
      this.setState(this.afterShot)
  }

  /** The bullets of his rifle in the air, which still hit after he falls. */
  get bullets() {
    return this.weapon?.bullets ?? null
  }

  /** His grenades: the one in the air, how many he has left, and how hard the last was thrown. */
  get grenade() {
    return this.weapon?.grenade
  }

  get grenades() {
    return this.weapon?.grenades
  }

  update(dt) {
    this.now += dt
    this.sinceShot += dt
    super.update(dt)
    if (this.groundAt) stand(this, dt)
    this.weapon?.update(this, dt)
  }
}
