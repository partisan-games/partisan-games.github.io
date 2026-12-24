import { DoubleSide, Mesh, MeshBasicMaterial } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { stripShape } from './strip.js'

const field = { length: 700, width: 40, color: 0xb8b47a }
const marker = { inset: 18, length: 15, width: 4, lift: .95, color: 0xf5f0dc }
const approachDistance = 450, entryRadius = 85, headingTolerance = Math.PI / 6, lookAhead = 250

/** Pick the nearer threshold when the return begins and hold that direction throughout the approach. */
export function runwayApproach({ x, z }, { from, to }) {
  const nearerFrom = (from.x - x) ** 2 + (from.z - z) ** 2 <= (to.x - x) ** 2 + (to.z - z) ** 2
  const [threshold, end] = nearerFrom ? [from, to] : [to, from]
  const length = Math.hypot(end.x - threshold.x, end.z - threshold.z)
  const dx = (end.x - threshold.x) / length, dz = (end.z - threshold.z) / length
  const entry = { x: threshold.x - dx * approachDistance, z: threshold.z - dz * approachDistance }
  return { threshold, entry, length, dx, dz }
}

/** Lead to the approach point, then aim ahead along the centreline once close or already lined up. */
export function runwayGuidance(plane, { threshold, entry, length, dx, dz }) {
  const x = plane.x - threshold.x, z = plane.z - threshold.z
  const along = x * dx + z * dz, across = z * dx - x * dz
  const distance = Math.hypot(plane.x - entry.x, plane.z - entry.z)
  const aligned = dx * Math.cos(plane.yaw) - dz * Math.sin(plane.yaw) >= Math.cos(headingTolerance)
  const final = distance <= entryRadius ||
    (along >= -approachDistance && along < length && Math.abs(across) <= entryRadius && aligned)
  if (!final) return { target: entry, distance, final }
  const ahead = Math.max(0, along + lookAhead)
  return { target: { x: threshold.x + dx * ahead, z: threshold.z + dz * ahead }, final }
}

/** A mown grass field with pale cloth panels at the corners of both thresholds. */
export default function runwayAt(land, home, yaw) {
  const dx = Math.cos(yaw), dz = -Math.sin(yaw)
  const at = (along, across = 0) => ({ x: home.x + dx * along - dz * across, z: home.z + dz * along + dx * across })
  const half = field.length / 2
  const panels = [-1, 1].flatMap(end => [-1, 1].map(side => {
    const near = end * (half - marker.inset)
    const offset = side * (field.width / 2 - marker.width)
    return stripShape(land, at(near, offset), at(near - end * marker.length, offset), marker.width, marker.lift)
  }))
  const geometry = mergeGeometries(panels)
  panels.forEach(panel => panel.dispose())
  return {
    surface: { from: at(-half), to: at(half), width: field.width, color: field.color },
    markers: new Mesh(geometry, new MeshBasicMaterial({ color: marker.color, side: DoubleSide })),
  }
}
