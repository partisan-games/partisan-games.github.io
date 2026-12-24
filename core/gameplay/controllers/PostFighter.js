/** How far ahead of him, in metres, a soldier who holds fire aims. */
export const holdingFire = { ahead: 15 }

/** A side soldier fires straight ahead of him, level, at whatever comes. */
export function fireAhead(body) {
  body.aimAt(body.ahead(holdingFire.ahead))
  body.setState('attack')
}

/**
 * A side soldier who holds his post: while `danger()` he takes his `alarm` state, by default firing straight ahead,
 * otherwise his `calm` one. A loader, who has no gun, waits (`idle`) in danger and works (`special`) in calm. A
 * state he is already in is not set again.
 */
export default class PostFighter {
  constructor(body, { danger, calm = 'idle', alarm = 'attack' }) {
    Object.assign(this, { body, danger, calm, alarm })
  }

  update() {
    const { body } = this
    const wanted = this.danger() ? this.alarm : this.calm
    if (body.dead || body.state === wanted) return
    if (wanted === 'attack') fireAhead(body)
    else body.setState(wanted)
  }
}
