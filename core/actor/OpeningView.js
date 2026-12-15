import { frontSoldier } from '/core/gameplay/bodies/soldiers/FrontSoldier.js'

/**
 * A figure's view drawn where it hides: in a doorway, whole, or in an `opening` of the scenery (screen pixels: `left`,
 * `right`, `top`, `bottom`, any of them open), seen only inside it. While `risen()` it rises out of the opening's
 * bottom over `riseTime` seconds, at once with none, and otherwise sinks back the same way; one whose fall `sinks`
 * goes down out of sight as it falls, in `frontSoldier.fallTime`, as a soldier into his trench. It shows and sounds
 * and loads through the view it wraps.
 */
export default class OpeningView {
  constructor(view, { opening = null, riseTime = .3, risen = () => true, sinks = false } = {}) {
    Object.assign(this, { view, riseTime, risen, sinks })
    this.opening = opening && { left: -Infinity, right: Infinity, top: -Infinity, bottom: Infinity, ...opening }
    /** How far it has risen, from 0 to 1, and how far through its fall it has sunk. */
    this.raised = 0
    this.fallen = 0
    this.layer = 1
  }

  get sounds() {
    return this.view.sounds
  }

  get children() {
    return this.view.children
  }

  get body() {
    return this.view.body
  }

  /** The picture of the view it wraps, which a scene waits for before it starts. */
  get image() {
    return this.view.image
  }

  get imageLoaded() {
    return this.view.imageLoaded
  }

  /** How much of its height is below where it rises from. */
  get sunk() {
    const { opening, view } = this
    if (!opening) return 0
    const shown = Math.min(1, Math.max(0, (opening.bottom - (view.y - view.height / 2)) / view.height))
    return Math.min(1, 1 - this.raised + this.fallen * shown)
  }

  /** Whether the screen point `x`, `y` is where it can be seen, in its opening or anywhere in a doorway. */
  seen(x, y) {
    const { opening } = this
    return !opening || (x > opening.left && x < opening.right && y > opening.top && y < opening.bottom)
  }

  update(dt) {
    if (this.body?.dead) {
      if (this.sinks) this.fallen = Math.min(1, this.fallen + dt / frontSoldier.fallTime)
    } else {
      const step = this.riseTime ? dt / this.riseTime : Infinity
      this.raised = Math.min(1, Math.max(0, this.raised + (this.risen() ? step : -step)))
      this.fallen = 0
    }
    this.view.update(dt)
  }

  render(ctx, camera) {
    const { opening } = this
    if (!opening) return this.view.render(ctx, camera)
    const left = Math.max(opening.left, camera.x), right = Math.min(opening.right, camera.x + camera.width)
    const top = Math.max(opening.top, camera.y), bottom = Math.min(opening.bottom, camera.y + camera.height)
    const drop = this.sunk * this.view.height
    // sunk below the bottom, nothing of it shows
    if (right <= left || bottom <= Math.max(top, this.view.y - this.view.height / 2 + drop + 1e-9)) return
    ctx.save()
    ctx.beginPath()
    ctx.rect(left, top, right - left, bottom - top)
    ctx.clip()
    ctx.translate(0, drop)
    this.view.render(ctx, camera)
    ctx.restore()
  }
}
