import { assets } from '/config.js'

/** The lit bottle, its prepared picture in pixels, with the transparent border round it. */
const picture = { src: 'game-ready/predmeti/molotov/lit.webp', size: 40 }

/**
 * How a thrown bottle flies: `duration` seconds, its arc rising `rise` of the way's length over the straight line,
 * tumbling `tumble` turns a second, drawn `near` times its size where it lands as it leaves the hand, and `far` times
 * its picture's size where it lands, about as big as a bottle beside the Germans there.
 */
export const flight = { duration: .4, rise: .35, tumble: 2, near: 4, far: .8 }

/**
 * A lit Molotov cocktail the player throws from the bottom of the screen, `from`, to where he aimed, `to`, both points
 * of the world: it flies in an arc, tumbling and shrinking with the distance, and calls `onLand(to)` once it shatters
 * there.
 */
export default class ThrownMolotov {
  constructor({ from, to, onLand }) {
    Object.assign(this, { from, to, onLand })
    this.time = 0
    this.image = new Image()
    this.image.src = assets.images + picture.src
    this.layer = -2
  }

  get landed() {
    return this.time >= flight.duration
  }

  update(dt) {
    if (this.landed) return
    this.time = Math.min(flight.duration, this.time + dt)
    if (this.landed) this.onLand(this.to)
  }

  /** Where it is, `share` of the way: on the straight line from the hand, raised by the arc. */
  at(share) {
    const { from, to } = this
    const arc = flight.rise * Math.hypot(to.x - from.x, to.y - from.y) * 4 * share * (1 - share)
    return { x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share - arc }
  }

  render(ctx) {
    if (this.landed || !this.image.naturalWidth) return
    const share = this.time / flight.duration
    const { x, y } = this.at(share)
    const size = flight.far * (flight.near + (1 - flight.near) * share)
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(this.time * flight.tumble * Math.PI * 2)
    ctx.scale(size, size)
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(this.image, -picture.size / 2, -picture.size / 2)
    ctx.restore()
  }
}
