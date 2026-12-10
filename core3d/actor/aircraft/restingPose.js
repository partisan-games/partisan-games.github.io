import { Matrix4, Vector3 } from 'three'

// how far a plane may lean nose up or down on its wheels, and in how fine steps the pose is sought
const most = .35, step = .002
const poses = new WeakMap()

/**
 * How a plane's model rests on flat ground, its nose along -z: `restPitch`, its nose up, from its main wheels down onto
 * its tail wheel or nose wheel, the pitch at which its middle stands lowest, and `restHeight`, how high its middle then
 * stands. Its turning propellers, the parts named in `moving`, are left out, as a blade may point down.
 */
export function restingPose(mesh, moving = []) {
  if (poses.has(mesh)) return poses.get(mesh)
  mesh.updateMatrixWorld(true)
  const inMesh = mesh.matrixWorld.clone().invert(), points = [], point = new Vector3(), toMesh = new Matrix4()
  const skipped = new Set(moving.map(name => mesh.getObjectByName(name)).filter(Boolean))
  const visit = part => {
    if (skipped.has(part) || !part.visible) return
    const position = part.isMesh && part.geometry?.attributes.position
    if (position) {
      toMesh.multiplyMatrices(inMesh, part.matrixWorld)
      for (let i = 0; i < position.count; i++) {
        point.fromBufferAttribute(position, i).applyMatrix4(toMesh)
        points.push(point.y, point.z)
      }
    }
    part.children.forEach(visit)
  }
  visit(mesh)
  let best = { restPitch: 0, restHeight: Infinity }
  for (let pitch = -most; pitch <= most + 1e-9; pitch += step) {
    const cos = Math.cos(pitch), sin = Math.sin(pitch)
    let lowest = Infinity
    // turned about x by `pitch`, a point's height is y cos - z sin; the nose, at -z, rises as pitch grows
    for (let i = 0; i < points.length; i += 2) lowest = Math.min(lowest, points[i] * cos - points[i + 1] * sin)
    if (-lowest < best.restHeight) best = { restPitch: pitch, restHeight: -lowest }
  }
  if (Math.abs(best.restPitch) < step) best.restPitch = 0
  poses.set(mesh, best)
  return best
}
