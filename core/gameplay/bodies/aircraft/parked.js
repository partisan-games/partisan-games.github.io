/** A plane's `idle` state: parked, it stands still; it flies only in its other states. */
export const parked = {
  enter: plane => {
    plane.vx = plane.vy = plane.vz = 0
  },
}

/** A plane's engine runs, its propellers turning and heard, while it lives and is not parked. */
export const engineRunning = body => body.alive && body.state !== 'idle'
