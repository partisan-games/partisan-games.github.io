import CoverFighter, { coverFighter } from './CoverFighter.js'
import SoldierAI, { visibleContact } from './SoldierAI.js'

/** A posted FrontSoldier uses the shared decision and the established rise and burst timing. */
export default class FixedPostAI extends SoldierAI {
  constructor(body, { id, targets, range, sees, clearShot, ...fight }) {
    const fighter = new CoverFighter(body, { targets, range, sees, clearShot, ...fight })
    super(body, {
      id, profile: { range },
      scene: { candidates: () => targets, sees, clearShot, allowFire: () => true },
      actions: {
        firingAt: () => body.standing ? body.target : null,
        ceaseFire: () => body.ceaseFire(),
        fight: (dt, target) => fighter.update(dt, target),
      },
    })
  }

  openFire() {
    if (this.ended || this.pinned || this.body.state !== 'idle') return
    const { body, scene, profile } = this
    const target = visibleContact(scene.candidates(), this.target, body,
      candidate => scene.sees(body, candidate) && scene.clearShot(body, candidate), profile.range)
    if (target) body.fireAt(target)
  }

  pin(seconds = coverFighter.pinned) {
    super.pin(seconds)
    this.body.ceaseFire()
  }
}
