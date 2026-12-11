/**
 * When a point leaving `from` and moving `way` each unit of time first enters a box `half` its size each way, all in
 * the box's own axes around its middle, as many axes as `from` has: the time in [0, `until`], 0 if it starts inside,
 * or null. Touching a face is no entry, unless `touch` says otherwise.
 */
export function slabEntry(from, way, half, { until = 1, touch = false } = {}) {
  let enter = 0, exit = until
  for (let axis = 0; axis < from.length; axis++) {
    if (way[axis] === 0) {
      const distance = Math.abs(from[axis])
      if (touch ? distance > half[axis] : distance >= half[axis]) return null
      continue
    }
    const a = (-half[axis] - from[axis]) / way[axis], b = (half[axis] - from[axis]) / way[axis]
    enter = Math.max(enter, Math.min(a, b))
    exit = Math.min(exit, Math.max(a, b))
    if (touch ? enter > exit : enter >= exit) return null
  }
  return enter
}
