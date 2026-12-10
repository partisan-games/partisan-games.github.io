/**
 * The states every plane shares beside its own flight (owner, 2026-12-04): its `idle` is flight, straight on, as the
 * rest of every actor is the state it is in most, with only the motion that shows it alive, for a plane its turning
 * propeller; `static` it stands still on the ground; set to `land`, it glides down `glide` of its speed and on the ground
 * slows by `brake` metres a second each second; seen from above, it loses `liftRate` of its height a second instead.
 */
export const touchdown = { glide: .3, brake: 8, liftRate: .7 }

export const staticState = {
  enter: plane => {
    plane.vx = plane.vy = plane.vz = 0
  },
}

/** Flies on along its yaw, level, at `speed`. */
const flyOn = (plane, speed) => {
  plane.vx = Math.cos(plane.yaw) * speed
  plane.vz = -Math.sin(plane.yaw) * speed
}

/** Slows the landing plane on the ground, as it rolls out. */
const rollOut = (plane, dt) => {
  plane.landingSpeed = Math.max(0, plane.landingSpeed - touchdown.brake * dt)
}

/**
 * A plane seen from the side or in 3D lands: from `speedOf(plane)`, its speed in flight, it glides down along its way
 * to the ground `plane.groundAt(x, z)` gives and rolls to a stop there.
 */
export const landing = speedOf => ({
  enter: plane => {
    plane.landingSpeed = speedOf(plane)
  },
  update: (plane, dt) => {
    const floor = plane.groundAt(plane.x, plane.z) + plane.size.height / 2
    const airborne = plane.y > floor
    if (airborne) plane.pitch = -Math.atan(touchdown.glide)
    else {
      plane.y = floor
      plane.pitch = 0
      rollOut(plane, dt)
    }
    flyOn(plane, plane.landingSpeed)
    // it settles on the ground, never under it
    plane.vy = airborne ? Math.max(-plane.landingSpeed * touchdown.glide, (floor - plane.y) / Math.max(dt, 1e-9)) : 0
  },
})

/** A plane seen from above lands: it flies on at `speedOf(plane)` as its `lift` sinks to the ground, then rolls to a stop. */
export const landingFromAbove = speedOf => ({
  enter: plane => {
    plane.landingSpeed = speedOf(plane)
  },
  update: (plane, dt) => {
    plane.lift = Math.max(0, (plane.lift ?? 1) - touchdown.liftRate * dt)
    if (!plane.lift) rollOut(plane, dt)
    flyOn(plane, plane.landingSpeed)
  },
})

/** Landing or shot down, a plane does not take off again; a landing plane can still be shot down and lie wrecked. */
export const mayEnter = (plane, name) => name === 'dead' || name === 'wreck' || (plane.alive && plane.state !== 'land')

/** A plane's engine runs, its propellers turning and heard, while it lives and is not static. */
export const engineRunning = body => body.alive && body.state !== 'static'
