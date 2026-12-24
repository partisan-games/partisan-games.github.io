/**
 * When a soldier throws a grenade, in metres: at a target no farther than `reach`, as far as a man throws one, and
 * no nearer than `near`, so its burst does not reach him.
 */
export const grenadier = { reach: 25, near: 8 }

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

/**
 * Throws the grenade of a `GrenadeHand` at the nearest living one of `targets` in its throw, whenever the last has
 * burst and he is not busy with another blow: he faces it, stands up, holds his grenade up for `windup` seconds, so
 * the other side may still fell him, and throws it where it is, or, to `lead` a target on the move, where it will be
 * when the grenade comes down. It goes with the controller that fights with his gun, after it, and stands him up while
 * he throws.
 */
export default class Grenadier {
  constructor(hand, targets, { windup = 0, lead = false } = {}) {
    Object.assign(this, { hand, targets, windup, lead })
    /** The target he is about to throw at, and the seconds he has held his grenade up at it. */
    this.aiming = null
    /** Where each target was, and how fast it goes, `{ x, z, vx, vz }`. */
    this.tracks = new Map()
  }

  update(dt = 0) {
    const { hand } = this, body = hand.thrower
    if (this.lead) this.track(dt)
    if (body.dead) return
    if (body.swing?.kind === 'throw') {
      if ('crouched' in body) body.crouched = false
      return
    }
    if (body.swing || hand.grenade.active) return
    if (this.aiming && !this.inThrow(this.aiming.target)) this.aiming = null
    if (!this.aiming) {
      const nearest = this.targets.filter(target => this.inThrow(target))
        .sort((a, b) => distance(a, body) - distance(b, body))[0]
      if (!nearest) return
      this.aiming = { target: nearest, time: 0 }
    }
    const { target } = this.aiming
    body.face(target)
    if ('crouched' in body) body.crouched = false
    this.aiming.time += dt
    if (this.aiming.time < this.windup) return
    this.aiming = null
    hand.throwAt(this.lead ? this.ahead(target) : target)
    body.attack('throw')
  }

  inThrow(target) {
    const away = distance(target, this.hand.thrower)
    return target.alive && away <= grenadier.reach && away >= grenadier.near
  }

  /** How fast each target goes, from where it was the frame before. */
  track(dt) {
    for (const target of this.targets) {
      const last = this.tracks.get(target)
      const moved = last && dt > 0
      this.tracks.set(target, { x: target.x, z: target.z, vx: moved ? (target.x - last.x) / dt : 0,
        vz: moved ? (target.z - last.z) / dt : 0 })
    }
  }

  /** Where `target` will be when a grenade thrown now comes down, its throw's swing up to the release and its flight. */
  ahead(target) {
    const { hand } = this
    const { vx = 0, vz = 0 } = this.tracks.get(target) ?? {}
    const swing = Math.max(0, (hand.thrower.actions?.throw ?? 0) - hand.throwing.release)
    let point = { x: target.x, z: target.z }
    // each guess of where it lands gives a better time of flight
    for (let i = 0; i < 3; i++) {
      const time = swing + hand.flightTo(point)
      point = { x: target.x + vx * time, z: target.z + vz * time }
    }
    return point
  }
}
