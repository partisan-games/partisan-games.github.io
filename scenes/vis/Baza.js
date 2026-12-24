import GameObject2D from '/core/actor/sprites/GameObject2D.js'
import { ctx, viewport } from '/core/io/canvas2d.js'

/** Where the runway runs up the picture: across it, and its near end and the place a landed plane stands, down it. */
const runway = { x: .478, start: .76, stop: .6 }

export default class Baza extends GameObject2D {
  constructor({ speed, area, ...rest }) {
    super('game-ready/scenery/vis/baza.webp', { x: area.left, y: 0, z: 1, width: area.width, origin: 'GORE_LEVO', shadow: false, ...rest })
    this.korak = speed
    this.stopY = area.top - speed
  }

  onload() {
    this.y = -this.height
  }

  /** It scrolls in until it fills the screen; once the plane takes off it scrolls on and away. */
  update(dt) {
    if (this.height > 0 && (this.leaving || !this.arrived))
      this.y += this.korak * dt
  }

  leave() {
    this.leaving = true
  }

  /** Whether it has scrolled in and stands still under the plane. */
  get arrived() {
    return this.height > 0 && !this.leaving && this.y >= this.stopY
  }

  /** The near end of the runway and the place a landed plane stands, on the screen. */
  get runway() {
    const point = share => ({ x: this.x + this.width * runway.x, y: this.y + this.height * share })
    return { start: point(runway.start), stop: point(runway.stop) }
  }

  get gone() {
    return this.y > viewport.height
  }

  render() {
    if (this.height > 0) ctx.drawImage(this.image, this.x, this.y, this.width, this.height)
  }
}
