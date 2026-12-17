/**
 * How the aim of a player without a mouse is helped: a living target within `cone` radians of where the body faces,
 * along the ground, and within its reach draws the aim's height to it at `pitch` radians a second, as the keys or a
 * finger cannot lay it finely, and its side at `yaw` radians a second, gently enough that the player still turns away.
 */
export const aimAssist = { cone: .14, pitch: Math.PI / 2, yaw: .35 }

const wrap = angle => Math.atan2(Math.sin(angle), Math.cos(angle))

/**
 * Helps the aim of a player's `body` onto the nearest of its `targets` it sees ahead, while `off()` is false, as while
 * the mouse aims. The body has `x`, `z`, `yaw`, `pitch`, `eye`, `reach`, `targets`, `obstacleAt(from, way, reach)`
 * and `look(yaw, pitch)`.
 */
export default class AimAssist {
  constructor(body, { off = () => false } = {}) {
    this.body = body
    this.off = off
  }

  /** The living target nearest the line the body faces, within the cone and its reach, that nothing hides; or null. */
  get target() {
    const { body } = this
    const from = body.eye
    let best = null, bestOff = aimAssist.cone
    for (const target of body.targets) {
      if (target === body || target.dead || target.alive === false) continue
      const x = target.x - from.x, y = target.y - from.y, z = target.z - from.z
      const distance = Math.hypot(x, y, z)
      if (!distance || distance > body.reach) continue
      const aside = Math.abs(wrap(Math.atan2(-z, x) - body.yaw))
      if (aside >= bestOff) continue
      if (body.obstacleAt(from, { x: x / distance, y: y / distance, z: z / distance }, distance) < distance) continue
      best = target
      bestOff = aside
    }
    return best
  }

  update(dt) {
    const { body } = this
    if (body.dead || this.off()) return
    const { target } = this
    if (!target) return
    const from = body.eye
    const x = target.x - from.x, y = target.y - from.y, z = target.z - from.z
    const toward = (wanted, now, rate) => {
      const step = rate * dt
      return Math.max(-step, Math.min(step, wrap(wanted - now)))
    }
    body.look(toward(Math.atan2(-z, x), body.yaw, aimAssist.yaw),
      toward(Math.atan2(y, Math.hypot(x, z)), body.pitch, aimAssist.pitch))
  }
}
