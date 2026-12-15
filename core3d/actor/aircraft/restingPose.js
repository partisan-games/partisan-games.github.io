import { Matrix4, Vector3 } from 'three'

// how far a plane may lean nose up or down on its wheels, and in how fine steps the pose is sought
const most = .35, step = .002
// where the weight of a plane on a nose wheel lies, as a share of its length from the nose: ahead of its main wheels
const noseWheelWeight = .3
const poses = new WeakMap()

/**
 * How a plane's model rests on flat ground, its nose along -z: `restPitch`, its nose up, from its main wheels down onto
 * its tail wheel or nose wheel, the pitch at which its weight is lowest, and `restHeight`, how high the origin of its
 * model then stands. The weight is in the middle of its box, behind the main wheels of a tail-wheel plane, or, for a
 * plane on a `noseWheel`, ahead of them. The origin is no stand-in for the weight, as it may lie in its nose, ahead of
 * the main wheels, and the plane would tip onto its nose (Hs 129). Its turning propellers, the parts named in `moving`,
 * are left out, as a blade may point down.
 */
export function restingPose(mesh, moving = [], { noseWheel = false } = {}) {
  const cached = poses.get(mesh)?.[noseWheel]
  if (cached) return cached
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
  const low = [Infinity, Infinity], high = [-Infinity, -Infinity]
  points.forEach((value, i) => {
    low[i % 2] = Math.min(low[i % 2], value)
    high[i % 2] = Math.max(high[i % 2], value)
  })
  const middle = [(low[0] + high[0]) / 2, noseWheel ? low[1] + noseWheelWeight * (high[1] - low[1]) : (low[1] + high[1]) / 2]
  // turned about x by `pitch`, a point's height is y cos - z sin; the nose, at -z, rises as pitch grows
  const heightOf = (y, z, cos, sin) => y * cos - z * sin
  let best = { restPitch: 0, restHeight: Infinity }, lowestMiddle = Infinity
  for (let pitch = -most; pitch <= most + 1e-9; pitch += step) {
    const cos = Math.cos(pitch), sin = Math.sin(pitch)
    let lowest = Infinity
    for (let i = 0; i < points.length; i += 2) lowest = Math.min(lowest, heightOf(points[i], points[i + 1], cos, sin))
    const middleHeight = heightOf(...middle, cos, sin) - lowest
    if (middleHeight < lowestMiddle) {
      lowestMiddle = middleHeight
      best = { restPitch: pitch, restHeight: -lowest }
    }
  }
  if (Math.abs(best.restPitch) < step) best.restPitch = 0
  poses.set(mesh, { ...poses.get(mesh), [noseWheel]: best })
  return best
}
