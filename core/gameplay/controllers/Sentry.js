/** How many seconds, at least and at most, a sentry stands at ease and walks its patrol before it changes. */
export const watch = { idle: { min: 1.5, max: 4 }, move: { min: 2, max: 5 } }
/** How far from his post, in metres, a sentry walks either way. */
export const patrol = { range: 2.6 }

const lasting = ({ min, max }) => min + Math.random() * (max - min)

/**
 * The calm watch of a body that has the states `idle` and `move`, `forward`, `speed` and `face(way)`: it stands at
 * ease and walks its patrol to and fro by its post in turn, each for a while of its own; set out, it walks back
 * towards the post, or either way when standing on it. In any other state, such as firing, the sentry leaves the body
 * alone.
 */
export default class Sentry {
  constructor(body, { random = Math.random } = {}) {
    this.body = body
    this.random = random
    this.post = body.x
    this.state = null
    this.left = 0
  }

  update(dt) {
    const { body } = this
    const { state } = body
    if (!body.alive || !Object.hasOwn(watch, state)) return
    // a state set from outside starts a fresh while
    if (state !== this.state) this.begin(state)
    if (state === 'move' && Math.abs(body.x + body.forward * body.speed * dt - this.post) > patrol.range)
      body.face(-body.forward)
    this.left -= dt
    if (this.left > 0) return
    const next = state === 'idle' ? 'move' : 'idle'
    body.setState(next)
    this.begin(next)
  }

  begin(state) {
    this.state = state
    this.left = lasting(watch[state])
    if (state !== 'move') return
    const { body, post } = this
    body.face(Math.sign(post - body.x) || (this.random() < .5 ? -1 : 1))
  }
}
