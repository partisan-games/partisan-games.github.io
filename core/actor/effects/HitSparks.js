import GameObject2D from '/core/actor/sprites/GameObject2D.js'

/** Seconds a spark lives; a burst stays on the struck part of the moving aircraft. */
const duration = .16
const rays = Array.from({ length: 5 }, (_, i) => ({ x: Math.cos(i * Math.PI * .4), y: Math.sin(i * Math.PI * .4) }))

/**
 * Sparks where rounds strike `body`, a plane or a boat seen through `projection`: each burst a ring of rays that grows
 * and fades where it struck it, moving with it; at most eight at a time.
 */
export default class HitSparks extends GameObject2D {
  constructor(body, projection) {
    super(null, { width: 1, height: 1, z: -2 })
    Object.assign(this, { body, projection })
    this.bursts = []
  }

  get offScreen() {
    return false
  }

  start(point) {
    if (this.bursts.length === 8) this.bursts.shift()
    this.bursts.push({ age: 0, x: point.x - this.body.x, y: point.y - this.body.y, z: point.z - this.body.z })
  }

  update(dt) {
    for (const burst of this.bursts) burst.age += dt
    this.bursts = this.bursts.filter(burst => burst.age < duration)
  }

  render(ctx) {
    for (const burst of this.bursts) {
      const point = this.projection.point({ x: this.body.x + burst.x, y: this.body.y + burst.y, z: this.body.z + burst.z })
      const radius = 2 + burst.age * 55
      ctx.save()
      ctx.globalAlpha *= 1 - burst.age / duration
      for (const [i, ray] of rays.entries()) {
        ctx.fillStyle = i % 2 ? '#ffb653' : '#fff1c2'
        ctx.fillRect(Math.round(point.x + ray.x * radius), Math.round(point.y + ray.y * radius), 2, 2)
      }
      ctx.restore()
    }
  }
}
