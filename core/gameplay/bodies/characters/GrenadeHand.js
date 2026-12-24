import Grenade, { lob } from '../projectiles/Grenade.js'

/**
 * Hand grenades: the seconds their fuse burns, and how far a soldier lobs one, in metres, where it lands after
 * `flight` seconds. The German stick grenade (M24) burns 4.5 s and throws farther on its handle than the Yugoslav
 * spoon grenade (kašikara), which burns 4 s. A Molotov cocktail, a heavier bottle, flies shorter and `shatters` in fire
 * where it lands.
 */
export const grenades = {
  stick: { fuse: 4.5, distance: 25, flight: 2 },
  spoon: { fuse: 4, distance: 20, flight: 1.8 },
  molotov: { fuse: Infinity, shatters: true, distance: 15, flight: 1.6 },
}

/**
 * The Mixamo throw "Toss Grenade": the grenade leaves the hand `release` seconds before its end, `hand.ahead` metres
 * in front of him and `hand.up` above his feet, whether the clip is whole or cut to begin later (measured on the
 * German rifleman, 2026-11-29).
 */
export const tossGrenade = { release: 1.2, hand: { ahead: .4, up: 1.7 } }

/**
 * A character's hand with one grenade of a `kind` of `grenades`: when his `throw` swing, his `throwing`, reaches
 * its release, the grenade leaves it to land on the point `throwAt` gave, or else its distance ahead of him the way he
 * faces, unless the last one still flies; a nearer throw flies lower and shorter, as a lob does.
 * `grenade` is a body of its own, which the scene adds to its world with its view; `onBurst(point)` is for the world
 * to judge what the burst reaches, and `groundAt(x, z)` what it falls on, the thrower's ground unless given, such as
 * the floor of a passing wagon. A `cooked` grenade, its fuse burnt down in the hand first, bursts as it lands.
 */
export default class GrenadeHand {
  // the thrower is not `body`, the name by which a scene finds the view of a body
  constructor(thrower, { kind = grenades.stick, throwing = tossGrenade, onBurst, isBlocked,
    groundAt = (x, z) => thrower.groundAt(x, z), cooked = false } = {}) {
    Object.assign(this, { thrower, kind, throwing })
    this.grenade = new Grenade({ onBurst, isBlocked, groundAt, gravity: thrower.gravity, fuse: kind.fuse,
      shatters: kind.shatters || cooked })
    this.released = false
    this.target = null
  }

  /** Where the next grenade lands, `{ x, z }`, or with none its distance ahead. */
  throwAt(target) {
    this.target = target && { x: target.x, z: target.z }
  }

  update() {
    const { swing } = this.thrower
    if (swing?.kind !== 'throw') this.released = false
    else if (!this.released && swing.time >= swing.length - this.throwing.release) this.release()
  }

  /** The seconds a grenade flies to land on `landing`, `{ x, z }`: a lob of the same angle flies as long as the root of how far it goes. */
  flightTo(landing) {
    const { thrower: body, kind: { distance, flight } } = this
    return Math.max(.2, flight * Math.sqrt(Math.hypot(landing.x - body.x, landing.z - body.z) / distance))
  }

  release() {
    this.released = true
    const { grenade } = this
    if (grenade.active || this.thrower.dead) return
    const { thrower: body, kind: { distance }, throwing: { hand } } = this
    const ahead = metres => ({ x: body.x + Math.cos(body.yaw) * metres, z: body.z - Math.sin(body.yaw) * metres })
    const from = { ...ahead(hand.ahead), y: body.feet + hand.up }
    const landing = this.target ?? ahead(distance)
    grenade.launch(from, lob(from, { ...landing, y: grenade.groundAt(landing.x, landing.z) }, this.flightTo(landing),
      grenade.gravity))
  }
}
