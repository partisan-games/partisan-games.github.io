import { ctx, viewport } from '/core/io/canvas2d.js'

/** How long a mark of foam lasts, in seconds, and how far apart the marks are laid, in pixels. */
const wake = { life: 1.6, apart: 12 }

/**
 * The foam a boat leaves behind it on the water, seen from above: marks laid every `wake.apart` pixels it runs, behind
 * its stern, which widen and fade where they lie. A bounded pool of marks is reused; only those near the view, whose
 * left edge `viewLeft()` gives, are drawn.
 */
export default class BoatWake {
  constructor({ viewLeft }) {
    this.viewLeft = viewLeft
    this.wakes = Array.from({ length: 96 }, () => ({ life: 0 }))
    this.wakeIndex = 0
    this.trailDistance = new WeakMap()
  }

  update(dt) {
    for (const mark of this.wakes) mark.life = Math.max(0, mark.life - dt)
  }

  /** `boat` has run from `before` in `dt` seconds: below a walking pace it leaves nothing. */
  trail(boat, before, dt) {
    if (boat.dead || !boat.visible || !Number.isFinite(boat.width)) return
    const dx = boat.x - before.x, dy = boat.y - before.y
    const distance = Math.hypot(dx, dy)
    if (!dt || distance / dt < 20) {
      this.trailDistance.delete(boat); return
    }
    // Uniform distance sampling avoids gaps after a slow frame and keeps both directions valid.
    const carried = this.trailDistance.get(boat) || 0
    const count = Math.min(12, Math.floor((carried + distance) / wake.apart))
    this.trailDistance.set(boat, (carried + distance) % wake.apart)
    for (let i = 0; i < count; i++) {
      const fraction = (wake.apart - carried + i * wake.apart) / distance
      const mark = this.wakes[this.wakeIndex++ % this.wakes.length]
      mark.x = before.x + dx * fraction - dx / distance * boat.width * .4
      mark.y = before.y + dy * fraction - dy / distance * boat.width * .4
      mark.angle = Math.atan2(dy, dx)
      mark.width = boat.height * .35
      mark.life = wake.life
    }
  }

  visible(x, margin = 50) {
    return x >= this.viewLeft() - margin && x <= this.viewLeft() + viewport.width + margin
  }

  render() {
    ctx.save()
    ctx.strokeStyle = '#b2d1df'
    ctx.lineWidth = 1.4
    for (const mark of this.wakes) {
      if (!mark.life || !this.visible(mark.x)) continue
      const age = 1 - mark.life / wake.life
      ctx.save()
      ctx.globalAlpha = (1 - age) * .35
      ctx.translate(mark.x, mark.y)
      ctx.rotate(mark.angle)
      const width = mark.width + age * 16
      ctx.beginPath()
      ctx.moveTo(-10 - age * 12, -width)
      ctx.lineTo(0, -mark.width)
      ctx.moveTo(-10 - age * 12, width)
      ctx.lineTo(0, mark.width)
      ctx.stroke()
      ctx.restore()
    }
    ctx.restore()
  }
}
