import { smoothstep } from '/core/utils/math.js'
// Three staggered groups advancing toward decreasing x, each accompanying its own tank; coordinates are metres.
export const soldiers = [
  { group: 0, x: 5.8, z: 12.3, speed: .58, kind: 'rifleman', phase: 2.1, interval: 4.7 },
  { group: 0, x: 5.4, z: 16.2, speed: .52, kind: 'gunner', phase: 3.4, interval: 5.3 },
  { group: 0, x: .2, z: 13.4, speed: .50, kind: 'officer', signals: [2.8, 6.8] },
  { group: 1, x: 10.8, z: 25.2, speed: .70, kind: 'rifleman', phase: 1.5, interval: 5.2, crouchAt: 6.25 },
  { group: 1, x: 4.8, z: 23.2, speed: .57, kind: 'backpack', phase: 4.1, interval: 6.3 },
  { group: 1, x: 11.5, z: 22.6, speed: .65, kind: 'gunner', phase: 5.6, interval: 4.9 },
  { group: 2, x: 7.5, z: 34.6, speed: .56, kind: 'rifleman', phase: 7.3, interval: 5.8 },
  { group: 2, x: 10, z: 37.4, speed: .58, kind: 'backpack', phase: 9.2, interval: 6.7 },
  { group: 2, x: .5, z: 35.8, speed: .50, kind: 'officer', signals: [12.4, 16.4] },
]

export const tanks = [
  { group: 0, x: 3.5, z: 14.5, speed: .52, phase: .12, crewPhase: .3, crewVisible: true },
  { group: 1, x: 8, z: 24, speed: .58, phase: .37, crewPhase: .8, crewVisible: false },
  { group: 2, x: 4, z: 36.5, speed: .48, phase: .61, crewPhase: 1.4, crewVisible: true },
]

export function tankAt(tank, time) {
  return { kind: 'tank', x: tank.x - tank.speed * time, z: tank.z, pose: 'drive',
    poseTime: time + tank.phase, crewTime: time + tank.crewPhase, crewVisible: tank.crewVisible }
}

// Time, sideways position, height above the field, forward position.
const cameraPath = [
  [0, 0, 2.07, 0], [1.5, .8, 1.9, 3.6], [3, 2.8, .9, 8],
  [4.8, 1.4, 1.4, 10.3], [6.7, .6, 1.65, 12.4],
  [8.8, 1.2, 1.7, 15.5], [11, .4, 1.75, 18],
  [13.4, -3.8, 1.8, 21.2], [15.5, -8, 1.9, 23], [18, -6.3, 2, 28],
]

export const duration = cameraPath.at(-1)[0]

function tangent(previous, current, next, axis) {
  const incoming = (current[axis] - previous[axis]) / (current[0] - previous[0])
  const outgoing = (next[axis] - current[axis]) / (next[0] - current[0])
  return incoming * outgoing > 0 ? 2 * incoming * outgoing / (incoming + outgoing) : 0
}

export function cameraAt(time) {
  const end = cameraPath.findIndex(([at]) => at > time)
  if (end === -1) return cameraPath.at(-1).slice(1)

  const from = cameraPath[end - 1]
  const to = cameraPath[end]
  const previous = cameraPath[end - 2]
  const next = cameraPath[end + 1]
  const dt = to[0] - from[0]
  const t = (time - from[0]) / dt
  const p = smoothstep(t)
  return [1, 2, 3].map(axis => {
    const a = previous ? tangent(previous, from, to, axis) : 0
    const b = next ? tangent(from, to, next, axis) : 0
    return from[axis] * (1 - p) + to[axis] * p + dt * t * (1 - t) * (a * (1 - t) - b * t)
  })
}
