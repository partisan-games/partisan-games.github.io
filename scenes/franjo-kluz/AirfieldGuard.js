import SideSoldier, { sideSoldiers } from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import SideSoldierSprite from '/core/actor/soldiers/SideSoldierSprite.js'
import { partisanArt } from '/core/actor/reinforcementArt.js'
import { partisanMovement } from '/core/actor/actionArt.js'
import { partisanWomanRifle } from '/core/actor/soldiers/partisanWomenArt.js'

/**
 * Where the guards of a partisan airfield stand, in pixels from the middle of its building: beside the runway ahead
 * of where the plane waits, and past the runway's end.
 */
export const guardPosts = [760, 820, 2420]
/**
 * The post a woman guards at every airfield: one of its six guards, as a fifth to a quarter of the partisans are women
 * (owner, 2026-12-02).
 */
const womanPost = 820

/**
 * Partisan riflemen guarding the airfields: they stand by, and kneel and fire at the sky while `underAttack()`. Their
 * fire hits nothing the game counts. `airfields` have their middle `x` in pixels; `groundAt(x)` is in metres. The
 * scene adds their `drawables`; `guards` are `{ body, view }`.
 */
export default class AirfieldGuard {
  constructor({ airfields, groundAt, pxPerMeter, views, underAttack }) {
    this.underAttack = underAttack
    this.guards = airfields.flatMap(airfield => guardPosts.map(offset => {
      const body = new SideSoldier({ kind: sideSoldiers.skirmisher, x: (airfield.x + offset) / pxPerMeter, groundAt, yaw: 0 })
      const art = offset === womanPost ? partisanWomanRifle : partisanMovement
      return { body, view: new SideSoldierSprite(body, { art, ...views }) }
    }))
    for (const airfield of airfields)
      for (const [role, offset] of [['loader', 220], ['loader', 350], ['lmg', 940]]) {
        const body = new SideSoldier({ kind: sideSoldiers[role], role, x: (airfield.x + offset) / pxPerMeter, groundAt })
        this.guards.push({ body, view: new SideSoldierSprite(body, { art: partisanArt[role], ...views }) })
      }

  }

  get drawables() {
    return this.guards.flatMap(({ body, view }) => [body, view])
  }

  update() {
    const wanted = this.underAttack() ? 'attack' : 'idle'
    for (const { body } of this.guards) {
      if (body.role) {
        body.aimAt(body.ahead(15))
        body.setState(body.role === 'loader' ? (this.underAttack() ? 'idle' : 'special') : this.underAttack() ? 'attack' : 'idle')
        continue
      }
      if (body.alive && body.state !== wanted && body.state !== 'kneel') body.setState(wanted)
    }
  }
}
