/**
 * When a soldier throws a grenade, in metres: at a target no farther than `reach`, as far as a man throws one, and
 * no nearer than `near`, so its burst does not reach him.
 */
export const grenadier = { reach: 25, near: 8 }

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

/**
 * Throws the grenade of a `GrenadeHand` at the nearest living one of `targets` in its throw, whenever the last has
 * burst and he is not busy with another blow: he faces it, stands up and throws it where it is. It goes with the
 * controller that fights with his gun, after it, and stands him up while he throws.
 */
export default class Grenadier {
  constructor(hand, targets) {
    Object.assign(this, { hand, targets })
  }

  update() {
    const { hand } = this, body = hand.thrower
    if (body.dead) return
    if (body.swing?.kind === 'special') {
      if ('crouched' in body) body.crouched = false
      return
    }
    if (body.swing || hand.grenade.active) return
    let nearest = null
    for (const target of this.targets) {
      const away = distance(target, body)
      if (target.alive && away <= grenadier.reach && away >= grenadier.near && (!nearest || away < distance(nearest, body)))
        nearest = target
    }
    if (!nearest) return
    body.face(nearest)
    hand.throwAt(nearest)
    body.attack('special')
  }
}
