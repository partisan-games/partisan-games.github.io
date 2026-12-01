import { earthGravity } from '../../gravity.js'

/**
 * A shot down plane keeps its speed and gravity bends its path down: how much harder than its world pulls, and the
 * share of its forward speed the dead engine loses each second, so the dive steepens as it falls.
 */
export const wreckFall = { fall: 19.5 / earthGravity, drag: .5 }

/** A heavy wreck loses most impact energy: one low rebound, then friction brings it to rest. */
export const wreckImpact = { restitution: .16, retention: .4, friction: 7, maxBounce: 2.5, restSpeed: .4 }

/** All side-view aircraft share the same contact and dissipation, scaled by their own body dimensions. */
function crashContact(plane) {
  plane.crashContact ??= { size: plane.size, depth: .1, reaction: wreckImpact }
  return plane.crashContact
}

/** Select a cold, already settled ground wreck without replaying the fall or impact. */
export function placeWreck(plane) {
  const contact = crashContact(plane)
  plane.crashed = plane.settled = true
  plane.y = plane.groundAt(plane.x) - contact.depth
  plane.pitch = plane.vx = plane.vy = 0
}

/** Advance a dead aircraft through contact and settling using the body's ordinary movement step. */
export function advanceCrash(plane, dt, advance) {
  const contact = crashContact(plane)
  const steps = Math.max(1, Math.ceil(dt * 120))
  for (let i = 0; i < steps; i++) {
    const step = dt / steps
    fall(plane, step, contact)
    advance(step)
    settleWreck(plane, contact)
  }
}

/**
 * One step of nose-first fall and ground motion. Contact uses the rotated body box; `depth` places its resting anchor.
 * The crash event fires once, before the low rebound and skid dissipate the remaining energy.
 */
function fall(plane, dt, { size, depth, reaction }) {
  if (plane.crashed) {
    if (!plane.settled && plane.state !== 'wreck') {
      const speed = Math.max(0, Math.abs(plane.vx) - reaction.friction * dt)
      plane.vx = speed ? Math.sign(plane.vx) * speed : 0
      plane.vy -= plane.gravity * dt
    }
    return
  }
  plane.vx *= Math.exp(-wreckFall.drag * dt)
  plane.vy -= plane.gravity * wreckFall.fall * dt
  plane.pitch = Math.atan2(plane.vy, plane.forward * plane.vx)
  let ground = plane.groundAt(plane.x)
  const clearance = Math.abs(Math.sin(plane.pitch)) * size.length / 2
    + Math.abs(Math.cos(plane.pitch)) * size.height / 2
  if (plane.y + plane.vy * dt > ground + clearance) return
  if (dt > 0 && plane.vy < 0) {
    const fraction = Math.max(0, Math.min(1, (plane.y - ground - clearance) / (-plane.vy * dt)))
    plane.x += plane.vx * dt * fraction
    ground = plane.groundAt(plane.x)
  }
  plane.crashed = true
  plane.y = ground - depth
  plane.vx *= reaction.retention
  plane.vy = Math.min(reaction.maxBounce, -plane.vy * reaction.restitution)
  plane.settled = false
  plane.onCrash?.({ x: plane.x, y: ground })
}

/** Resolve ground contact after movement, dissipating rebound energy without replaying the crash event. */
function settleWreck(plane, { depth, reaction }) {
  if (!plane.crashed || plane.settled || plane.state === 'wreck') return
  const floor = plane.groundAt(plane.x) - depth
  if (plane.y > floor) return
  plane.y = floor
  if (plane.vy < 0) {
    const rebound = -plane.vy * reaction.restitution
    plane.vy = rebound > reaction.restSpeed ? rebound : 0
  }
  if (!plane.vx && !plane.vy) plane.settled = true
}
