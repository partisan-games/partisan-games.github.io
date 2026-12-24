import GameObject2D from '/core/actor/sprites/GameObject2D.js'
import filteredImage from '/core/io/filteredImage.js'

/** Distinct aircraft tracers for a busy sea backdrop; their size changes no projectile physics. */
export const aircraftRoundArt = {
  player: { filter: 'brightness(0.12)' },
  // a phone draws the sea small, where the player's dark rounds are lost on it (owner): light tracers there
  playerOnPhone: { tracer: { length: 26, width: 8, outline: '#4a3f12', color: '#ffe15a', core: '#fffbe0' } },
  enemy: { tracer: { length: 26, width: 8, outline: '#69291f', color: '#ff7954', core: '#fff0cb' } },
}

/**
 * How a flying round looks, drawn while it flies; `src` and `scale` are its picture. It points the way it moves on the
 * screen: where the camera follows its shooter, a round fired back from a fast plane barely moves over the ground, yet
 * flies back from the plane as seen.
 */
export default class BulletSprite extends GameObject2D {
  constructor(body, projection, { src = 'game-ready/projektili/granata.webp', scale = .5, tracer, filter } = {}) {
    super(src, { scale, visible: false })
    this.body = body
    this.projection = projection
    this.tracer = tracer
    this.filter = filter
    /** Where it was last drawn on the screen, while it flies. */
    this.seen = null
  }

  /** It flies past the edge of the view until it falls out of play, so it is never left out for being off screen. */
  get offScreen() {
    return false
  }

  update() {
    const { body, projection } = this
    const { x, y } = projection.point(body)
    this.setPosition(x, y)
    this.visible = body.state === 'flight'
    // until it has moved on the screen, it points the way it flies over the ground
    if (!this.visible) this.seen = null
    if (!this.seen) this.angle = projection.angle(body.yaw, body.pitch)
  }

  render(ctx, camera) {
    if (!this.shown) return
    const seen = { x: this.x - camera.x, y: this.y - camera.y }
    if (this.seen && (seen.x !== this.seen.x || seen.y !== this.seen.y))
      this.angle = Math.atan2(seen.y - this.seen.y, seen.x - this.seen.x)
    this.seen = seen
    ctx.save()
    ctx.translate(this.x, this.y)
    ctx.rotate(this.angle)
    if (this.tracer) {
      const { length, width, outline, color, core } = this.tracer
      ctx.fillStyle = outline
      ctx.fillRect(-length / 2, -width / 2, length, width)
      ctx.fillStyle = color
      ctx.fillRect(1 - length / 2, 1 - width / 2, length - 2, width - 2)
      ctx.fillStyle = core
      ctx.fillRect(-length * .15, -1, length * .6, 2)
    } else
      ctx.drawImage(filteredImage(this.image, this.filter), -this.width / 2, -this.height / 2, this.width, this.height)

    ctx.restore()
  }
}
