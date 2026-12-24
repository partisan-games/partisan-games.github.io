import { nearest } from './nearest.js'

/**
 * The observer of a two-seat plane: he aims his gun at the nearest living one of `fighters` that he can fire back at,
 * or at none, and the body fires at it on its own. The body has `alive`, `x`, `y`,
 * `canFireBackAt(fighter)` and `aimBack(fighter)`; `fighters` is an array the scene keeps.
 */
export default class RearGunner {
  constructor(body, { fighters }) {
    this.body = body
    this.fighters = fighters
  }

  update() {
    const { body } = this
    const target = body.alive && nearest(body, this.fighters.filter(fighter => fighter.alive && body.canFireBackAt(fighter)))
    body.aimBack(target || null)
  }
}
