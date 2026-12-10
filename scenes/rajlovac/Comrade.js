/** How a comrade raids, in metres: how near he throws a Molotov from, and how far behind the leader he keeps. */
export const comrade = { throwRange: 10, gap: 3 }

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

/**
 * A partisan of the raid. Before the `alarmed()` he follows the `leader` unseen, `gap` metres behind, crouching as the
 * leader does. After it he first fires at the nearest living one of `enemies` in his reach that `sees(from, to)` finds in
 * view, crouched, to be hidden as much as he can (owner); only with none in view he gets up and runs to the nearest standing one of `aircraft` that no other comrade has taken in `claims`, a
 * map of each one's body to his aircraft, and throws his `hand`'s Molotov at it; once none stands he follows the
 * leader again.
 */
export default class Comrade {
  constructor(body, { leader, hand, alarmed, enemies, aircraft, claims, sees, gap = comrade.gap }) {
    Object.assign(this, { body, leader, hand, alarmed, enemies, aircraft, claims, sees, gap })
  }

  update() {
    const { body } = this
    if (body.dead) return this.claims.delete(this.body)
    const raiding = this.alarmed()
    const steering = raiding && (this.fight() ?? this.raid())
    if ('crouched' in body) body.crouched = raiding ? this.fighting : this.leader.crouched
    body.steer(steering || this.follow())
  }

  follow() {
    const { body, leader } = this
    if (!leader.alive || distance(body, leader) <= this.gap) return { ahead: 0 }
    body.face(leader)
    return { ahead: 1, running: distance(body, leader) > this.gap * 3 }
  }

  /** Fires at the nearest enemy he sees in reach, holding still to aim; null with none. */
  fight() {
    const { body } = this
    this.fighting = false
    if (body.swing?.kind === 'throw') return { ahead: 0 }
    let target = null, nearest = body.reach
    for (const enemy of this.enemies) {
      const away = distance(enemy, body)
      if (enemy.alive && away < nearest && this.sees(body, enemy)) [target, nearest] = [enemy, away]
    }
    if (!target) return null
    this.fighting = true
    body.face(target)
    body.attack()
    return { ahead: 0 }
  }

  /** The standing aircraft he has taken, or the nearest one nobody has; null once none stands. */
  get target() {
    const own = this.claims.get(this.body)
    if (own?.alive) return own
    const taken = new Set(this.claims.values())
    let nearest = null
    for (const plane of this.aircraft)
      if (plane.alive && !taken.has(plane) && (!nearest || distance(plane, this.body) < distance(nearest, this.body))) nearest = plane
    if (nearest) this.claims.set(this.body, nearest)
    else this.claims.delete(this.body)
    return nearest
  }

  /** Runs to his aircraft and throws at it from close by; null once none stands. */
  raid() {
    const { body, hand } = this
    const plane = this.target
    if (!plane) return null
    body.face(plane)
    if (distance(body, plane) > comrade.throwRange) return { ahead: 1, running: true }
    if (!body.swing && !hand.grenade.active) {
      hand.throwAt(plane)
      body.attack('throw')
    }
    return { ahead: 0 }
  }
}
