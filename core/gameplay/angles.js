/** How near the way to its target a gun must point to fire at it, in radians: 3° (owner, plan CEV-NISAN). */
export const laidWithin = 3 * Math.PI / 180

/** How far `to` turns from `from`, between -π and π radians. */
export const turn = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from))

/** `from` turned toward `to` by at most `step` radians, the short way round. */
export const turnToward = (from, to, step) => from + Math.max(-step, Math.min(step, turn(from, to)))
