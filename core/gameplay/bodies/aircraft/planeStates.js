/**
 * The states every plane shares beside its own flight (owner, 2026-12-04): its `idle` is flight, straight on, as the
 * rest of every actor is the state it is in most, with only the motion that shows it alive, for a plane its turning
 * propeller; `still` it stands still on the ground; set to `land`, it glides down `glide` of its speed and on the ground
 * slows by `brake` metres a second each second; seen from above, it loses `liftRate` of its height a second instead.
 */
export const touchdown = { glide: .3, brake: 8, liftRate: .7 }

/**
 * How high a plane's middle stands over the ground on its wheels: its `restHeight`, measured on its 3D model, or half
 * its height.
 */
export const restHeightOf = plane => plane.restHeight ?? plane.size.height / 2

/** How far a plane's nose stands up on its wheels, as a tail-wheel plane rests on its tail: its `restPitch`, or level. */
export const restPitchOf = plane => plane.restPitch ?? 0

export const stillState = {
  enter: plane => {
    plane.vx = plane.vy = plane.vz = 0
  },
}

/**
 * `still` of a plane of the 3D games, which flies over `groundAt(x, z)`: it stands with its wheels on the ground, its
 * middle `restHeightOf(plane)` above it and its nose at `restPitchOf(plane)`, and leaving the state it takes back the
 * height and pitch it had.
 */
export const stillOnGround = {
  enter: plane => {
    stillState.enter(plane)
    plane.flight = { y: plane.y, pitch: plane.pitch }
    plane.y = plane.groundAt(plane.x, plane.z) + restHeightOf(plane)
    plane.pitch = restPitchOf(plane)
  },
  exit: plane => {
    Object.assign(plane, plane.flight)
  },
}

/**
 * `wreck` of a plane of the 3D games: it lies cold where it is, at rest on the ground `groundAt(x, z)` gives, as a shot
 * down plane ends its fall, without falling.
 */
export const wreckOnGround = {
  enter: plane => {
    stillState.enter(plane)
    plane.y = plane.groundAt(plane.x, plane.z) + restHeightOf(plane)
    plane.pitch = restPitchOf(plane)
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
    const floor = plane.groundAt(plane.x, plane.z) + restHeightOf(plane)
    const airborne = plane.y > floor
    if (airborne) plane.pitch = -Math.atan(touchdown.glide)
    else {
      plane.y = floor
      plane.pitch = restPitchOf(plane)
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

/** A plane's engine runs, its propellers turning and heard, while it lives and is not still. */
export const engineRunning = body => body.alive && body.state !== 'still'
